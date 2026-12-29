let
    // Every CSV in the folder, except the list of products. A new shop needs no change here.
    Files = Folder.Files(Folder),
    Shops = Table.SelectRows(Files, each Text.EndsWith([Name], ".csv") and [Name] <> "products.csv"),
    WithCity = Table.AddColumn(Shops, "City", each Text.Proper(Text.BeforeDelimiter([Name], ".")), type text),
    WithRows = Table.AddColumn(WithCity, "Rows", each ReadShop([Content])),
    Small = Table.SelectColumns(WithRows, {"City", "Rows"}),
    Expanded = Table.ExpandTableColumn(Small, "Rows", {"Order", "Date", "Item", "Quantity", "Price"}),
    CleanItem = Table.TransformColumns(Expanded, {{"Item", each Text.Proper(Text.Trim(_)), type text}}),
    Types = Table.TransformColumnTypes(CleanItem, {{"Order", type text}, {"Date", type date}, {"Quantity", Int64.Type}, {"Price", Currency.Type}}, "en-GB"),
    Distinct = Table.Distinct(Types, {"Order"})
in
    Distinct
