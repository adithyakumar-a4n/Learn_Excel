let
    Folder = Excel.CurrentWorkbook(){[Name="Folder"]}[Content]{0}[Column1],
    Source = Csv.Document(File.Contents(Folder & "\products.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    #"Promoted Headers" = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    #"Changed Type" = Table.TransformColumnTypes(#"Promoted Headers", {{"Price", type number}, {"Cost", type number}})
in
    #"Changed Type"
