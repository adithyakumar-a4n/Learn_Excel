let
    FirstDay = #date(2026, 1, 1),
    LastDay = #date(2026, 12, 31),
    Days = List.Dates(FirstDay, Duration.Days(LastDay - FirstDay) + 1, #duration(1, 0, 0, 0)),
    Calendar = Table.FromList(Days, Splitter.SplitByNothing(), type table [Date = date]),
    WithYear = Table.AddColumn(Calendar, "Year", each Date.Year([Date]), Int64.Type),
    WithMonth = Table.AddColumn(WithYear, "Month", each Date.MonthName([Date], "en-GB"), type text),
    WithQuarter = Table.AddColumn(WithMonth, "Quarter", each "Q" & Text.From(Date.QuarterOfYear([Date])), type text),
    WithDay = Table.AddColumn(WithQuarter, "Day", each Date.DayOfWeekName([Date], "en-GB"), type text)
in
    WithDay
