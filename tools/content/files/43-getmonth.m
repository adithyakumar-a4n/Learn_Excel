(file as text) as table =>
let
    Source = Csv.Document(File.Contents(Folder & "\" & file), [Delimiter = ",", Encoding = 65001]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars = true]),
    Types = Table.TransformColumnTypes(Headers, {{"Order", Int64.Type}, {"Date", type date}, {"Quantity", Int64.Type}, {"Price", type number}}, "en-GB")
in
    Types
