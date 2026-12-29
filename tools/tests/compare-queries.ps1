# Runs the queries of the pages with the real Power Query and compares the tables. Run node tools/build.cjs first.
param([int]$Part = 1, [int]$Of = 1, [string]$Only = '')
$ErrorActionPreference = 'Stop'
$list = Get-Content "$PSScriptRoot/../output/queries.json" -Raw -Encoding utf8 | ConvertFrom-Json -NoEnumerate
$excel = New-Object -ComObject Excel.Application
$right = 0; $wrong = 0; $none = [Type]::Missing
# Rows may come in another order, so both sides are sorted.
function Get-Lines($rows) { @($rows | ForEach-Object { ($_ | ForEach-Object { if ($null -eq $_ -or $_ -eq '') { '-' } elseif ($_ -is [double] -or $_ -is [long] -or $_ -is [int]) { ([Math]::Round([double]$_, 5)).ToString([cultureinfo]::InvariantCulture) } else { [string]$_ } }) -join '|' }) | Sort-Object -CaseSensitive }
try {
    $excel.DisplayAlerts = $false; $excel.ScreenUpdating = $false
    $book = $excel.Workbooks.Add()
    $number = 0
    foreach ($query in $list) {
        if ($Only -and $query.page -notmatch $Only) { continue }
        $number++
        if (($number % $Of) -ne ($Part % $Of)) { continue }
        $label = "$($query.page) $($query.title) ($($query.part))"
        try {
            $sheet = $book.Worksheets.Add()
            $null = $book.Queries.Add("Q$number", $query.m)
            $table = $sheet.ListObjects.Add(0, "OLEDB;Provider=Microsoft.Mashup.OleDb.1;Data Source=`$Workbook`$;Location=Q$number;Extended Properties=""""", $none, 1, $sheet.Range('A1'))
            $table.QueryTable.CommandType = 2
            $table.QueryTable.CommandText = [string[]]"SELECT * FROM [Q$number]"
            $null = $table.QueryTable.Refresh($false)
            $names = @($table.ListColumns | ForEach-Object Name) -join '|'
            $rows = $table.ListRows.Count; $cols = $table.ListColumns.Count
            $found = if ($rows) { $values = $table.DataBodyRange.Value2; for ($r = 1; $r -le $rows; $r++) { , @(for ($c = 1; $c -le $cols; $c++) { if ($rows * $cols -eq 1) { $values } else { $values[$r, $c] } }) } }
            $a = @(Get-Lines $found); $b = @(Get-Lines $query.rows)
            if ($names -ceq ($query.columns -join '|') -and ($a -join "`n") -ceq ($b -join "`n")) { $right++ }
            else { $wrong++; "${label}: different"; "  Excel: $names, $rows rows"; "  page:  $($query.columns -join '|'), $($query.rows.Count) rows"; for ($i = 0; $i -lt [Math]::Max($a.Count, $b.Count); $i++) { if ($a[$i] -cne $b[$i]) { "  $($a[$i])   <>   $($b[$i])"; break } } }
        }
        catch { $wrong++; "${label}: $($_.Exception.Message)" }
    }
    "$right queries give the same table in Power Query, $wrong are different."
}
finally {
    if ($book) { $book.Close($false) }
    $excel.Quit()
    $null = [Runtime.InteropServices.Marshal]::ReleaseComObject($excel)
}
if ($wrong) { exit 1 }
