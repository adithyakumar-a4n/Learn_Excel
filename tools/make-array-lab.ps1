# Creates tools/content/files/array-lab.xlsx, the test data for modern and classic arrays in lesson 20.
# It needs Excel 2021 or later. Run node tools/build.cjs afterwards: that copies the file into the lesson.
$ErrorActionPreference = 'Stop'
$file = Join-Path $PSScriptRoot 'content/files/array-lab.xlsx'
$items = @('Tea', 20.0), @('Coffee', 35.0), @('Samosa', 15.0), @('Cake', 60.0), @('Juice', 50.0)
$cities = 'Hyderabad', 'Delhi', 'Mumbai', 'Pune'
$rows = [object[,]]::new(41, 5)
$c = 0; foreach ($head in 'Order', 'City', 'Item', 'Price', 'Sold') { $rows[0, $c++] = $head }
for ($i = 1; $i -le 40; $i++) {
    $item = $items[($i * 7 + [Math]::Floor($i / 4)) % 5]
    $rows[$i, 0] = [double](1000 + $i); $rows[$i, 1] = $cities[($i * 3 + [Math]::Floor($i / 5)) % 4]
    $rows[$i, 2] = $item[0]; $rows[$i, 3] = $item[1]; $rows[$i, 4] = [double](2 + ($i * 11) % 9)
}
$rupee = [string][char]0x20B9 + '#,##0'
$excel = New-Object -ComObject Excel.Application
try {
    $excel.DisplayAlerts = $false
    $book = $excel.Workbooks.Add()
    $none = [Type]::Missing
    while ($book.Worksheets.Count -lt 3) { $null = $book.Worksheets.Add($none, $book.Worksheets.Item($book.Worksheets.Count)) }
    $names = 'Orders', 'Compare', 'Practise'
    0..2 | ForEach-Object { $book.Worksheets.Item($_ + 1).Name = $names[$_] }
    $orders = $book.Worksheets.Item('Orders')
    $orders.Range('A1:E41').Value2 = $rows
    $orders.Range('F1').Value2 = 'Income'
    $orders.Range('F2:F41').Formula2 = '=D2*E2'
    $orders.Range('D2:D41').NumberFormat = $rupee; $orders.Range('F2:F41').NumberFormat = $rupee

    function Write-Cells($sheet, $cells) { foreach ($cell in $cells) { $sheet.Range([string]$cell[0]).Formula2 = [string]$cell[1] } }
    $compare = $book.Worksheets.Item('Compare')
    Write-Cells $compare @(
        @('A1', 'Modern: only the first cell has the formula'), @('E1', 'Classic: entered with Ctrl + Shift + Enter'),
        @('A3', 'City'), @('B3', 'Income'), @('E3', 'City'), @('F3', 'Income'),
        @('A4', '=SORT(UNIQUE(Orders!B2:B41))'),
        @('A12', 'Cities'), @('B12', '=COUNTA(A4#)'), @('E12', 'Cities'), @('F12', '=COUNTA(E4:E7)'),
        @('A14', 'Try: change a city on the sheet Orders to Nagpur. Which list has room for it?'))
    $compare.Range('B4').Formula2 = '=SUMIF(Orders!B2:B41,A4#,Orders!F2:F41)'
    $compare.Range('E4:E7').FormulaArray = '=SORT(UNIQUE(Orders!B2:B41))'
    foreach ($r in 4..7) { $compare.Range("F$r").FormulaArray = "=SUM((Orders!B2:B41=E$r)*Orders!F2:F41)" }
    $compare.Range('B4:B10').NumberFormat = $rupee; $compare.Range('F4:F7').NumberFormat = $rupee
    $practise = $book.Worksheets.Item('Practise')
    Write-Cells $practise @(
        @('A1', 'Your turn'),
        @('A2', '1. In A7, calculate Price times Sold for all orders with one modern formula.'),
        @('A3', '2. In C7:C46, enter the same formula as a classic array. Select all 40 cells first.'),
        @('A4', '3. In E7, add up the modern result with #. In E8, add up the classic one with a range.'),
        @('A6', 'Modern'), @('C6', 'Classic'), @('E6', 'Totals: both should be the same'))
    foreach ($sheet in $book.Worksheets) {
        $null = $sheet.Activate()
        $sheet.Cells.Font.Name = 'Calibri'
        $null = $sheet.Range('A1').Select()
    }
    foreach ($part in @($orders, 'A1:F1'), @($compare, 'A1:F1'), @($compare, 'A3:F3'), @($practise, 'A1'), @($practise, 'A6:E6')) { $part[0].Range([string]$part[1]).Font.Bold = $true }
    $orders.Range('A:F').ColumnWidth = 12; $compare.Range('A:F').ColumnWidth = 13; $practise.Range('A:D').ColumnWidth = 12
    $null = $compare.Activate()
    "Modern: " + (@(4..7 | ForEach-Object { $compare.Range("A$_").Text + ' ' + $compare.Range("B$_").Text }) -join ', ') + '; ' + $compare.Range('B12').Text
    "Classic: " + (@(4..7 | ForEach-Object { $compare.Range("E$_").Text + ' ' + $compare.Range("F$_").Text }) -join ', ') + '; ' + $compare.Range('F12').Text
    $book.RemovePersonalInformation = $true
    if (Test-Path $file) { Remove-Item $file }
    $book.SaveAs($file, 51)
}
finally {
    if ($book) { $book.Close($false) }
    $excel.Quit()
    $null = [Runtime.InteropServices.Marshal]::ReleaseComObject($excel)
}
