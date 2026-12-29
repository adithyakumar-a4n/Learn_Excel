let
    // Add the next month here.
    Months = {"04", "05", "06"},
    Tables = List.Transform(Months, each GetMonth("sales-2026-" & _ & ".csv")),
    Combined = Table.Combine(Tables),
    WithAmount = Table.AddColumn(Combined, "Amount", each [Quantity] * [Price], type number)
in
    WithAmount
