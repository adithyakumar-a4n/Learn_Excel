// Reads one file of a shop. Rows without a date, such as a total, are left out.
(content as binary) as table =>
let
    Lines = Csv.Document(content, [Delimiter = ",", Encoding = 65001, QuoteStyle = QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Lines, [PromoteAllScalars = true]),
    OnlyOrders = Table.SelectRows(Headers, each [Date] <> null and [Date] <> "")
in
    OnlyOrders
