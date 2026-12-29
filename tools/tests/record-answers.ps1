# Lets real Excel calculate every formula in excel-cases.json and saves the answers in excel-answers.json.
# Run it again after adding cases. It starts its own hidden Excel and closes only that one.
$ErrorActionPreference = 'Stop'
$cases = Get-Content "$PSScriptRoot/excel-cases.json" -Raw -Encoding utf8 | ConvertFrom-Json -NoEnumerate
$codes = @{ -2146826281 = '#DIV/0!'; -2146826246 = '#N/A'; -2146826259 = '#NAME?'; -2146826288 = '#NULL!'; -2146826252 = '#NUM!'; -2146826265 = '#REF!'; -2146826273 = '#VALUE!'; -2146826243 = '#SPILL!'; -2146826238 = '#CALC!' }
function Convert-Cell($value) {
    if ($value -is [int]) { return @{ err = $(if ($codes.ContainsKey($value)) { $codes[$value] } else { "$value" }) } }
    return $value
}
$excel = New-Object -ComObject Excel.Application
if ($excel.Evaluate('=SUM(TAKE({1;2},1))') -ne 1) {
    $excel.Quit()
    throw 'This Excel does not know the newer functions, so its results would be wrong. Open Excel, sign in under File > Account, and try again.'
}
try {
    $excel.DisplayAlerts = $false
    $book = $excel.Workbooks.Add()
    $sheet = $book.Worksheets.Item(1)
    for ($r = 0; $r -lt $cases.data.Count; $r++) {
        for ($c = 0; $c -lt $cases.data[$r].Count; $c++) {
            $value = $cases.data[$r][$c]
            if ($null -eq $value -or ($value -is [string] -and $value -eq '')) { continue }
            $cell = $sheet.Cells.Item($r + 1, $c + 1)
            # Text and numbers need separate lines: PowerShell remembers the type of the first call.
            if ($value -is [string]) {
                $cell.NumberFormat = '@'
                $cell.Value2 = [string]$value
                $cell.NumberFormat = 'General'
            }
            else { $cell.Value2 = [double]$value }
        }
    }
    $answers = [Collections.Generic.List[object]]::new() # in the order of the formulas
    $target = $sheet.Range('K20')
    foreach ($formula in $cases.formulas) {
        try { $target.Formula2 = $formula }
        catch { "Excel refuses $formula"; $answers.Add(@{ err = 'refused' }); continue }
        if ($target.HasSpill) {
            $area = $target.SpillingToRange
            $rows = [Collections.Generic.List[object]]::new()
            for ($r = 1; $r -le $area.Rows.Count; $r++) {
                $row = [Collections.Generic.List[object]]::new()
                for ($c = 1; $c -le $area.Columns.Count; $c++) { $row.Add((Convert-Cell $area.Cells.Item($r, $c).Value2)) }
                $rows.Add($row)
            }
            $answers.Add(@{ rows = $rows })
        }
        else { $answers.Add((Convert-Cell $target.Value2)) }
        $null = $target.ClearContents()
    }
    @{ version = "$($excel.Version) build $($excel.Build)"; answers = $answers } | ConvertTo-Json -Depth 6 -Compress | Set-Content "$PSScriptRoot/excel-answers.json" -Encoding utf8
    "Recorded $($answers.Count) answers with Excel $($excel.Version) build $($excel.Build)"
}
finally {
    if ($book) { $book.Close($false) }
    $excel.Quit()
    $null = [Runtime.InteropServices.Marshal]::ReleaseComObject($excel)
}
