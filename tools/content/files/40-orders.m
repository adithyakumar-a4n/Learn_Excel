let
    Folder = Excel.CurrentWorkbook(){[Name="Folder"]}[Content]{0}[Column1],
    Source = Csv.Document(File.Contents(Folder & "\orders.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    #"Promoted Headers" = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    #"Changed Type" = Table.TransformColumnTypes(#"Promoted Headers", {{"Order", Int64.Type}, {"Date", type date}, {"City", type text}, {"Category", type text}, {"Item", type text}, {"Quantity", Int64.Type}, {"Price", type number}, {"Amount", type number}}, "en-GB")
in
    #"Changed Type"
