let
    Month = Table.AddColumn(Orders, "Month", each Date.ToText([Date], "yyyy-MM"), type text),
    Grouped = Table.Group(Month, {"City", "Month"}, {{"Amount", each List.Sum([Amount]), Currency.Type}}),
    Months = List.Sort(List.Distinct(Grouped[Month])),
    Pivoted = Table.Pivot(Grouped, Months, "Month", "Amount", List.Sum),
    Total = Table.AddColumn(Pivoted, "Total", each List.Sum(List.RemoveNulls(Record.ToList(Record.SelectFields(_, Months)))), Currency.Type)
in
    Total
