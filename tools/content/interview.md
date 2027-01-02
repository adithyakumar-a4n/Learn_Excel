## How to use this page

Read the question and try it **without** a hint. In an interview, the way matters as much as the result, so say aloud what you do. Then open “Explain it” and compare.

- Ask back when something is not clear: “What should happen with empty cells?”
- Begin with a simple solution. Improve it afterwards.
- Check your result with one row that you can calculate in your head.

## Find and match

~~~xl Task 1: Bring the price into the orders
tools: copy
start: C2
format: C2:C5 ₹ ; G2:G5 ₹
task: C2:C5 | =XLOOKUP(B2,$F$2:$F$5,$G$2:$G$5)
test: B2=Bear
test: G4=18
hint: The item is the key. It stands in both tables.
hint: `XLOOKUP`, or `VLOOKUP` with `FALSE`. Lock the ranges.
--- Orders
Order | Item | Price | | Code | Item | Price
1 | Shovel | | | P10 | Van | 20
2 | Van | | | P20 | Crayon | 35
3 | Bear | | | P30 | Shovel | 15
4 | Van | | | P40 | Bear | 60
~~~

? Explain it
= “I look for the item in the price list and take the price from the same row. I lock the list, because I copy the formula. I want an exact match, so the order of the list does not matter.”

~~~xl Task 2: The answer stands on the left
tools: copy
start: B2
task: B2:B4 | =INDEX($D$2:$D$6,MATCH(A2,$E$2:$E$6,0))
test: A2=B-110
test: D4=E77
hint: `VLOOKUP` only looks to the right. Which functions don't have this limit?
hint: `INDEX` with `MATCH`, or `XLOOKUP`.
--- Badges
Badge | Employee | | Employee | Badge
B-140 | | | E01 | B-110
B-120 | | | E02 | B-120
B-150 | | | E03 | B-130
 | | | E04 | B-140
 | | | E05 | B-150
~~~

? Explain it
= “`MATCH` gives the place of the badge, and `INDEX` takes the employee from that place. It works in both directions, and in every version. With Microsoft 365 I would write `XLOOKUP`.”

~~~xl Task 3: A price for city and item
tools: copy
start: C2
format: C2:C3 ₹ ; G2:G7 ₹
task: C2:C3 | =XLOOKUP(1,($E$2:$E$7=A2)*($F$2:$F$7=B2),$G$2:$G$7)
test: B2=Crayon
test: G5=31
hint: The city alone is not enough, and the item alone is not enough.
hint: Multiply two tests and look for 1. `SUMIFS` works too, because each pair appears once.
--- Prices
City | Item | Price | | City | Item | Price
Delhi | Van | | | Hyderabad | Van | 20
Pune | Crayon | | | Hyderabad | Crayon | 35
 | | | | Delhi | Van | 22
 | | | | Delhi | Crayon | 38
 | | | | Pune | Van | 21
 | | | | Pune | Crayon | 36
~~~

? Explain it
= “Each test gives TRUE or FALSE for every row. Their product is 1 only where both are true, and I look for this 1. Each pair appears once and the result is a number, so `SUMIFS` would also do.”

~~~xl Task 4: The latest price
tools: copy
start: F2
format: A2:A8 date ; C2:C8 ₹ ; F2:F3 ₹
task: F2:F3 | =XLOOKUP(E2,$B$2:$B$8,$C$2:$C$8,,0,-1)
test: B8=Crayon
test: C7=39
hint: The list is sorted by date, so the last row of an item is the newest one.
hint: `XLOOKUP` can search from the last row to the first: -1 as the sixth part.
--- Prices
Date | Item | Price | | Item | Price now
2026-01-01 | Van | 18 | | Van |
2026-01-01 | Crayon | 32 | | Crayon |
2026-02-15 | Van | 19 | |
2026-03-01 | Crayon | 35 | |
2026-04-10 | Van | 20 | |
2026-05-05 | Crayon | 36 | |
2026-06-01 | Van | 22 | |
~~~

? Explain it
= “A normal lookup stops at the first match, which is the oldest price. I search from the end. This is only right because the list is sorted by date, so I would check that first.”

~~~xl Task 5: Who has not paid?
tools: none
start: E2
task: E2 | =FILTER(A2:A8,ISNA(XMATCH(A2:A8,C2:C6)))
area: E2:E8
test: C3=4001
test: A8=4004
hint: Compare two lists. Keep the invoices that the second list does not have.
hint: `FILTER` with `ISNA(XMATCH(…))`, or with `COUNTIF(…)=0`.
--- Invoices
Invoices | | Paid | | Still open
4001 | | 4002 | |
4002 | | 4006 | |
4003 | | 4004 | |
4004 | | 4007 | |
4005 | | 4003 | |
4006 | | | |
4007 | | | |
~~~

? Explain it
= “For every invoice I ask if it exists in the list of payments. Where the answer is an error, it is missing, and `FILTER` keeps exactly these. In Power Query it would be a left anti join.”

~~~xl Task 6: Why is this price wrong?
tools: copy
start: B2
format: B2:B4 ₹ ; E2:E6 ₹
task: B2:B4 | =VLOOKUP(A2,$D$2:$E$6,2,FALSE)
test: A2=Disc
test: E6=16
hint: The formula has only three parts. What does `VLOOKUP` do when the fourth one is missing?
hint: Add `FALSE` for an exact match.
--- Orders
Item | Price | | Item | Price
Crayon | =VLOOKUP(A2,$D$2:$E$6,2) | | Van | 20
Shovel | =VLOOKUP(A3,$D$2:$E$6,2) | | Crayon | 35
Bear | =VLOOKUP(A4,$D$2:$E$6,2) | | Disc | 60
 | | | Bear | 65
 | | | Shovel | 15
~~~

There is a mistake in the existing formulas. Repair all three.

? Explain it
= “Without the fourth part, `VLOOKUP` looks for the nearest value and expects a sorted list. This list is not sorted. The dangerous part is that some wrong results look normal.”

## Count and add

~~~xl Task 7: Large orders in Delhi
tools: none
start: E2
format: C2:C9 ₹
task: E2 | =COUNTIFS(B2:B9,"Delhi",C2:C9,">1000")
test: C3=1001
test: B2=Delhi
miss: Exactly ₹1,000 is not more than ₹1,000.
hint: Two conditions, and you count rows.
hint: `COUNTIFS`, with `">1000"` as text.
--- Orders
Order | City | Amount | | Large in Delhi
1 | Pune | 1500 | |
2 | Delhi | 1000 | |
3 | Delhi | 1240 | |
4 | Mumbai | 2300 | |
5 | Delhi | 380 | |
6 | Delhi | 4100 | |
7 | Pune | 720 | |
8 | Delhi | 1010 | |
~~~

How many orders from Delhi are **above ₹1,000**?

? Explain it
= “Both conditions must be true in the same row, so I use `COUNTIFS`. I would ask if exactly 1,000 counts as large.”

~~~xl Task 8: The income of March
tools: none
start: D2
format: A2:A9 date ; B2:B9 ₹ ; D2 ₹
task: D2 | =SUMIFS(B2:B9,A2:A9,">="&DATE(2026,3,1),A2:A9,"<"&DATE(2026,4,1))
test: A2=2026-03-31
test: A5=2025-03-15
miss: One row belongs to March of another year.
hint: March has a beginning and an end. That gives two conditions for the same column.
hint: `SUMIFS` with `">="&DATE(2026,3,1)` and `"<"&DATE(2026,4,1)`.
--- Orders
Date | Amount | | March 2026
2026-02-28 | 400 | |
2026-03-01 | 650 | |
2026-03-14 | 1200 | |
2026-03-31 | 300 | |
2026-04-01 | 900 | |
2025-03-10 | 750 | |
2026-03-22 | 480 | |
2026-05-02 | 200 | |
~~~

? Explain it
= “I take everything from 1 March until before 1 April. That is safer than ‘until 31 March’, because a date with a time on the 31st would be lost. The year is part of the condition.”

~~~xl Task 9: How many different customers?
tools: none
start: C2
task: C2 | =COUNTA(UNIQUE(A2:A10))
test: A3=C99
test: A10=C07
hint: Some customers came more than once. Each one counts once.
hint: Make a list with `UNIQUE`, then count it.
--- Orders
Customer | | Customers
C07 | |
C12 | |
C07 | |
C31 | |
C12 | |
C40 | |
C07 | |
C31 | |
C55 | |
~~~

? Explain it
= “`UNIQUE` lists every customer once, and `COUNTA` counts the list. Empty cells would count as one customer, so I would filter them out first. In a PivotTable I would use a distinct count.”

~~~xl Task 10: The real average price
tools: none
start: E2
format: B2:B5 ₹ ; E2 ₹2
task: E2 | =SUMPRODUCT(B2:B5,C2:C5)/SUM(C2:C5)
test: C2=10
test: B5=100
miss: A price with 500 pieces must count more than a price with 20 pieces.
hint: What is the total income, and how many pieces are that?
hint: `SUMPRODUCT` multiplies row by row and adds. Divide by the sum of the pieces.
--- Sales
Item | Price | Pieces | | Average price for one piece
Van | 20 | 500 | |
Crayon | 35 | 180 | |
Bear | 60 | 40 | |
Swing | 80 | 20 | |
~~~

? Explain it
= “This is a weighted average. A simple `AVERAGE` treats all four prices the same, although we sold 500 vans and only 20 swings.”

~~~xl Task 11: The three best days together
tools: none
start: D2
format: B2:B9 ₹ ; D2 ₹
task: D2 | =SUM(LARGE(B2:B9,{1,2,3}))
test: B2=9999
test: B7=100
hint: Find the largest, the second largest and the third largest value.
hint: `LARGE` accepts a small list: `{1,2,3}`. Put `SUM` around it.
--- Days
Day | Income | | Best three
1 | 4200 | |
2 | 3900 | |
3 | 6450 | |
4 | 5100 | |
5 | 6800 | |
6 | 7900 | |
7 | 7350 | |
8 | 2800 | |
~~~

? Explain it
= “`LARGE` returns the three values at once, and `SUM` adds them. If the number should be flexible, I would sort the list and use `TAKE`.”

~~~xl Task 12: Totals for city and month
tools: copy
copyRight: yes
start: F2
bold: E2:E4
format: C2:C9 ₹ ; F2:G4 ₹
task: F2:G4 | =SUMIFS($C$2:$C$9,$A$2:$A$9,$E2,$B$2:$B$9,F$1)
test: C2=900
test: A9=Delhi
miss: The city always stands in column E, and the month always in row 1.
hint: Each cell has two conditions: the city on the left and the month above.
hint: `SUMIFS` with locked ranges, `$E2` and `F$1`.
--- Sales
City | Month | Income | | City | Jan | Feb
Delhi | Jan | 400 | | Delhi | |
Pune | Jan | 250 | | Pune | |
Delhi | Feb | 520 | | Mumbai | |
Mumbai | Jan | 610 | | | |
Delhi | Jan | 180 | | | |
Pune | Feb | 300 | | | |
Mumbai | Feb | 450 | | | |
Mumbai | Feb | 90 | | | |
~~~

? Explain it
= “One formula fills the whole table, because I lock only the column of the city and only the row of the month. A PivotTable is faster, but this one keeps its form and updates at once.”

## Rank and compare

~~~xl Task 13: The second highest salary
tools: none
start: D2
format: B2:B8 ₹ ; D2 ₹
task: D2 | =LARGE(UNIQUE(B2:B8),2)
test: B3=70000
test: B2=90000
miss: Two people share the highest salary. The next **different** salary is wanted.
hint: The highest salary appears twice. What must happen before you take the second one?
hint: `UNIQUE` first, then `LARGE` with 2.
--- Salaries
Employee | Salary | | Second highest
E01 | 52000 | |
E02 | 85000 | |
E03 | 61000 | |
E04 | 85000 | |
E05 | 74000 | |
E06 | 48000 | |
E07 | 74000 | |
~~~

? Explain it
= “`LARGE(…,2)` alone returns the highest salary again, because two people have it. So I remove repeated values first. I would mention this case before I answer.”

~~~xl Task 14: Who sold the most?
tools: none
start: D2
format: B2:B7 ₹
task: D2 | =XLOOKUP(MAX(B2:B7),B2:B7,A2:A7)
test: B2=99000
test: B6=88000
hint: First find the highest value, then the city beside it.
hint: Put `MAX` into `XLOOKUP`, or use `INDEX` with `MATCH`.
--- Shops
City | Income | | Best city
Hyderabad | 62000 | |
Delhi | 71000 | |
Mumbai | 68000 | |
Pune | 28000 | |
Chennai | 36000 | |
Jaipur | 30000 | |
~~~

? Explain it
= “`MAX` finds the value, and the lookup returns the name. With a tie I only get the first city. `FILTER` with `B2:B7=MAX(B2:B7)` would show all of them.”

~~~xl Task 15: The rank inside the department
tools: copy
start: D2
format: C2:C8 ₹
task: D2:D8 | =COUNTIFS($B$2:$B$8,B2,$C$2:$C$8,">"&C2)+1
test: C2=99000
test: B8=Sales
hint: Your rank is the number of colleagues in the same department who earn more, plus 1.
hint: `COUNTIFS` with the department and with `">"&C2`.
--- People
Employee | Department | Salary | Rank
E01 | Sales | 52000 |
E02 | Office | 61000 |
E03 | Sales | 58000 |
E04 | Marketing | 34000 |
E05 | Office | 49000 |
E06 | Sales | 41000 |
E07 | Marketing | 39000 |
~~~

? Explain it
= “`RANK` has no condition. So I count how many people of the same department have more, and add 1. Equal salaries get the same rank.”

~~~xl Task 16: Growth without an error
tools: copy
start: D2
format: B2:C5 ₹ ; D2:D5 %1
task: D2:D5 | =IF(B2=0,"New",(C2-B2)/B2)
test: B4=50000
test: B2=0
miss: Pune had no income last year. Write “New” there.
hint: You cannot divide by zero. Check this first.
hint: `IF(B2=0,"New",…)`, and then the change divided by the old value.
--- Shops
City | Last year | This year | Growth
Hyderabad | 50000 | 62000 |
Delhi | 45000 | 41000 |
Pune | 0 | 28000 |
Mumbai | 53000 | 53000 |
~~~

If there was no income last year, write **New**.

? Explain it
= “Growth is the change divided by the old value. For a new shop there is no growth rate, so I say that clearly. I don't hide it with `IFERROR`, because that would also hide other mistakes.”

~~~xl Task 17: Add it up, row by row
tools: copy
start: C2
format: B2:C7 ₹
task: C2:C7 | =SUM($B$2:B2)
test: B2=0
test: B6=9000
hint: Each row adds everything from the first month until now.
hint: Lock only the first cell of the range: `$B$2:B2`.
--- Months
Month | Income | Until now
Jan | 5000 |
Feb | 5400 |
Mar | 5150 |
Apr | 6000 |
May | 6300 |
Jun | 5900 |
~~~

? Explain it
= “The beginning is locked and the end moves, so the range grows. For a hundred thousand rows it gets slow. Then I add the new value to the cell above, or use `SCAN`.”

~~~xl Task 18: The share of the department
tools: copy
start: D2
format: C2:C7 ₹ ; D2:D7 %
task: D2:D7 | =C2/SUMIFS($C$2:$C$7,$B$2:$B$7,B2)
test: C3=9000
test: B7=Indoor
miss: Divide by the total of the same category, not by the total of everything.
hint: The total is different for indoor toys and for outdoor toys.
hint: `SUMIFS` adds the income of the same category.
--- Items
Item | Category | Income | Share of category
Van | Indoor | 6000 |
Crayon | Indoor | 3000 |
Kazoo | Indoor | 1000 |
Shovel | Outdoor | 2500 |
Swing | Outdoor | 1500 |
Disc | Outdoor | 1000 |
~~~

? Explain it
= “`SUMIFS` calculates the total of the item's own category. As a check, the shares of each category add up to 100%.”

## Text and dates

~~~xl Task 19: The company in the address
tools: copy
start: B2
task: B2:B5 | =TEXTBEFORE(TEXTAFTER(A2,"@"),".")
test: A2=info@north-mills.example
test: A5=a.b.c@paper.example
hint: The name stands between two signs.
hint: `TEXTAFTER` with `"@"`, then `TEXTBEFORE` with `"."`.
--- Suppliers
E-mail | Company
orders@paperfarm.example |
sales@toy-garden.example |
hello@cupsandmore.example |
first.contact@bookshop.example |
~~~

? Explain it
= “I take everything after the @, and from that everything before the dot. In this order, a dot in front of the @ does no harm. Without these functions I would use `MID` and `FIND`.”

~~~xl Task 20: The numbers don't add up
tools: none
start: D2
task: D2 | =SUM(VALUE(SUBSTITUTE(B2:B6," kg","")))
test: B2=100 kg
test: B6=3 kg
hint: `SUM` ignores text, and “12 kg” is text.
hint: Remove `" kg"` with `SUBSTITUTE`, turn the rest into numbers with `VALUE`, then add.
--- Stock
Item | Weight | | Total in kg
Flour | 12 kg | |
Slate | 8 kg | |
Rope | 25 kg | |
Van | 4 kg | |
Salt | 2 kg | |
~~~

? Explain it
= “The unit makes a text of every number. I remove it and convert the rest. For the future, the unit belongs in the heading or in the number format.”

~~~xl Task 21: Full years in the company
tools: copy
start: C2
format: B2:B5 date ; F1 date
task: C2:C5 | =DATEDIF(B2,$F$1,"y")
test: F1=2026-07-14
test: B4=2020-02-29
miss: A year counts only when the day has passed.
hint: 2026 minus 2019 is not enough. Has the day already passed this year?
hint: `DATEDIF` with `"y"` counts complete years.
--- People
Employee | Joined | Years | | Today | 2026-12-29
E01 | 2019-07-18 | | | |
E02 | 2024-12-30 | | | |
E03 | 2021-01-04 | | | |
E04 | 2025-12-29 | | | |
~~~

? Explain it
= “`DATEDIF` counts only complete years, so it is right before and after the anniversary. In a live file I would use `TODAY()`. For a report I prefer a fixed date in a cell.”

~~~xl Task 22: The last working day
tools: copy
start: B2
format: A2:A5 mmm yyyy ; B2:B5 ddd d mmm yyyy
task: B2:B5 | =WORKDAY(EOMONTH(A2,0)+1,-1)
test: A2=2026-08-01
test: A4=2027-02-01
hint: Go to the first day of the next month, then one working day back.
hint: `EOMONTH(A2,0)+1` is the first day of the next month. `WORKDAY` with -1 goes back.
--- Salaries
Month | Paid on
2026-01-01 |
2026-02-01 |
2026-05-01 |
2026-10-01 |
~~~

Salaries are paid on the last **working day** of the month, from Monday to Friday.

? Explain it
= “I start after the end of the month and go one working day back. So a month that ends on a Friday stays right. A third part of `WORKDAY` takes a list of holidays.”

~~~xl Task 23: Which quarter?
tools: copy
start: B2
format: A2:A6 date
task: B2:B6 | ="Q"&ROUNDUP(MONTH(A2)/3,0)
test: A2=2026-07-01
test: A6=2026-06-30
hint: Three months make one quarter.
hint: Divide the month by 3 and round up. Join it with `"Q"`.
--- Orders
Date | Quarter
2026-01-05 |
2026-03-31 |
2026-04-01 |
2026-09-17 |
2026-12-25 |
~~~

The result should look like this: **Q1**.

? Explain it
= “Month 1, 2 and 3 divided by 3, rounded up, give 1. If the business year begins in April, I move the date back by three months first with `EDATE`.”

~~~xl Task 24: Find the number in the text
tools: copy
start: B2
task: B2:B5 | =VALUE(REGEXEXTRACT(A2,"[0-9]+"))
test: A2=please check 88 soon
test: A5=77
miss: The result should be a number, not a text that looks like one.
hint: The number stands at a different place each time. Describe it: one or more digits.
hint: `REGEXEXTRACT` with `"[0-9]+"`, then `VALUE`.
--- Messages
Message | Invoice
Invoice 4017 was paid |
4022 is open |
Where is no. 4035? |
Paid today: 4041 |
~~~

? Explain it
= “The place and the length change, so `LEFT` and `MID` don't help. The pattern `[0-9]+` means: one or more digits. It needs a recent Microsoft 365. In other versions I would use Flash Fill or Power Query.”

## Lists and judgement

~~~xl Task 25: Open orders, largest first
tools: none
start: E2
format: C2:C8 ₹ ; G2:G8 ₹
task: E2 | =SORT(FILTER(A2:C8,B2:B8="Open"),3,-1)
area: E2:G8
test: C5=9000
test: B4=Open
hint: Two jobs: keep some rows, then put them in order.
hint: `FILTER` first, and `SORT` around it, with 3 for the column and -1 for the largest first.
--- Orders
Order | Status | Amount | | Order | Status | Amount
1001 | Open | 1080 | | | |
1002 | Paid | 245 | | | |
1003 | Paid | 285 | | | |
1004 | Open | 80 | | | |
1005 | Paid | 1200 | | | |
1006 | Open | 1640 | | | |
1007 | Open | 95 | | | |
~~~

? Explain it
= “`FILTER` keeps the open rows, and `SORT` orders the result by the third column. The list updates by itself. If nothing is open, I would add a text as the third part of `FILTER`.”

~~~xl Task 26: Mark what is there twice
tools: copy
start: B2
task: B2:B8 | =IF(COUNTIF($A$2:$A$8,A2)>1,"Twice","")
test: A3=4001
test: A8=9
hint: How often does this number appear in the whole list?
hint: `COUNTIF` with a locked range. More than 1 means that it is not alone.
--- Invoices
Invoice | Check
4001 |
4002 |
4003 |
4002 |
4005 |
4003 |
4007 |
~~~

Write **Twice** beside **every** number that appears more than once.

? Explain it
= “I count each number in the whole list. Before I delete anything, I look at the other columns: the same invoice number with another amount is a mistake, not a duplicate.”

~~~xl Task 27: Which numbers are missing?
tools: none
start: C2
task: C2 | =FILTER(SEQUENCE(10,1,101),COUNTIF(A2:A8,SEQUENCE(10,1,101))=0)
area: C2:C11
test: A4=104
test: A2=102
hint: Make the complete list from 101 to 110. Then keep what column A does not have.
hint: `SEQUENCE(10,1,101)` makes the list. `COUNTIF(…)=0` finds the missing ones.
--- Receipts
Receipt | | Missing
101 | |
102 | |
103 | |
105 | |
106 | |
109 | |
110 | |
 | |
 | |
 | |
~~~

The receipts should go from **101 to 110** without a gap.

? Explain it
= “I create what should be there and compare it with what is there. The same idea finds missing days or missing invoices.”

~~~xl Task 28: The average is too low
tools: none
start: D2
format: B2:B8 ₹ ; D2 ₹
task: D2 | =AVERAGEIF(B2:B8,">0")
test: B4=5000
test: B2=0
hint: On two days the shop was closed. Should they count?
hint: `AVERAGEIF` with `">0"`.
--- Days
Day | Income | | Average of an open day
Mon | 4200 | |
Tue | 3900 | |
Wed | 0 | |
Thu | 5100 | |
Fri | 6800 | |
Sat | 7900 | |
Sun | 0 | |
~~~

On days with **0** the shop was closed. Leave them out.

? Explain it
= “Zero means closed here, so these days don't belong in the average. But a zero can also be a real result. I would ask what it means before I leave it out.”

~~~xl Task 29: A text for the manager
tools: none
start: D2
format: B2:B3 ₹
task: D2 | ="Income "&IF(B3>=B2,"rose","fell")&" by "&TEXT(ABS(B3-B2)/B2,"0.0%")
test: B3=62000
test: B2=80000 ; B3=40000
miss: The sentence must also be right when the income rises.
hint: One word depends on the direction, and the number never has a minus sign.
hint: Join the parts with `&`. Use `IF` for the word, `ABS` for the change and `TEXT` with `"0.0%"`.
--- Report
Month | Income | | Sentence
May | 50000 | |
June | 47500 | |
~~~

Write a sentence like this, with one decimal: **Income fell by 5.0%**. It should update by itself.

? Explain it
= “Numbers in a text lose their format, so I use `TEXT`. The word follows the sign. Then the title of a chart can never say the opposite of the data.”

~~~pivot Task 30: Show me the year
data: years
setup: {rows:["Item"],values:[{field:"Quantity",how:"Sum"}]}
free: 1
task: {setup:{rows:["Category"],cols:["Quarter"],values:[{field:"Amount",how:"Sum"}]},done:"Say what you see before somebody asks: which category leads, and in which quarter does it change?"}
~~~

“Show me the **income** of each **category** in each **quarter**.” Build it without a formula.

? Explain it
= “First I ask who needs it and for which decision. Then I build the table and name one result, for example the strongest quarter. Before that I check that the source has no empty rows and that the dates are real dates.”

## Questions without a sheet

? How do you check a workbook that you got from somebody else?
= I look at the sheets and the hidden ones, follow the formulas of the important results with **Trace Precedents**, look for typed numbers inside formulas and for errors, and calculate one result again by hand. See [[22]] and [[50]].
? When do you use a PivotTable, and when formulas?
= A PivotTable for exploring and for quick summaries. Formulas when the layout is fixed or the result feeds another calculation.
? When is Excel the wrong tool?
= With more rows than a sheet can hold, when many people write at the same time, or when a mistake would be expensive and nobody could trace it. Then a database or a BI tool is better.
? What do you do first with a new dataset?
= I ask where it comes from and what one row means. Then I check types, empty cells, duplicates and extreme values, before I calculate anything. See [[24]].
