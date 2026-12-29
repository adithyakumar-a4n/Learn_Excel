let
    Folder = Excel.CurrentWorkbook(){[Name="Folder"]}[Content]{0}[Column1],
    Source = Folder.Files(Folder),
    #"Only sales files" = Table.SelectRows(Source, each Text.StartsWith([Name], "sales-") and [Extension] = ".csv"),
    #"Read files" = Table.AddColumn(#"Only sales files", "Data", each Table.PromoteHeaders(Csv.Document([Content], [Delimiter=",", Encoding=65001]), [PromoteAllScalars=true])),
    #"Two columns" = Table.SelectColumns(#"Read files", {"Name", "Data"}),
    #"Expanded Data" = Table.ExpandTableColumn(#"Two columns", "Data", {"Order", "Date", "City", "Item", "Quantity", "Price"}),
    #"Changed Type" = Table.TransformColumnTypes(#"Expanded Data", {{"Order", Int64.Type}, {"Date", type date}, {"City", type text}, {"Item", type text}, {"Quantity", Int64.Type}, {"Price", type number}}, "en-GB"),
    #"Merged Products" = Table.NestedJoin(#"Changed Type", {"Item"}, Products, {"Item"}, "Product", JoinKind.LeftOuter),
    #"Expanded Product" = Table.ExpandTableColumn(#"Merged Products", "Product", {"Category", "Cost"}),
    #"Added Amount" = Table.AddColumn(#"Expanded Product", "Amount", each [Quantity] * [Price], type number),
    #"Added Profit" = Table.AddColumn(#"Added Amount", "Profit", each [Quantity] * ([Price] - [Cost]), type number),
    #"Ordered Columns" = Table.SelectColumns(#"Added Profit", {"Order", "Date", "City", "Category", "Item", "Quantity", "Price", "Cost", "Amount", "Profit", "Name"}),
    #"Sorted Rows" = Table.Sort(#"Ordered Columns", {{"Order", Order.Ascending}})
in
    #"Sorted Rows"
