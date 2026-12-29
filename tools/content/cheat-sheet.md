Look something up while you work. Each part links to the lesson that explains it.

## Keys

| Keys | What they do |
| {F2} | Edit the cell |
| {F4} | Switch the `$` in a formula, or repeat the last step |
| {Ctrl+Z} and {Ctrl+Y} | Undo and redo |
| {Ctrl+Arrow} | Jump to the end of the data. Add {Shift} to select |
| {Ctrl+A} | Select the whole table |
| {Ctrl+T} | Make a table |
| {Ctrl+Shift+L} | Filter on or off |
| {Ctrl+1} | Format cells |
| {Ctrl+D} | Copy down from the cell above |
| {Ctrl+;} | Write today's date |
| {Alt+=} | Write a SUM |
| {Alt+Enter} | New line inside a cell |
| {Ctrl+`} | Show all formulas |
| {Ctrl+F} and {Ctrl+H} | Find and replace |
| {Ctrl+Shift+V} | Paste only the values |
| {Ctrl+PageDown} | Next sheet |

On a Mac, most of these use {Cmd} instead of {Ctrl}.

## References

| You write | When you copy the formula |
| `A1` | Row and column move |
| `$A$1` | Nothing moves |
| `$A1` | The column stays, the row moves |
| `A$1` | The row stays, the column moves |
| `Sales!A1` | The cell on another sheet |
| `Sales[Amount]` | A whole table column. It grows with the table |
| `A2#` | Everything that spilled from A2 |
| `@A2:A9` | Only the value from the same row |
| `{=A2:A9*2}` | A classic array, entered with {Ctrl+Shift+Enter} |

More: [[06]], [[08]] and [[20]].

## Calculate and count

| Question | Formula |
| Total, average, largest | `=SUM(B2:B9)` `=AVERAGE(B2:B9)` `=MAX(B2:B9)` |
| How many numbers? | `=COUNT(B2:B9)` |
| How many filled cells? | `=COUNTA(A2:A9)` |
| Round to 2 places | `=ROUND(B2,2)` |
| Total for one city | `=SUMIFS(C2:C9,A2:A9,"Delhi")` |
| Count with two conditions | `=COUNTIFS(A2:A9,"Delhi",C2:C9,">500")` |
| Condition from a cell | `=SUMIFS(C2:C9,C2:C9,">="&F1)` |
| Total of the visible rows | `=SUBTOTAL(109,C2:C9)` |
| Percentage change | `=(B3-B2)/B2` |

More: [[07]] and [[12]].

## Decide

| Question | Formula |
| Two results | `=IF(B2>=50,"Pass","Again")` |
| Several steps | `=IFS(B2>=80,"A",B2>=60,"B",TRUE,"C")` |
| Several fixed values | `=SWITCH(A2,"D","Delhi","P","Pune","Unknown")` |
| All conditions, or one of them | `=AND(B2>50,C2>50)` `=OR(B2>50,C2>50)` |
| Only if something is missing | `=IFNA(XLOOKUP(A2,E:E,F:F),"Not found")` |

More: [[11]].

## Find

| Question | Formula |
| Find a value | `=XLOOKUP(A2,E2:E9,F2:F9,"Not found")` |
| In older versions | `=INDEX(F2:F9,MATCH(A2,E2:E9,0))` or `=VLOOKUP(A2,E2:F9,2,FALSE)` |
| Row and column | `=XLOOKUP(A2,E3:E9,XLOOKUP(B2,F2:H2,F3:H9))` |
| The right step, such as a discount | `=XLOOKUP(B2,E2:E5,F2:F5,,-1)` |
| All rows that fit | `=FILTER(A2:C9,A2:A9="Delhi","None")` |

More: [[18]] and [[19]].

## Text

| Question | Formula |
| Remove extra spaces | `=TRIM(A2)` |
| Capital letters | `=UPPER(A2)` `=LOWER(A2)` `=PROPER(A2)` |
| First or last characters | `=LEFT(A2,3)` `=RIGHT(A2,2)` `=MID(A2,4,2)` |
| Before or after a character | `=TEXTBEFORE(A2,"-")` `=TEXTAFTER(A2,"-")` |
| A part that you can only describe | `=REGEXEXTRACT(A2,"[0-9]{4}")` |
| Split into columns | `=TEXTSPLIT(A2,",")` |
| Join | `=A2&" "&B2` `=TEXTJOIN(", ",TRUE,A2:A9)` |
| Replace | `=SUBSTITUTE(A2,"Hyd","Hyderabad")` |
| Text to number | `=VALUE(A2)` |
| Number to text | `=TEXT(B2,"#,##0")` |

More: [[14]], [[15]] and [[19]].

## Dates and times

| Question | Formula |
| Today | `=TODAY()` |
| Year, month, day | `=YEAR(A2)` `=MONTH(A2)` `=DAY(A2)` |
| Name of the month or day | `=TEXT(A2,"mmmm")` `=TEXT(A2,"dddd")` |
| Three months later | `=EDATE(A2,3)` |
| Last day of the month | `=EOMONTH(A2,0)` |
| Working days between two dates | `=NETWORKDAYS(A2,B2,holidays)` |
| Date after 10 working days | `=WORKDAY(A2,10,holidays)` |
| Full years | `=DATEDIF(A2,TODAY(),"Y")` |
| Hours as a number | `=(B2-A2)*24` |
| Quarter | `=ROUNDUP(MONTH(A2)/3,0)` |

More: [[16]] and [[17]].

## Dynamic arrays

| Question | Formula |
| Each value once | `=UNIQUE(A2:A9)` |
| Sorted | `=SORT(A2:C9,3,-1)` `=SORTBY(A2:A9,C2:C9,-1)` |
| The first five | `=TAKE(SORT(A2:C9,3,-1),5)` |
| Two lists below each other | `=VSTACK(A2:B9,D2:E9)` |
| Numbers 1 to 12 | `=SEQUENCE(12)` |
| Give a part a name | `=LET(total,SUM(B2:B9),B2/total)` |
| Your own function | `=LAMBDA(price,price*1.18)(B2)` |
| Total for each city | `=GROUPBY(A1:A9,C1:C9,SUM,3)` |

They need Microsoft 365 or a recent version. More: [[20]], [[36]] and [[37]].

## Statistics

| Question | Formula |
| Middle value | `=MEDIAN(B2:B9)` |
| Spread | `=STDEV.S(B2:B9)` |
| A quarter lies below | `=QUARTILE.INC(B2:B9,1)` |
| Third largest | `=LARGE(B2:B9,3)` |
| Rank | `=RANK.EQ(B2,B$2:B$9)` |
| Do two columns move together? | `=CORREL(B2:B9,C2:C9)` |
| Could it be chance? | `=T.TEST(B2:B9,C2:C9,2,3)` |
| A simple forecast | `=FORECAST.LINEAR(13,C2:C9,B2:B9)` |

More: [[28]], [[29]] and [[32]].

## Money

| Question | Formula |
| Margin | `=(income-cost)/income` |
| Growth per year (CAGR) | `=(end/start)^(1/years)-1` |
| Monthly payment of a loan | `=PMT(rate/12,months,-loan)` |
| What savings become | `=FV(rate/12,months,-payment)` |
| Value of a project today | `=NPV(rate,B2:B6)+B1` |
| Break-even quantity | `=fixed/(price-cost)` |
| Project: time and cost | `=earned/planned` `=earned/actual`, below 1 is late or too expensive |

More: [[33]], [[34]] and [[35]].

## Errors

| Error | Meaning | First thing to check |
| `#N/A` | Not found | Spaces, or text instead of a number |
| `#VALUE!` | The wrong type | A text in a calculation |
| `#REF!` | The cell is gone | A deleted row or column. Undo |
| `#DIV/0!` | Division by 0 | An empty cell below the line |
| `#NAME?` | An unknown word | Spelling, or missing quotes |
| `#NUM!` | An impossible number | Inputs of the function |
| `#SPILL!` | No room | Something stands in the way of the result |
| `#CALC!` | An empty result | Give `FILTER` a third part |
| `#####` | No error | The column is too narrow |

More: [[22]].

## Which chart?

| You want to show | Chart |
| Compare things | Bar or column |
| Change over time | Line |
| Parts of a whole | Stacked column, or a pie with two or three parts |
| Two measures together | Scatter |
| How values are spread | Histogram or box plot |
| How a total comes about | Waterfall |

More: [[30]] and [[31]].

## Number formats

| Code | 1234.5 or a date becomes |
| `#,##0` | 1,235 |
| `0.00` | 1234.50 |
| `0.0%` | For 0.125: 12.5% |
| `₹#,##0` | ₹1,235 |
| `d mmm yyyy` | 15 Jun 2026 |
| `[h]:mm` | Hours above 24, such as 26:30 |

More: [[04]].

## Power Query and DAX

| You want to | Do or write |
| Get data | Data → Get Data |
| Update | Data → Refresh All |
| Rows below each other | Append |
| Columns from another table | Merge |
| Months from columns to rows | Unpivot Columns |
| Total | `Income := SUM(Sales[Amount])` |
| Multiply first, then add | `SUMX(Sales, Sales[Quantity] * Sales[Price])` |
| Change the filter | `CALCULATE([Income], Sales[City] = "Delhi")` |
| Share of everything | `DIVIDE([Income], CALCULATE([Income], ALL(Sales)))` |
| Since January | `TOTALYTD([Income], Dates[Date])` |
| Last year | `CALCULATE([Income], SAMEPERIODLASTYEAR(Dates[Date]))` |

More: [[40]] to [[46]].

## VBA and Office Scripts

| You want to | VBA | Office Scripts |
| Write into a cell | `Range("A1").Value = 5` | `sheet.getRange("A1").setValue(5);` |
| Read a cell | `x = Cells(2, 1).Value` | `let x = sheet.getCell(1, 0).getValue();` |
| Find the last row | `Cells(Rows.Count, 1).End(xlUp).Row` | `sheet.getUsedRange().getRowCount()` |
| Repeat | `For r = 2 To last … Next r` | `for (let r = 1; r < rows; r++) { … }` |
| Decide | `If x > 5 Then … End If` | `if (x > 5) { … }` |
| Show a message | `MsgBox "Done"` | `console.log("Done");` |

More: [[47]], [[48]] and [[49]].
