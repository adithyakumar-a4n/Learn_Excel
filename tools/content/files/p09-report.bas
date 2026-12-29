Attribute VB_Name = "MonthlyReport"
Option Explicit

' Refreshes the workbook, checks the proof and lists all open orders on the sheet Open.
Sub MakeReport()
    Dim orders As Worksheet, target As Worksheet
    Dim r As Long, last As Long, used As Long

    ThisWorkbook.RefreshAll
    Application.Calculate
    If Worksheets("Report").Range("B23").Value <> "OK" Then
        MsgBox "The proof on the sheet Report is not OK. Nothing was made."
        Exit Sub
    End If

    Set orders = Worksheets("Orders")
    Set target = EmptySheet("Open")
    orders.Range("A1:G1").Copy target.Range("A1")
    used = 1
    last = orders.Cells(orders.Rows.Count, 1).End(xlUp).Row
    For r = 2 To last
        If orders.Cells(r, 7).Value <> "OK" Then
            used = used + 1
            target.Range("A" & used & ":G" & used).Value = orders.Range("A" & r & ":G" & r).Value
        End If
    Next r
    target.Columns(2).NumberFormat = "d mmm yyyy"
    target.Columns("A:G").AutoFit
    MsgBox used - 1 & " orders need attention."
End Sub

' Saves the sheet Report as a PDF beside the workbook.
Sub SavePdf()
    Dim file As String
    If ThisWorkbook.Path = "" Then
        MsgBox "Save the workbook first."
        Exit Sub
    End If
    file = ThisWorkbook.Path & "\report-" & Format(Worksheets("Report").Range("B1").Value, "yyyy-mm") & ".pdf"
    Worksheets("Report").ExportAsFixedFormat xlTypePDF, file
    MsgBox "Saved: " & file
End Sub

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
