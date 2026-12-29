Attribute VB_Name = "CourseMacros"
Option Explicit

' Colours each amount above the limit on the sheet Sales.
Sub MarkLarge()
    Dim sheet As Worksheet, r As Long, last As Long
    Dim limit As Double
    limit = 1000
    Set sheet = Worksheets("Sales")
    last = sheet.Cells(sheet.Rows.Count, 1).End(xlUp).Row
    For r = 2 To last
        If sheet.Cells(r, 8).Value > limit Then
            sheet.Cells(r, 8).Interior.Color = vbYellow
        Else
            sheet.Cells(r, 8).Interior.ColorIndex = xlNone
        End If
    Next r
End Sub

' Makes the sheet Report with one row for each city.
Sub CityReport()
    Dim source As Worksheet, report As Worksheet
    Dim r As Long, last As Long, used As Long, found As Long, i As Long
    Set source = Worksheets("Sales")
    Set report = EmptySheet("Report")
    report.Range("A1").Value = "City"
    report.Range("B1").Value = "Amount"
    report.Range("A1:B1").Font.Bold = True
    used = 1
    last = source.Cells(source.Rows.Count, 1).End(xlUp).Row
    For r = 2 To last
        found = 0
        For i = 2 To used
            If report.Cells(i, 1).Value = source.Cells(r, 3).Value Then found = i
        Next i
        If found = 0 Then
            used = used + 1
            found = used
            report.Cells(found, 1).Value = source.Cells(r, 3).Value
        End If
        report.Cells(found, 2).Value = report.Cells(found, 2).Value + source.Cells(r, 8).Value
    Next r
    report.Range("B2:B" & used).NumberFormat = "#,##0"
    report.Columns("A:B").AutoFit
End Sub

' Bold titles and wide columns on every sheet.
Sub TidyUp()
    Dim sheet As Worksheet
    For Each sheet In Worksheets
        sheet.Rows(1).Font.Bold = True
        sheet.UsedRange.Columns.AutoFit
    Next sheet
End Sub

' Use it in a cell: =PriceWithTax(100)
Function PriceWithTax(price As Double) As Double
    PriceWithTax = price * 1.18
End Function

' Gives an empty sheet with this name: the old one, cleared, or a new one.
Private Function EmptySheet(title As String) As Worksheet
    Dim sheet As Worksheet
    For Each sheet In Worksheets
        If sheet.Name = title Then Set EmptySheet = sheet
    Next sheet
    If EmptySheet Is Nothing Then
        Set EmptySheet = Worksheets.Add(After:=Worksheets(Worksheets.Count))
        EmptySheet.Name = title
    End If
    EmptySheet.Cells.Clear
End Function
