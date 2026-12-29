let
    Products = Table.PromoteHeaders(Csv.Document(File.Contents(Folder & "\products.csv"), [Delimiter = ",", Encoding = 65001]), [PromoteAllScalars = true]),
    Costs = Table.TransformColumnTypes(Table.SelectColumns(Products, {"Item", "Category", "Cost"}), {{"Cost", Currency.Type}}, "en-GB"),
    Complete = Table.SelectRows(AllFiles, each [Quantity] <> null),
    Joined = Table.NestedJoin(Complete, {"Item"}, Costs, {"Item"}, "New", JoinKind.LeftOuter),
    Expanded = Table.ExpandTableColumn(Joined, "New", {"Category", "Cost"}),
    Amount = Table.AddColumn(Expanded, "Amount", each [Quantity] * [Price], Currency.Type),
    Profit = Table.AddColumn(Amount, "Profit", each [Quantity] * ([Price] - [Cost]), Currency.Type),
    Sorted = Table.Sort(Profit, {{"Date", Order.Ascending}, {"Order", Order.Ascending}})
in
    Sorted
