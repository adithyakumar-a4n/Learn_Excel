let
    Folder = Excel.CurrentWorkbook(){[Name="Folder"]}[Content]{0}[Column1],
    Source = Csv.Document(File.Contents(Folder & "\messy-orders.csv"), [Delimiter=",", Columns=6, Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    #"Removed Top Rows" = Table.Skip(Source, 2),
    #"Promoted Headers" = Table.PromoteHeaders(#"Removed Top Rows", [PromoteAllScalars=true]),
    #"Trimmed Text" = Table.TransformColumns(#"Promoted Headers", {{"City", Text.Trim, type text}, {"Item", Text.Trim, type text}}),
    #"Capitalized Each Word" = Table.TransformColumns(#"Trimmed Text", {{"City", Text.Proper, type text}, {"Item", Text.Proper, type text}}),
    #"Replaced Hyd" = Table.ReplaceValue(#"Capitalized Each Word", "Hyd", "Hyderabad", Replacer.ReplaceValue, {"City"}),
    #"Replaced New Delhi" = Table.ReplaceValue(#"Replaced Hyd", "New Delhi", "Delhi", Replacer.ReplaceValue, {"City"}),
    #"Replaced Bombay" = Table.ReplaceValue(#"Replaced New Delhi", "Bombay", "Mumbai", Replacer.ReplaceValue, {"City"}),
    #"Removed Duplicates" = Table.Distinct(#"Replaced Bombay"),
    #"Extracted Quantity" = Table.TransformColumns(#"Removed Duplicates", {{"Quantity", each Text.BeforeDelimiter(_, " "), type text}}),
    #"Filtered Rows" = Table.SelectRows(#"Extracted Quantity", each [Quantity] <> ""),
    #"Changed Type" = Table.TransformColumnTypes(#"Filtered Rows", {{"Order", Int64.Type}, {"Day", type date}, {"Quantity", Int64.Type}, {"Price", type number}}, "en-GB"),
    #"Added Unit price" = Table.AddColumn(#"Changed Type", "Unit price", each if [Price] > 100 then [Price] / 100 else [Price], type number),
    #"Removed Price" = Table.RemoveColumns(#"Added Unit price", {"Price"}),
    #"Added Amount" = Table.AddColumn(#"Removed Price", "Amount", each [Quantity] * [Unit price], type number)
in
    #"Added Amount"
