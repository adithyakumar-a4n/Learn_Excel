let
    Folder = Excel.CurrentWorkbook(){[Name="Folder"]}[Content]{0}[Column1],
    Source = Csv.Document(File.Contents(Folder & "\sold-per-month.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    #"Promoted Headers" = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    #"Unpivoted Other Columns" = Table.UnpivotOtherColumns(#"Promoted Headers", {"Item"}, "Month", "Sold"),
    #"Changed Type" = Table.TransformColumnTypes(#"Unpivoted Other Columns", {{"Sold", Int64.Type}})
in
    #"Changed Type"
