# Creates the starter and solution workbooks with real Excel, from output/workbooks.json. Run node tools/build.cjs first.
# It also compares every result with the page. -Part 1 -Of 3 makes a third of them; -Only 25 makes the ones of lesson 25.
param([int]$Part = 1, [int]$Of = 1, [string]$Only = '')
$ErrorActionPreference = 'Stop'
$books = Get-Content "$PSScriptRoot/output/workbooks.json" -Raw -Encoding utf8 | ConvertFrom-Json -NoEnumerate
$root = (Resolve-Path "$PSScriptRoot/../Excel Block").Path
$none = [Type]::Missing
$COLOURS = @{ green = 0xCEEFC6; red = 0xCEC7FF; yellow = 0x9CEBFF; blue = 0xFBE0CF; dark = 0x417C10 }
$CHARTS = @{ column = 51; bar = 57; stacked = 52; line = 65; pie = 5; doughnut = -4120; area = 1; scatter = -4169; histogram = 118; pareto = 122; box = 121; waterfall = 119; funnel = 123; treemap = 117; sunburst = 120 }
$HOW = @{ sum = -4157; count = -4112; average = -4106; max = -4136; min = -4139 }
$SHOW = @{ ofTotal = 8; ofRow = 6; ofColumn = 7; change = 4; difference = 2; running = 5 }
$errors = @{ -2146826281 = '#DIV/0!'; -2146826246 = '#N/A'; -2146826259 = '#NAME?'; -2146826252 = '#NUM!'; -2146826265 = '#REF!'; -2146826273 = '#VALUE!'; -2146826243 = '#SPILL!'; -2146826238 = '#CALC!' }

function Get-Sheet($name) {
    foreach ($sheet in $book.Worksheets) { if ($sheet.Name -eq $name) { return $sheet } }
    $sheet = $book.Worksheets.Add($none, $book.Worksheets.Item($book.Worksheets.Count))
    $sheet.Name = $name
    $sheet
}
function Add-Picture($sheet, $chart, $source) {
    $at = $sheet.Range($chart.at)
    $width = $chart.width ?? 420; $height = $chart.height ?? 250
    if ($source.GetType) { $null = $source.Worksheet.Activate(); $null = $source.Select(); $null = $sheet.Activate() }
    $shape = $sheet.Shapes.AddChart2(-1, $CHARTS[$chart.type], $at.Left, $at.Top, $width, $height)
    $picture = $shape.Chart
    $picture.SetSourceData($source)
    $picture.HasTitle = $true
    if ($chart.titleCell) { $cell, $from = ([string]$chart.titleCell).Split('!')[-1, -2]; $picture.ChartTitle.Formula = "='$($from ?? $sheet.Name)'!$($sheet.Range($cell).Address($true, $true))" } else { $picture.ChartTitle.Text = [string]$chart.title }
    if ($chart.type -in 'column', 'bar', 'stacked', 'line', 'area', 'scatter') {
        if ($chart.type -eq 'bar') { $picture.Axes(1).ReversePlotOrder = $true; $picture.Axes(1).Crosses = 2 } # the first item on top, the scale below
        if ($picture.SeriesCollection().Count -eq 1) {
            $picture.HasLegend = $false
            $picture.SeriesCollection(1).Format.Fill.ForeColor.RGB = 0x417C10
            if ($chart.type -eq 'line') { $picture.SeriesCollection(1).Format.Line.ForeColor.RGB = 0x417C10 }
        }
        else {
            $picture.SetElement(104) # the legend, below the chart
            $colours = 0xE07D25, 0x3072F4, 0x94B800, 0x00A6F2, 0xAC7FEE, 0x178A00
            for ($i = 1; $i -le [Math]::Min(6, $picture.SeriesCollection().Count); $i++) {
                $series = $picture.SeriesCollection($i)
                if ($chart.type -eq 'line') { $series.Format.Line.ForeColor.RGB = $colours[$i - 1]; $series.MarkerBackgroundColor = $colours[$i - 1]; $series.MarkerForegroundColor = $colours[$i - 1] }
                else { $series.Format.Fill.ForeColor.RGB = $colours[$i - 1] }
            }
        }
        if ($chart.type -in 'column', 'bar', 'stacked') {
            $picture.ChartGroups(1).GapWidth = 60
            $picture.Axes(1).TickLabelPosition = -4134 # the names stay at the side, also when a value is negative
            if ($picture.Axes(2).MinimumScale -gt 0) { $picture.Axes(2).MinimumScale = 0 } # shorter columns would exaggerate the differences
        }
        foreach ($axis in @(1, $chart.xTitle), @(2, $chart.yTitle)) {
            if ($axis[1]) { $picture.Axes($axis[0]).HasTitle = $true; $picture.Axes($axis[0]).AxisTitle.Text = [string]$axis[1] }
        }
    }
    if ($chart.type -eq 'waterfall') { $points = $picture.SeriesCollection(1).Points(); $points.Item($points.Count).IsTotal = $true }
    try { $picture.ShowAllFieldButtons = $false } catch { } # only PivotCharts have these buttons
    $null = $sheet.Range('A1').Select()
}

function Add-Measures($list) {
    $tables = $book.Model.ModelTables
    foreach ($measure in $list) {
        $format = if ($measure[3] -eq '%') { $book.Model.ModelFormatPercentageNumber($false, 1) } elseif ($measure[3] -eq '0.0') { $book.Model.ModelFormatDecimalNumber($true, 1) } else { $book.Model.ModelFormatWholeNumber($true) }
        $null = $book.Model.ModelMeasures.Add([string]$measure[1], $tables.Item($measure[0]), [string]$measure[2], $format)
    }
}

function Invoke-Step($op) {
    $sheet = if ($op.sheet) { Get-Sheet $op.sheet }
    switch ($op.do) {
        'table' {
            $table = $sheet.ListObjects.Add(1, $sheet.Range($op.range), $null, 1)
            $table.Name = $op.name
            $table.TableStyle = 'TableStyleLight21'
        }
        'mistakes' { foreach ($cell in $op.cells.PSObject.Properties) { $sheet.Range($cell.Name).Formula2 = [string]$cell.Value } }
        'freeze' {
            $null = $sheet.Activate()
            $window = $excel.ActiveWindow
            $window.FreezePanes = $false
            $window.SplitRow = [int]$op.rows; $window.SplitColumn = [int]($op.cols ?? 0)
            $window.FreezePanes = $true
        }
        'format' {
            $range = $sheet.Range($op.range)
            if ($op.align) { $range.HorizontalAlignment = @{ left = -4131; center = -4108; right = -4152 }[$op.align] }
            if ($op.fill) { $range.Interior.Color = $COLOURS[$op.fill] }
            if ($op.bold) { $range.Font.Bold = $true }
            if ($op.size) { $range.Font.Size = $op.size }
            if ($op.wrap) { $range.WrapText = $true }
            if ($op.white) { $range.Font.Color = 0xFFFFFF }
            if ($op.code) { $range.NumberFormat = [string]($op.code -replace '₹', '"₹"') }
            if ($op.border -eq 'bottom') { $range.Borders.Item(9).LineStyle = 1 }
            if ($op.height) { $range.RowHeight = $op.height }
        }
        'rule' {
            $range = $sheet.Range($op.range)
            $null = $sheet.Activate(); $null = $range.Select()
            $rules = $range.FormatConditions
            $rule = switch ($op.kind) {
                'above' { $rules.Add(1, 5, "=$($op.value)") }
                'below' { $rules.Add(1, 6, "=$($op.value)") }
                'equals' { $rules.Add(1, 3, "=""$($op.value)""") }
                'formula' { $rules.Add(2, $none, [string]$op.value) }
                'duplicates' { $item = $rules.AddUniqueValues(); $item.DupeUnique = 1; $item }
                'bars' { $item = $rules.AddDatabar(); $item.BarColor.Color = 0xC7DCB9; $item }
                'scale' { $item = $rules.AddColorScale(2); $item.ColorScaleCriteria.Item(1).FormatColor.Color = 0xFFFFFF; $item.ColorScaleCriteria.Item(2).FormatColor.Color = 0x8FC47A; $item }
                'icons' { $rules.AddIconSetCondition() }
            }
            if ($op.look) { $rule.Interior.Color = $COLOURS[$op.look] }
            $null = $sheet.Range('A1').Select()
        }
        'validation' {
            $range = $sheet.Range($op.range)
            $null = $sheet.Activate(); $null = $range.Select()
            $kind = @{ whole = 1; decimal = 2; list = 3; date = 4; length = 6; formula = 7 }[$op.kind]
            $limits = $op.a, $op.b | ForEach-Object { if ($op.kind -eq 'date') { [string][int][datetime]::Parse($_).ToOADate() } else { $_ } }
            $first = if ($op.kind -eq 'list') { [string]$op.list } else { [string]$limits[0] }
            $range.Validation.Delete()
            if ($op.b) { $null = $range.Validation.Add($kind, 1, 1, $first, [string]$limits[1]) } else { $null = $range.Validation.Add($kind, 1, 1, $first) }
            if ($op.message) { $range.Validation.ErrorMessage = [string]$op.message }
            $null = $sheet.Range('A1').Select()
        }
        'chart' { Add-Picture $sheet $op ($op.from ? (Get-Sheet $op.from) : $sheet).Range($op.range) }
        'nogrid' { $null = $sheet.Activate(); $excel.ActiveWindow.DisplayGridlines = $false }
        'verify' {
            # Compares a result of the finished workbook, for example of a query, with the value that the page shows.
            $excel.Calculate()
            $found = if ($op.dax) { $book.Model.DataModelConnection.ModelConnection.ADOConnection.Execute("EVALUATE ROW(""x"", $($op.dax))").Fields.Item(0).Value } else { $excel.Evaluate([string]$op.formula) }
            if ($found -isnot [string] -and $null -ne $found) { $found = [double]$found }
            if ($found -is [double] -and [Math]::Abs($found - [double]$op.value) -le 1e-6 * [Math]::Max(1, [Math]::Abs($found))) { $script:right++ } else { $script:wrong++; "$($spec.file) $($op.formula)$($op.dax): Excel $found, expected $($op.value)" }
        }
        'spark' { $null = $sheet.Range($op.cell).SparklineGroups.Add(1, [string]$op.range) }
        'print' {
            $page = $sheet.PageSetup
            $page.Zoom = $false; $page.FitToPagesWide = 1
            if ($op.tall) { $page.FitToPagesTall = [int]$op.tall } else { $page.FitToPagesTall = $false }
            $page.Orientation = $op.landscape ? 2 : 1
            if ($op.titleRows) { $page.PrintTitleRows = "`$1:`$$($op.titleRows)" }
            if ($op.area) { $page.PrintArea = [string]$op.area }
            if ($op.footer) { $page.CenterFooter = 'Page &P of &N' }
        }
        'pivot' {
            $name = $op.name ?? $op.sheet
            if (-not $caches[$op.source]) { $caches[$op.source] = $book.PivotCaches().Create(1, [string]$op.source) }
            $pivot = $caches[$op.source].CreatePivotTable($sheet.Range($op.at ?? 'A3'), [string]$name)
            $pivot.TableStyle2 = 'PivotStyleLight21'
            foreach ($field in $op.rows) { $pivot.PivotFields($field).Orientation = 1 }
            foreach ($field in $op.cols) { $pivot.PivotFields($field).Orientation = 2 }
            foreach ($field in $op.filters) { $pivot.PivotFields($field).Orientation = 3 }
            if ($op.group) {
                $null = $pivot.AddDataField($pivot.PivotFields('Order'), 'x', -4112)
                $null = $pivot.PivotFields($op.group).DataRange.Cells.Item(1).Group($true, $true, $none, [object[]]($false, $false, $false, $false, [bool]$op.months, -not $op.months, $true))
                $pivot.PivotFields('x').Orientation = 0
                # The groups can move to the columns, or disappear: after: { "Years (Date)": 2, "Date": 0 }
                foreach ($move in $op.after.PSObject.Properties) { $pivot.PivotFields($move.Name).Orientation = [int]$move.Value }
            }
            $captions = @{}
            foreach ($value in $op.values) {
                $caption = "$((Get-Culture).TextInfo.ToTitleCase($value[1])) of $($value[0])"
                if ($value.Count -gt 3) { $caption = @{ ofTotal = 'Share of total'; ofRow = 'Share of row'; ofColumn = 'Share of column'; change = 'Change'; running = 'Running total'; difference = 'Difference' }[$value[3]] }
                $field = $pivot.AddDataField($pivot.PivotFields($value[0]), $caption, $HOW[$value[1]])
                if ($value.Count -gt 3) {
                    $field.Calculation = $SHOW[$value[3]]
                    if ($value[3] -in 'change', 'difference', 'running') { $field.BaseField = $op.group ? "Years ($($op.group))" : $op.rows[0] }
                    if ($value[3] -in 'change', 'difference') { $field.BaseItem = '(previous)' }
                }
                $field.NumberFormat = [string]($value[2] -replace '₹', '"₹"')
            }
            if ($op.calculated) {
                $null = $pivot.CalculatedFields().Add($op.calculated[0], $op.calculated[1], $true)
                $field = $pivot.AddDataField($pivot.PivotFields($op.calculated[0]), "$($op.calculated[0]) ", -4157)
                $field.NumberFormat = [string]($op.calculated[2] -replace '₹', '"₹"')
            }
            if ($op.sort) { $pivot.PivotFields($op.sort[0]).AutoSort(2, $op.sort[1]) }
            $top = 2
            foreach ($slicer in $op.slicers) {
                $cell = $sheet.Range($slicer[1])
                $cache = $book.SlicerCaches.Add2($pivot, [string]$slicer[0])
                $made = $cache.Slicers.Add($sheet, $none, $none, [string]$slicer[0], $cell.Top + $top, $cell.Left, $slicer[2], 95)
                $made.NumberOfColumns = 2
            }
            if ($op.connect) { foreach ($cache in $book.SlicerCaches) { if (@($cache.PivotTables | ForEach-Object Name) -contains $op.connect) { $cache.PivotTables.AddPivotTable($pivot) } } }
            if ($op.chart) { Add-Picture $sheet $op.chart $pivot.TableRange1 }
        }
        'query' {
            $null = $book.Queries.Add([string]$op.name, [string]$op.m, [string]($op.note ?? ''))
            $source = "OLEDB;Provider=Microsoft.Mashup.OleDb.1;Data Source=`$Workbook`$;Location=$($op.name);Extended Properties="""""
            if ($op.load -eq 'sheet') {
                $table = $sheet.ListObjects.Add(0, $source, $none, 1, $sheet.Range($op.at ?? 'A1'))
                $table.QueryTable.CommandType = 2
                $table.QueryTable.CommandText = [string[]]"SELECT * FROM [$($op.name)]"
                $table.QueryTable.BackgroundQuery = $false
                $null = $table.QueryTable.Refresh($false)
                $table.Name = "$($op.name -replace '\W', '_')_result"
                $table.TableStyle = 'TableStyleLight21'
            }
            if ($op.load -eq 'model') { $null = $book.Connections.Add2("Query - $($op.name)", '', $source, "`"$($op.name)`"", 6, $true, $false) }
        }
        'model' {
            foreach ($name in $op.tables) { $null = $book.Connections.Add2("WorksheetConnection_$name", '', "WORKSHEET;$($book.FullName)", "$($book.Name)!$name", 7, $true, $false) }
            $tables = $book.Model.ModelTables
            foreach ($link in $op.links) {
                $from, $to = $link | ForEach-Object { , ($_ -split '\.') }
                $null = $book.Model.ModelRelationships.Add($tables.Item($from[0]).ModelTableColumns.Item($from[1]), $tables.Item($to[0]).ModelTableColumns.Item($to[1]))
            }
            Add-Measures $op.measures
        }
        'measures' { Add-Measures $op.measures }
        'modelpivot' {
            $cache = $book.PivotCaches().Create(2, $book.Model.DataModelConnection, 6)
            $pivot = $cache.CreatePivotTable($sheet.Range($op.at ?? 'A3'), [string]($op.name ?? $op.sheet))
            $pivot.TableStyle2 = 'PivotStyleLight21'
            foreach ($field in $op.rows) { $pivot.CubeFields.Item("[$($field -replace '\.', '].[')]").Orientation = 1 }
            foreach ($field in $op.cols) { $pivot.CubeFields.Item("[$($field -replace '\.', '].[')]").Orientation = 2 }
            foreach ($measure in $op.values) { $null = $pivot.AddDataField($pivot.CubeFields.Item("[Measures].[$measure]")) }
        }
        default { throw "Unknown step $($op.do)" }
    }
}

$excel = New-Object -ComObject Excel.Application
if ($excel.Evaluate('=SUM(TAKE({1;2},1))') -ne 1) {
    $excel.Quit()
    throw 'This Excel does not know the newer functions, so its results would be wrong. Open Excel, sign in under File > Account, and try again.'
}
$wrong = 0; $right = 0; $number = 0
try {
    $excel.DisplayAlerts = $false
    $excel.ScreenUpdating = $false
    $excel.SheetsInNewWorkbook = 1
    foreach ($spec in $books) {
        if ($Only -and $spec.file -notmatch $Only) { continue }
        $number++
        if (($number % $Of) -ne ($Part % $Of)) { continue }
        $caches = @{}
        $book = $excel.Workbooks.Add()
        try {
        $path = Join-Path $root ($spec.file -replace '/', '\')
        $first = $true
        foreach ($item in $spec.sheets) {
            if ($first) { $sheet = $book.Worksheets.Item(1); $sheet.Name = $item.name; $first = $false } else { $sheet = Get-Sheet $item.name }
            foreach ($format in $item.formats) { $sheet.Range($format[0]).NumberFormat = [string]($format[1] -replace '₹', '"₹"') }
            $rows = $item.rows.Count; $cols = $item.rows[0].Count
            $values = [object[,]]::new($rows, $cols)
            for ($r = 0; $r -lt $rows; $r++) { for ($c = 0; $c -lt $cols; $c++) { if ($item.rows[$r][$c] -ne '') { $values[$r, $c] = [string]$item.rows[$r][$c] } } }
            $sheet.Range($sheet.Cells.Item(1, 1), $sheet.Cells.Item($rows, $cols)).Formula2 = $values
            foreach ($cell in $item.bold) { $sheet.Range($cell).Font.Bold = $true }
            for ($c = 1; $c -le $cols; $c++) {
                if ($item.rows[0][$c - 1] -ne '') { $cell = $sheet.Cells.Item(1, $c); $cell.Font.Bold = $true; $cell.Interior.Color = 0x417C10; $cell.Font.Color = 0xFFFFFF }
            }
            $sheet.Range($sheet.Cells.Item(1, 1), $sheet.Cells.Item(1, $cols + 2)).ColumnWidth = 13
            foreach ($column in $spec.wide.($item.name).PSObject.Properties) { $sheet.Range("$($column.Name)1").ColumnWidth = $column.Value }
        }
        foreach ($name in $spec.names.PSObject.Properties) { $null = $book.Names.Add($name.Name, "=$($name.Value)") }
        # The yellow cells are the ones to fill.
        foreach ($answer in $spec.answers) { (Get-Sheet $answer.sheet).Range($answer.range).Interior.Color = 0xD6F8FF }
        foreach ($op in $spec.start) { Invoke-Step $op }
        $book.RemovePersonalInformation = $true
        $null = $book.Worksheets.Item(1).Activate()
        $book.SaveAs("$path-starter.xlsx", 51)
        foreach ($answer in $spec.answers) { (Get-Sheet $answer.sheet).Range($answer.range).Formula2 = [string]$answer.formula }
        # Data with a mistake in the starter becomes right again: { do: "mistakes", cells: …, back: … }
        foreach ($op in $spec.start) { if ($op.back) { foreach ($cell in $op.back.PSObject.Properties) { (Get-Sheet $op.sheet).Range($cell.Name).Formula2 = [string]$cell.Value } } }
        $excel.Calculate()
        foreach ($answer in $spec.answers) {
            $found = (Get-Sheet $answer.sheet).Range($answer.range).Value2
            for ($i = 0; $i -lt $answer.values.Count; $i++) {
                $value = if ($answer.values.Count -eq 1) { $found } else { $found[([Math]::Floor($i / $answer.cols) + 1), ($i % $answer.cols + 1)] }
                $wanted = $answer.values[$i]
                if ($value -is [int]) { $value = $errors[$value] }
                $same = if ($value -is [double] -and $wanted -isnot [string]) { [Math]::Abs($value - [double]$wanted) -le 1e-7 * [Math]::Max(1, [Math]::Abs($value)) } else { "$value" -ceq "$wanted" }
                if ($same) { $right++ } else { $wrong++; "$($spec.file) $($answer.sheet)!$($answer.range) number $($i + 1): Excel $value, page $wanted" }
            }
        }
        # Queries read their files from the folder in the cell “Folder”. The saved workbook shows an example path.
        $folder = if ($spec.names.Folder) { $book.Names.Item('Folder').RefersToRange }
        if ($folder) { $example = $folder.Value2; $folder.Value2 = Split-Path $path; $book.Queries.FastCombine = $true }
        foreach ($op in $spec.solution) { Invoke-Step $op }
        if ($folder) { $folder.Value2 = $example }
        $null = $book.Worksheets.Item(1).Activate()
        $book.SaveAs("$path-solution.xlsx", 51)
        }
        catch { $wrong++; "$($spec.file) FAILED: $($_.Exception.Message) line $($_.InvocationInfo.ScriptLineNumber)" }
        $book.Close($false); $book = $null
    }
    "$right results are the same in Excel and on the page, $wrong are different."
}
finally {
    if ($book) { $book.Close($false) }
    $excel.Quit()
    $null = [Runtime.InteropServices.Marshal]::ReleaseComObject($excel)
}
if ($wrong) { exit 1 }
