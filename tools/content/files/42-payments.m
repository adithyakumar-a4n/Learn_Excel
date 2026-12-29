let
    Folder = Excel.CurrentWorkbook(){[Name="Folder"]}[Content]{0}[Column1],
    Bank = Table.TransformColumnTypes(Table.PromoteHeaders(Csv.Document(File.Contents(Folder & "\bank.csv"), [Delimiter=",", Encoding=65001]), [PromoteAllScalars=true]), {{"Reference", Int64.Type}, {"Paid", type number}}),
    April = Table.SelectRows(Sales, each Date.Month([Date]) = 4),
    Orders = Table.SelectColumns(April, {"Order", "Amount"}),
    #"Merged Bank" = Table.NestedJoin(Orders, {"Order"}, Bank, {"Reference"}, "Bank", JoinKind.FullOuter),
    #"Expanded Bank" = Table.ExpandTableColumn(#"Merged Bank", "Bank", {"Reference", "Paid"}),
    #"Added Status" = Table.AddColumn(#"Expanded Bank", "Status", each if [Order] = null then "Unknown payment" else if [Reference] = null then "Not paid" else if [Amount] <> [Paid] then "Wrong amount" else "Paid", type text),
    #"Sorted Rows" = Table.Sort(#"Added Status", {{"Status", Order.Ascending}, {"Order", Order.Ascending}})
in
    #"Sorted Rows"
