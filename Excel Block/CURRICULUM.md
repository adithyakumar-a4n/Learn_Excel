# Curriculum

The course has 51 lessons (00 to 50), ten projects in `51-Projects`, a checkpoint after each part in `52-Checkpoints`, and 30 questions in `53-Interview-Practice`. All of them are written.

"From" shows which modules of the original master curriculum (M00 to M25) a lesson covers.

Lessons teach Microsoft 365 first and give an alternative for older versions where one exists. Marks:

- **365**: the main functions need Microsoft 365 or a recent version of Excel
- **Windows**: needs Excel for Windows for the full lesson
- **Work**: usually needs a work or school Microsoft 365 account

## Part 1: Foundations (Beginner)

| | Lesson | What it covers | From |
|---|---|---|---|
| 00 | Getting Started | What Excel is and who uses it, Excel or Google Sheets or LibreOffice, versions, the window, first workbook, saving, file formats | M00 |
| 01 | Entering and Editing Data | Text, numbers, dates, selecting, undo, Fill Handle, AutoFill, Flash Fill, Paste Special, Find and Replace, Go To Special | M01 |
| 02 | Rows, Columns and Sheets | Insert, delete, resize, hide, Freeze Panes, several sheets, sheet groups, why merged cells cause trouble, main shortcuts | M00, M01 |
| 03 | Formatting | Fonts, alignment, wrapping, borders, fills, styles, themes, Format Painter | M02 |
| 04 | Number Formats | Currency, percentage, fraction, date, time, custom formats, the value or what you see | M02 |
| 05 | Formulas | Syntax, operators, order of calculation, comparison, joining text, first error messages | M03 |
| 06 | Cell References | Relative, absolute, mixed, other sheets, other workbooks, named ranges, copying formulas | M03 |
| 07 | Essential Functions | `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `COUNTA`, `COUNTBLANK`, `PRODUCT`, `ROUND`, `ROUNDUP`, `ROUNDDOWN`, `INT`, `TRUNC`, `ABS`, `MOD`, `POWER`, `SQRT` | M04 |
| 08 | Sorting, Filtering and Tables | Sort by levels, colour and custom lists, filters, Excel Tables, structured references, Total Row, `SUBTOTAL`, `AGGREGATE` | M04, M11 |
| 09 | First Charts | Column, bar, line and pie charts, parts of a chart, titles and labels, sparklines | M15 |
| 10 | Clean Workbooks and Printing | Inputs, calculations and outputs kept apart, names, notes, page layout, headers, print areas | M02, M25 |

## Part 2: Working with Data (Intermediate)

| | Lesson | What it covers | From |
|---|---|---|---|
| 11 | Making Decisions | `TRUE`, `FALSE`, `IF`, `AND`, `OR`, `NOT`, `XOR`, nested `IF`, `IFS`, `SWITCH`, business rules | M05 |
| 12 | Conditional Totals | `SUMIF`, `SUMIFS`, `COUNTIF`, `COUNTIFS`, `AVERAGEIF`, `AVERAGEIFS`, `MAXIFS`, `MINIFS`, `SUMPRODUCT`, wildcards, date conditions | M06 |
| 13 | Conditional Formatting | Rules, data bars, colour scales, icons, rules with formulas | M02, M21 |
| 14 | Text Functions | `LEFT`, `RIGHT`, `MID`, `LEN`, `FIND`, `SEARCH`, `UPPER`, `LOWER`, `PROPER`, `CONCAT`, `CONCATENATE`, `TEXTJOIN`, `TEXT`, `EXACT` | M07 |
| 15 | Cleaning Text | `TRIM`, `CLEAN`, `SUBSTITUTE`, `REPLACE`, `VALUE`, `NUMBERVALUE`, `TEXTBEFORE`, `TEXTAFTER`, Text to Columns | M07, M13 |
| 16 | Dates | Serial numbers, `DATE`, `DAY`, `MONTH`, `YEAR`, `TODAY`, `DAYS`, `DAYS360`, `DATEDIF`, `EDATE`, `EOMONTH`, `WEEKDAY`, `WEEKNUM`, `ISOWEEKNUM`, fiscal years and quarters | M08 |
| 17 | Time and Working Days | `NOW`, `TIME`, `HOUR`, `MINUTE`, `SECOND`, durations past 24 hours, `WORKDAY`, `WORKDAY.INTL`, `NETWORKDAYS`, `NETWORKDAYS.INTL` | M08 |
| 18 | Lookups | `XLOOKUP`, `VLOOKUP`, `HLOOKUP`, `LOOKUP`, exact and approximate match, wildcards, missing results | M09 |
| 19 | Flexible Lookups | `INDEX`, `MATCH`, `XMATCH`, two-way and several conditions, `CHOOSE`, `INDIRECT`, `OFFSET`, `ADDRESS`, `ROW`, `COLUMN`, `ROWS`, `COLUMNS`, patterns with `REGEXEXTRACT`, `REGEXTEST` and `REGEXREPLACE` | M09 |
| 20 | Dynamic Arrays (365) | Spill ranges, `#SPILL!`, `@`, `FILTER`, `SORT`, `SORTBY`, `UNIQUE`, `SEQUENCE`, `TEXTSPLIT`, Advanced Filter for older versions | M07, M11, M17 |
| 21 | Data Validation | Rules for numbers, dates and text, dropdowns, dependent dropdowns, messages, formula rules | M12 |
| 22 | Errors and Checking Formulas | Every error value, `IFERROR`, `IFNA`, `ISBLANK`, `ISNUMBER`, `ISERROR`, Trace Precedents and Dependents, Evaluate Formula, Watch Window | M03, M05, M25 |

## Part 3: Analysis (Intermediate to Advanced)

| | Lesson | What it covers | From |
|---|---|---|---|
| 23 | Asking Good Questions | What data analysis is, business questions, dimensions and measures, types of variable, planning an analysis | M14, M24 |
| 24 | Cleaning a Dataset | Profiling, blanks, duplicates, mixed dates, categories and place names, quality checklist, recording each change | M12, M13 |
| 25 | PivotTables | Rows, columns, values, filters, grouping, sorting, Top 10, value settings, refresh, cache | M16 |
| 26 | PivotTable Calculations | Show Values As, running totals, share of total, difference, calculated fields and items, `GETPIVOTDATA`, `GROUPBY`, `PIVOTBY` | M16 |
| 27 | PivotCharts, Slicers and Timelines | Interactive reports, one slicer for several PivotTables, common problems, speed | M16 |
| 28 | Describing Data | `MEDIAN`, `MODE.SNGL`, `MODE.MULT`, `STDEV.S`, `STDEV.P`, `VAR.S`, `VAR.P`, `QUARTILE.INC`, `QUARTILE.EXC`, `PERCENTILE.INC`, `PERCENTILE.EXC`, `RANK.EQ`, `RANK.AVG`, `LARGE`, `SMALL` | M10 |
| 29 | Distributions and Relationships | `FREQUENCY`, histograms, box plots, outliers, `SKEW`, `KURT`, `CORREL`, `COVARIANCE.S`, `COVARIANCE.P`, sampling, `T.TEST`, A/B tests, Analysis ToolPak | M10, M14, M24 |
| 30 | Choosing the Right Chart | Scatter, bubble, area, doughnut, Pareto, waterfall, funnel, treemap, sunburst, combo charts, second axis | M15 |
| 31 | Charts That Tell a Story | Titles that state the point, dynamic titles, colour, accessibility, misleading charts, writing an insight | M14, M15 |
| 32 | Trends and Forecasting | Growth, percentage change, running totals, moving averages, cohorts, `TREND`, `FORECAST.LINEAR`, `FORECAST.ETS`, Forecast Sheet | M14, M18 |
| 33 | Business Metrics | Revenue, cost, margins, budget against actual, contribution, break-even, CAGR, stock turnover, receivables, payables, cash flow, earned value for projects, KPIs | M18, M23 |
| 34 | What-If Analysis | Goal Seek, Scenario Manager, Data Tables, Solver | M18 |

## Part 4: Professional Excel (Advanced)

| | Lesson | What it covers | From |
|---|---|---|---|
| 35 | Financial Functions | `PMT`, `IPMT`, `PPMT`, `PV`, `FV`, `RATE`, `NPER`, `NPV`, `IRR`, `XNPV`, `XIRR`, a loan schedule, a small financial model | M18, M23 |
| 36 | LET and LAMBDA (365) | `LET`, `LAMBDA`, `ISOMITTED`, your own functions, readable formulas, volatile functions, speed | M17 |
| 37 | Advanced Arrays (365) | `MAP`, `REDUCE`, `SCAN`, `MAKEARRAY`, `BYROW`, `BYCOL`, `TAKE`, `DROP`, `EXPAND`, `VSTACK`, `HSTACK`, `WRAPROWS`, `WRAPCOLS`, `TOROW`, `TOCOL`, `CHOOSECOLS`, `CHOOSEROWS` | M09, M17 |
| 38 | Planning a Dashboard | Audience, requirements, choosing KPIs, wireframe, layout | M21 |
| 39 | Building a Dashboard | KPI cards, variance and traffic-light signs, dropdowns, slicers, drill-down, navigation, print version, testing | M21 |
| 40 | Power Query: Get Data | ETL, the editor, Applied Steps, Excel, CSV, folder, PDF, web and database sources, loading, refresh | M19 A, B, F |
| 41 | Power Query: Transform | Types, columns, filters, null values, split, merge columns, conditional columns, Group By, pivot, unpivot, fill | M19 C |
| 42 | Power Query: Combine | Append, merge, join types, fuzzy matching, a folder of files, references, reconciling two sources, query folding | M19 D, M24 |
| 43 | The M Language | `let`, values, lists, records, tables, parameters, custom functions, errors | M19 D, E |
| 44 | Data Models (Windows) | Keys, relationships, fact and dimension tables, star and snowflake schemas, grain, Power Pivot, date table, hierarchies | M20 A, B |
| 45 | DAX Basics (Windows) | Measures or calculated columns, `SUM`, `COUNTROWS`, `DISTINCTCOUNT`, `DIVIDE`, `RELATED`, `RELATEDTABLE`, `SUMX`, `AVERAGEX`, `COUNTX`, KPIs | M20 B, C |
| 46 | DAX Context and Time (Windows) | Row and filter context, `CALCULATE`, `FILTER`, `ALL`, `ALLEXCEPT`, `VALUES`, `SELECTEDVALUE`, context transition, year to date, running totals | M20 C |
| 47 | Recording Macros | Recording, reading and shortening the code, relative references, buttons, security, the personal macro workbook | M22 B |
| 48 | Writing VBA | The editor, variables, conditions, loops, arrays, ranges, functions, events, UserForms, errors, debugging | M22 B, C |
| 49 | Office Scripts and Power Automate (Work) | Recording and editing scripts, the TypeScript you need, scheduled flows, email reports, limits, scripts or VBA | M22 D |
| 50 | Professional Workbooks | Protection, privacy, templates, linked workbooks, consolidation, auditing, testing, versions, working together, speed, handover, Excel with SQL, Python and Power BI, Copilot, when to leave Excel | M22 A, M24 E, M25 |

## 51-Projects

Each project has a starter workbook, a solution workbook and check values.

| | Project | Level | After lesson |
|---|---|---|---|
| 01 | Student Performance | Beginner | 10 |
| 02 | Personal Finance Manager | Beginner to Intermediate | 17 |
| 03 | Inventory Management | Intermediate | 22 |
| 04 | Retail Sales Analysis | Intermediate | 27 |
| 05 | HR Analytics | Intermediate | 31 |
| 06 | Marketing Campaigns | Intermediate | 33 |
| 07 | Automated Data Pipeline | Advanced | 43 |
| 08 | Sales Intelligence | Advanced | 46 |
| 09 | Automated Financial Report | Advanced | 49 |
| 10 | Complete Business Analysis | Advanced | 50 |

The industries of M23 become the subjects of projects and practice files. Healthcare, education, operations and project management become extra examples. Earned value is in lesson 33.

## 52-Checkpoints

Each part ends with 8 to 10 mixed tasks that do not say which function to use. A list at the end shows which lesson helps.

## 53-Interview-Practice

30 common questions for analysts, each with a checked sheet and a short answer to say aloud.

## Learning paths

A path highlights lessons on the home page. Nobody has to follow one. All paths begin with lessons 00 to 10.

| Path | Lessons after 10 | Projects |
|---|---|---|
| New data analyst | 11 to 34, 38 to 42 | 04, 05, 10 |
| Working data analyst | 20, 25 to 32, 36 to 46 | 07, 08 |
| Data engineer | 15, 20 to 22, 24, 40 to 44, 50 | 07 |
| Business analyst | 11 to 13, 18, 23 to 27, 30 to 34, 38, 39 | 04, 06 |
| Finance analyst | 11, 12, 16 to 19, 25, 32 to 35, 47 to 49 | 02, 09 |
| Data scientist | 20, 23, 24, 28 to 32, 40, 41, 50 | 05 |
| Operations analyst | 11, 12, 16 to 18, 21, 24, 25, 32, 33, 38, 39, 47 to 49 | 03 |
| Excel power user | 11 to 22, 25 to 27, 36 to 50 | 08, 09 |

## In every lesson

What you will learn, notes with small examples, common mistakes, practice, quiz, recap and an "In depth" section. Formula lessons also have a grid on the page. Every lesson with practice has a starter and a solution workbook.

The course also has a cheat sheet, a glossary and a revision page.
