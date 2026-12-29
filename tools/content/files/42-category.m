let
    Source = Sales,
    #"Grouped Rows" = Table.Group(Source, {"Category"}, {{"Income", each List.Sum([Amount]), type number}, {"Profit", each List.Sum([Profit]), type number}, {"Orders", each Table.RowCount(_), Int64.Type}}),
    #"Sorted Rows" = Table.Sort(#"Grouped Rows", {{"Income", Order.Descending}})
in
    #"Sorted Rows"
