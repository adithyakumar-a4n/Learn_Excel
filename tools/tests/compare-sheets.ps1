# Calculates every practice sheet of the pages with real Excel and compares the results.
# -Old works with Excel 2021: it skips the sheets that need newer functions.
# Run node tools/build.cjs first. -Part 1 -Of 3 checks a third, so that three windows can share the work.
param([int]$Part = 1, [int]$Of = 1, [string]$Only = '', [switch]$Old)
$ErrorActionPreference = 'Stop'
$all = Get-Content "$PSScriptRoot/../output/sheets.json" -Raw -Encoding utf8 | ConvertFrom-Json -NoEnumerate
$errors = @{ -2146826281 = '#DIV/0!'; -2146826246 = '#N/A'; -2146826259 = '#NAME?'; -2146826288 = '#NULL!'; -2146826252 = '#NUM!'; -2146826265 = '#REF!'; -2146826273 = '#VALUE!'; -2146826243 = '#SPILL!'; -2146826238 = '#CALC!' }
$excel = New-Object -ComObject Excel.Application
if (-not $Old -and $excel.Evaluate('=SUM(TAKE({1;2},1))') -ne 1) {
    $excel.Quit()
    throw 'This Excel does not know the newer functions, so its results would be wrong. Open Excel, sign in under File > Account, and try again.'
}
$newer = '\b(TAKE|DROP|CHOOSECOLS|CHOOSEROWS|EXPAND|VSTACK|HSTACK|WRAPROWS|WRAPCOLS|TOROW|TOCOL|TEXTBEFORE|TEXTAFTER|TEXTSPLIT|LAMBDA|MAP|REDUCE|SCAN|MAKEARRAY|BYROW|BYCOL|ISOMITTED|GROUPBY|PIVOTBY|REGEXTEST|REGEXEXTRACT|REGEXREPLACE)\('
$skipped = 0
$added = @(); $right = 0; $wrong = 0; $number = 0
try {
    $excel.DisplayAlerts = $false
    $excel.SheetsInNewWorkbook = 1
    $book = $excel.Workbooks.Add()
    $excel.Calculation = -4135
    $excel.ScreenUpdating = $false
    foreach ($figure in $all) {
        $number++
        if (($number % $Of) -ne ($Part % $Of)) { continue }
        if ($Only -and $figure.title -notlike "*$Only*") { continue }
        if ($Old -and ($figure | ConvertTo-Json -Depth 9 -Compress) -match $newer) { $skipped++; continue }
        $names = @($figure.states[0] | ForEach-Object name)
        # One workbook for all figures: a new one each time would take much longer.
        foreach ($name in $added) { $null = $book.Names.Item($name).Delete() }
        $added = @($figure.names.PSObject.Properties | ForEach-Object { $_.Name })
        while ($book.Worksheets.Count -gt 1) { $null = $book.Worksheets.Item(2).Delete() }
        $null = $book.Worksheets.Item(1).Cells.Clear()
        for ($i = 0; $i -lt $names.Count; $i++) {
            if ($i) { $sheet = $book.Worksheets.Add([Type]::Missing, $book.Worksheets.Item($book.Worksheets.Count)) } else { $sheet = $book.Worksheets.Item(1) }
            if ($sheet.Name -cne $names[$i]) { $sheet.Name = $names[$i] }
        }
        foreach ($name in $figure.names.PSObject.Properties) { $null = $book.Names.Add($name.Name, "=$($name.Value)") }
        $state = 0
        foreach ($sheets in $figure.states) {
            foreach ($part_ in $sheets) {
                $sheet = $book.Worksheets.Item($part_.name)
                $null = $sheet.Cells.Clear()
                if (-not $part_.cells.Count) { continue }
                $rows = ($part_.cells | ForEach-Object { $_[0] } | Measure-Object -Maximum).Maximum
                $cols = ($part_.cells | ForEach-Object { $_[1] } | Measure-Object -Maximum).Maximum
                $values = [object[,]]::new($rows, $cols)
                foreach ($cell in $part_.cells) { $values[($cell[0] - 1), ($cell[1] - 1)] = [string]$cell[2] }
                try { $sheet.Range($sheet.Cells.Item(1, 1), $sheet.Cells.Item($rows, $cols)).Formula2 = $values }
                catch {
                    foreach ($cell in $part_.cells) {
                        try { $sheet.Cells.Item($cell[0], $cell[1]).Formula2 = [string]$cell[2] }
                        catch { $wrong++; "$($figure.title) [$state] Excel refuses $($cell[2])" }
                    }
                }
                foreach ($array in $part_.arrays) { if ($array) { $sheet.Range([string]$array[0]).FormulaArray = [string]$array[1] } }
            }
            $excel.Calculate()
            foreach ($part_ in $sheets) {
                $sheet = $book.Worksheets.Item($part_.name)
                if (-not $part_.results.Count) { continue }
                $found_ = $sheet.Range("A1:AZ" + [Math]::Max(2, ($part_.results | ForEach-Object { $_[0] } | Measure-Object -Maximum).Maximum)).Value2
                foreach ($result in $part_.results) {
                    $found = $found_[$result[0], $result[1]]
                    $wanted = $result[2]
                    if ($found -is [int]) { $found = $errors[$found] ?? "error $found" }
                    $same = if ($found -is [double] -and $wanted -isnot [string] -and $wanted -isnot [bool]) { [Math]::Abs($found - [double]$wanted) -le 1e-7 * [Math]::Max(1, [Math]::Abs($found)) } else { "$found" -ceq "$wanted" }
                    if ($same) { $right++ } else { $wrong++; "$($figure.title) [$state] $($part_.name)!R$($result[0])C$($result[1]) $($sheet.Cells.Item($result[0], $result[1]).Formula2): Excel $found, page $wanted" }
                }
            }
            $state++
        }
    }
    "$right results are the same in Excel, $wrong are different.$(if ($skipped) { " $skipped sheets need a newer Excel." })"
}
finally {
    if ($book) { $book.Close($false) }
    $excel.Quit()
    $null = [Runtime.InteropServices.Marshal]::ReleaseComObject($excel)
}
if ($wrong) { exit 1 }
