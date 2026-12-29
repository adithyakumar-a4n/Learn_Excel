let
    // What a person must look at: orders without a quantity, and items that are not in the list of products
    NoQuantity = Table.AddColumn(Table.SelectRows(AllFiles, each [Quantity] = null), "Problem", each "No quantity", type text),
    Unknown = Table.AddColumn(Table.SelectRows(Orders, each [Category] = null), "Problem", each "Unknown item", type text),
    Both = Table.Combine({NoQuantity, Unknown}),
    Columns = Table.SelectColumns(Both, {"City", "Order", "Date", "Item", "Problem"})
in
    Columns
