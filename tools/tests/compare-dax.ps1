# Calculates the measures of the pages with the real Data Model of Excel and compares them. Run node tools/build.cjs first.
$ErrorActionPreference = 'Stop'
$data = Get-Content "$PSScriptRoot/../output/measures.json" -Raw -Encoding utf8 | ConvertFrom-Json -NoEnumerate
$excel = New-Object -ComObject Excel.Application
$right = 0; $wrong = 0
function Add-Table($name, $fields, $rows) {
    $sheet = $book.Worksheets.Add(); $sheet.Name = $name
    $values = [object[,]]::new($rows.Count + 1, $fields.Count)
    for ($c = 0; $c -lt $fields.Count; $c++) { $values[0, $c] = $fields[$c]; for ($r = 0; $r -lt $rows.Count; $r++) { $values[($r + 1), $c] = $rows[$r][$c] } }
    $range = $sheet.Range($sheet.Cells.Item(1, 1), $sheet.Cells.Item($rows.Count + 1, $fields.Count))
    for ($c = 1; $c -le $fields.Count; $c++) { $sheet.Columns.Item($c).NumberFormat = $fields[$c - 1] -eq 'Date' ? 'yyyy-mm-dd' : ($rows[0][$c - 1] -is [string] ? '@' : 'General') }
    $range.Value2 = $values
    $sheet.ListObjects.Add(1, $range, $null, 1).Name = $name
    $null = $book.Connections.Add2("WorksheetConnection_$name", '', "WORKSHEET;$($book.FullName)", "$($book.Name)!$name", 7, $true, $false)
}
try {
    $excel.DisplayAlerts = $false
    foreach ($set in $data.sets) {
        $book = $excel.Workbooks.Add()
        Add-Table 'Sales' $data.fields $data.rows
        Add-Table 'Dates' @('Date', 'Year', 'Quarter', 'Month') $data.dates
        $tables = $book.Model.ModelTables
        $null = $book.Model.ModelRelationships.Add($tables.Item('Sales').ModelTableColumns.Item('Date'), $tables.Item('Dates').ModelTableColumns.Item('Date'))
        # A measure may use another one that comes later in the list, so try again until all are there.
        $left = @($set.measures)
        while ($left) {
            $before = $left.Count
            $left = @(foreach ($measure in $left) { try { $null = $book.Model.ModelMeasures.Add($measure[0], $tables.Item('Sales'), $measure[1], $book.Model.ModelFormatGeneral) } catch { $problem = $_; , $measure } })
            if ($left.Count -eq $before) { throw $problem }
        }
        $server = $book.Model.DataModelConnection.ModelConnection.ADOConnection
        foreach ($group in $set.groups) {
            $columns = @($group.fields | ForEach-Object { if ($_ -in 'Year', 'Quarter', 'Month') { "Dates[$_]" } else { "Sales[$_]" } })
            $parts = for ($i = 0; $i -lt $set.measures.Count; $i++) { """m$i"", [$($set.measures[$i][0])]" }
            $found = @{}
            $answer = $server.Execute($columns ? "EVALUATE SUMMARIZECOLUMNS($(($columns + $parts) -join ', '))" : "EVALUATE ROW($($parts -join ', '))")
            while (-not $answer.EOF) {
                $fields = @(for ($i = 0; $i -lt $answer.Fields.Count; $i++) { , $answer.Fields.Item($i).Value })
                $found[(@($fields | Select-Object -First $columns.Count) -join '|')] = @($fields | Select-Object -Skip $columns.Count)
                $answer.MoveNext()
            }
            foreach ($row in $group.rows) {
                $own = $found[($row.key -join '|')]
                for ($i = 0; $i -lt $row.values.Count; $i++) {
                    $a = if ($own) { $own[$i] }; if ($a -is [DBNull]) { $a = $null }
                    $b = $row.values[$i]
                    if (($null -eq $a -and $null -eq $b) -or ($null -ne $a -and $null -ne $b -and [Math]::Abs([double]$a - [double]$b) -le 1e-9 * [Math]::Max(1, [Math]::Abs([double]$a)))) { $right++ }
                    else { $wrong++; "$($set.page) $($set.measures[$i][0]) for $($row.key -join ', '): DAX '$a', page '$b'" }
                }
            }
        }
        $book.Close($false); $book = $null
    }
    "$right results are the same in DAX, $wrong are different."
}
finally {
    if ($book) { $book.Close($false) }
    $excel.Quit()
    $null = [Runtime.InteropServices.Marshal]::ReleaseComObject($excel)
}
if ($wrong) { exit 1 }
