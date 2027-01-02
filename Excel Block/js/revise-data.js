// Made by tools/build.cjs from the lessons.
globalThis.TOPICS = [
 {
  "lesson": 0,
  "title": "Getting Started",
  "part": "Foundations",
  "href": "00-Getting-Started/index.html",
  "sections": [
   [
    "What Excel does",
    "what-excel-does"
   ],
   [
    "The Excel window",
    "the-excel-window"
   ],
   [
    "Cells, sheets and workbooks",
    "cells-sheets-and-workbooks"
   ],
   [
    "Your first workbook",
    "your-first-workbook"
   ],
   [
    "File formats",
    "file-formats"
   ],
   [
    "Which Excel do I have?",
    "which-excel-do-i-have"
   ],
   [
    "Excel, Google Sheets or LibreOffice",
    "excel-google-sheets-or-libreoffice"
   ],
   [
    "How large can a sheet be?",
    "how-large-can-a-sheet-be"
   ],
   [
    "Your own small toolbar",
    "your-own-small-toolbar"
   ]
  ],
  "recap": "<p>A workbook is a file with worksheets, and a worksheet is a grid of cells. Each cell has an address, such as <code>B2</code>. You type in the active cell and read its real content in the formula bar. Save normal work as <code>.xlsx</code> with <kbd>Ctrl</kbd> + <kbd>S</kbd>.</p>",
  "words": "XFD",
  "quiz": [
   [
    "What is the difference between a workbook and a worksheet?",
    "A workbook is the file. A worksheet is one page of cells inside it."
   ],
   [
    "Where do you see what a cell really contains?",
    "In the formula bar. The cell itself shows only the result."
   ],
   [
    "What do you lose when you save as CSV?",
    "Colours, formulas, charts and all sheets except the active one."
   ],
   [
    "How do you jump to cell <code>F200</code> without scrolling?",
    "Type <code>F200</code> in the Name Box and press <kbd>Enter</kbd>."
   ]
  ]
 },
 {
  "lesson": 1,
  "title": "Entering and Editing Data",
  "part": "Foundations",
  "href": "01-Entering-and-Editing-Data/index.html",
  "sections": [
   [
    "Text, numbers and dates",
    "text-numbers-and-dates"
   ],
   [
    "Move and select",
    "move-and-select"
   ],
   [
    "Edit, clear and undo",
    "edit-clear-and-undo"
   ],
   [
    "Copy and move",
    "copy-and-move"
   ],
   [
    "Fill a series",
    "fill-a-series"
   ],
   [
    "Find and replace",
    "find-and-replace"
   ],
   [
    "Go To Special",
    "go-to-special"
   ],
   [
    "Fill the empty cells of a report",
    "fill-the-empty-cells-of-a-report"
   ],
   [
    "Enter the same value in many cells",
    "enter-the-same-value-in-many-cells"
   ],
   [
    "Lists of your own",
    "lists-of-your-own"
   ],
   [
    "Numbers with more than 15 digits",
    "numbers-with-more-than-15-digits"
   ]
  ],
  "recap": "<p>Numbers stand on the right and text on the left. Type values without units. Use <kbd>F2</kbd> to edit, <kbd>Ctrl</kbd> + <kbd>Z</kbd> to undo, the Fill Handle for series and <kbd>Ctrl</kbd> + <kbd>E</kbd> to learn from an example. <kbd>Ctrl</kbd> + <kbd>H</kbd> replaces a text in the selected cells.</p>",
  "words": "",
  "quiz": [
   [
    "How do you see at once that a number is stored as text?",
    "It stands on the left side of the cell."
   ],
   [
    "What stays in a cell after you press <kbd>Delete</kbd>?",
    "Its format, for example a colour or a date format. Use <strong>Home → Clear → Clear All</strong> to remove everything."
   ],
   [
    "You drag <code>5</code> down and get only fives. How do you get 5, 6, 7?",
    "Hold <kbd>Ctrl</kbd> while you drag, or begin with two cells: 5 and 6."
   ],
   [
    "Flash Fill gave the right result. Then the address changed. Does the city change too?",
    "No. Flash Fill writes fixed text. Only a formula follows changes."
   ]
  ]
 },
 {
  "lesson": 2,
  "title": "Rows, Columns and Sheets",
  "part": "Foundations",
  "href": "02-Rows-Columns-and-Sheets/index.html",
  "sections": [
   [
    "Insert and delete",
    "insert-and-delete"
   ],
   [
    "Width and height",
    "width-and-height"
   ],
   [
    "Hide and show",
    "hide-and-show"
   ],
   [
    "Keep the headings in view",
    "keep-the-headings-in-view"
   ],
   [
    "Several sheets",
    "several-sheets"
   ],
   [
    "Work on several sheets at once",
    "work-on-several-sheets-at-once"
   ],
   [
    "Group rows with a button",
    "group-rows-with-a-button"
   ],
   [
    "Two views of one workbook",
    "two-views-of-one-workbook"
   ],
   [
    "The order of sheets matters",
    "the-order-of-sheets-matters"
   ],
   [
    "Very hidden sheets",
    "very-hidden-sheets"
   ]
  ],
  "recap": "<p>Insert and delete rows with a right-click, and formulas follow. Freeze Panes holds everything above and to the left of the selected cell. Use one sheet for one subject, and group sheets to change them together. Keep lists free of merged cells and empty rows.</p>",
  "words": "",
  "quiz": [
   [
    "A cell shows <code>####</code>. What happened to the number?",
    "Nothing. The column is too narrow. Double-click the border beside its letter."
   ],
   [
    "You select <code>B2</code> and choose Freeze Panes. What stays in view?",
    "Row 1 and column A: everything above and to the left of the cell."
   ],
   [
    "Why should you avoid merged cells in a list?",
    "Sorting, filtering and selecting columns stop working well."
   ],
   [
    "What does <code>=SUM(Jan:Mar!B2)</code> add?",
    "The cell <code>B2</code> of all sheets from Jan to Mar, in the order of their tabs."
   ]
  ]
 },
 {
  "lesson": 3,
  "title": "Formatting",
  "part": "Foundations",
  "href": "03-Formatting/index.html",
  "sections": [
   [
    "Why format?",
    "why-format"
   ],
   [
    "The most important tools",
    "the-most-important-tools"
   ],
   [
    "Copy a look",
    "copy-a-look"
   ],
   [
    "Styles",
    "styles"
   ],
   [
    "Remove formatting",
    "remove-formatting"
   ],
   [
    "Turn text around",
    "turn-text-around"
   ],
   [
    "Gridlines",
    "gridlines"
   ],
   [
    "Contrast",
    "contrast"
   ]
  ],
  "recap": "<p>Format to guide the reader: clear headings, numbers on the right, a line above the total and one colour for one meaning. <kbd>Ctrl</kbd> + <kbd>1</kbd> opens all options. Format Painter copies a look. Styles and themes change many cells at once.</p>",
  "words": "",
  "quiz": [
   [
    "How do you apply the same look to ten places quickly?",
    "Double-click Format Painter and click each place. Or use a cell style."
   ],
   [
    "What is the advantage of a style over single formats?",
    "You change the style once, and all of its cells follow."
   ],
   [
    "Why should a red cell also contain a word or a sign?",
    "Not everybody sees the colour, and it disappears on a black-and-white print."
   ],
   [
    "How do you begin a new line inside a cell?",
    "With <kbd>Alt</kbd> + <kbd>Enter</kbd>."
   ]
  ]
 },
 {
  "lesson": 4,
  "title": "Number Formats",
  "part": "Foundations",
  "href": "04-Number-Formats/index.html",
  "sections": [
   [
    "The value and what you see",
    "the-value-and-what-you-see"
   ],
   [
    "Rounded only for your eyes",
    "rounded-only-for-your-eyes"
   ],
   [
    "Percentages",
    "percentages"
   ],
   [
    "Write your own format",
    "write-your-own-format"
   ],
   [
    "Four parts of a code",
    "four-parts-of-a-code"
   ],
   [
    "Lakh and crore",
    "lakh-and-crore"
   ],
   [
    "Codes for dates and times",
    "codes-for-dates-and-times"
   ],
   [
    "Thousands and millions",
    "thousands-and-millions"
   ],
   [
    "Precision as displayed",
    "precision-as-displayed"
   ]
  ],
  "recap": "<p>A number format changes the look, never the value. The formula bar shows the value. Percentages are parts of 1. With a custom code such as <code>#,##0&quot; sets&quot;</code>, a number can have a unit and still be a number.</p>",
  "words": "ROUND",
  "quiz": [
   [
    "A cell shows 21, and it is the sum of two cells that show 10 and 10. Why?",
    "The format hides decimals. The sum uses the real values."
   ],
   [
    "What is the difference between <code>0</code> and <code>#</code> in a format code?",
    "<code>0</code> shows a zero where there is no digit. <code>#</code> shows nothing."
   ],
   [
    "How can a cell show <code>7.5 kg</code> and still work in a formula?",
    "Type <code>7.5</code> and use the format <code>0.0&quot; kg&quot;</code>."
   ],
   [
    "What is 45% as a normal number?",
    "0.45."
   ]
  ]
 },
 {
  "lesson": 5,
  "title": "Formulas",
  "part": "Foundations",
  "href": "05-Formulas/index.html",
  "sections": [
   [
    "Begin with an equals sign",
    "begin-with-an-equals-sign"
   ],
   [
    "The order of calculation",
    "the-order-of-calculation"
   ],
   [
    "Compare values",
    "compare-values"
   ],
   [
    "Join texts",
    "join-texts"
   ],
   [
    "The first errors",
    "the-first-errors"
   ],
   [
    "A minus sign before a power",
    "a-minus-sign-before-a-power"
   ],
   [
    "Signs that build a range",
    "signs-that-build-a-range"
   ],
   [
    "Tiny differences",
    "tiny-differences"
   ],
   [
    "Dates in calculations",
    "dates-in-calculations"
   ],
   [
    "Percent of increase",
    "percent-of-increase"
   ],
   [
    "Show all formulas",
    "show-all-formulas"
   ]
  ],
  "recap": "<p>A formula begins with <code>=</code> and points to cells. Excel calculates brackets first, then <code>%</code>, then powers, then <code>*</code> and <code>/</code>, then <code>+</code> and <code>-</code>. A minus sign that makes a number negative comes even before the powers. Comparisons give <code>TRUE</code> or <code>FALSE</code>, and <code>&amp;</code> joins texts. An error name tells you what to look for.</p>",
  "words": "TRUE FALSE",
  "quiz": [
   [
    "What does every formula begin with?",
    "With an equals sign."
   ],
   [
    "What is <code>=2+3*4</code>?",
    "14. Excel multiplies before it adds."
   ],
   [
    "What are the possible results of <code>=B2&gt;100</code>?",
    "<code>TRUE</code> or <code>FALSE</code>."
   ],
   [
    "A formula shows <code>#DIV/0!</code>. What do you check first?",
    "The cell below the division line. It is 0 or empty."
   ]
  ]
 },
 {
  "lesson": 6,
  "title": "Cell References",
  "part": "Foundations",
  "href": "06-Cell-References/index.html",
  "sections": [
   [
    "Point to a cell",
    "point-to-a-cell"
   ],
   [
    "Copy a formula",
    "copy-a-formula"
   ],
   [
    "Lock a reference",
    "lock-a-reference"
   ],
   [
    "Lock only one part",
    "lock-only-one-part"
   ],
   [
    "Cells on another sheet",
    "cells-on-another-sheet"
   ],
   [
    "Give a cell a name",
    "give-a-cell-a-name"
   ],
   [
    "Copying is not moving",
    "copying-is-not-moving"
   ],
   [
    "Inserting rows and columns",
    "inserting-rows-and-columns"
   ],
   [
    "Distance, not address",
    "distance-not-address"
   ],
   [
    "Whole columns",
    "whole-columns"
   ],
   [
    "More about names",
    "more-about-names"
   ],
   [
    "Links to other workbooks",
    "links-to-other-workbooks"
   ]
  ],
  "recap": "<p>A formula should point to cells, not repeat their values. When you copy it, references move with it. <code>$</code> locks the column, the row or both, and <kbd>F4</kbd> adds it for you. Write one formula, copy it, and check the last cell.</p>",
  "words": "",
  "quiz": [
   [
    "You copy =A1+B1 from C1 to C5. What is the formula in C5?",
    "<code>=A5+B5</code>. Both references move down by four rows."
   ],
   [
    "You copy =A1*$D$1 from B1 to B2. What is the formula in B2?",
    "<code>=A2*$D$1</code>. Only the reference without <code>$</code> moves."
   ],
   [
    "Which form keeps the row but lets the column move?",
    "<code>A$1</code>. The <code>$</code> stands before the part that it locks."
   ],
   [
    "The first result is right, but all copies show 0. What is the likely reason?",
    "A reference moved to empty cells. Lock it with <code>$</code>."
   ]
  ]
 },
 {
  "lesson": 7,
  "title": "Essential Functions",
  "part": "Foundations",
  "href": "07-Essential-Functions/index.html",
  "sections": [
   [
    "What a function is",
    "what-a-function-is"
   ],
   [
    "Count the right things",
    "count-the-right-things"
   ],
   [
    "Rounding",
    "rounding"
   ],
   [
    "Small helpers",
    "small-helpers"
   ],
   [
    "Round to 5, to 50 or to a quarter",
    "round-to-5-to-50-or-to-a-quarter"
   ],
   [
    "Text inside a range",
    "text-inside-a-range"
   ],
   [
    "MOD with negative numbers",
    "mod-with-negative-numbers"
   ],
   [
    "Find the right function",
    "find-the-right-function"
   ]
  ],
  "recap": "<p>A function has a name and arguments in brackets. <code>SUM</code>, <code>AVERAGE</code>, <code>MIN</code>, <code>MAX</code> and <code>COUNT</code> answer most first questions. <code>COUNT</code> counts numbers and <code>COUNTA</code> counts everything. <code>ROUND</code> changes the value, not only the look.</p>",
  "words": "MOD ABS SUM AVERAGE ROUND ROUNDUP COUNTA MIN MAX COUNT MROUND CEILING",
  "quiz": [
   [
    "What is an argument?",
    "A value or a range that you give to a function, between its brackets."
   ],
   [
    "Which function counts text and numbers, but not empty cells?",
    "<code>COUNTA</code>."
   ],
   [
    "What is <code>=ROUND(1284,-2)</code>?",
    "1300. A negative number of decimals rounds to tens, hundreds and so on."
   ],
   [
    "What is <code>=MOD(23,7)</code>?",
    "2, because 23 is 3 × 7 and 2 more."
   ]
  ]
 },
 {
  "lesson": 8,
  "title": "Sorting, Filtering and Tables",
  "part": "Foundations",
  "href": "08-Sorting-Filtering-and-Tables/index.html",
  "sections": [
   [
    "Sort",
    "sort"
   ],
   [
    "Filter",
    "filter"
   ],
   [
    "Excel Tables",
    "excel-tables"
   ],
   [
    "SUBTOTAL: 9 or 109?",
    "subtotal-9-or-109"
   ],
   [
    "AGGREGATE",
    "aggregate"
   ],
   [
    "Sort by colour",
    "sort-by-colour"
   ],
   [
    "Sort in your own order",
    "sort-in-your-own-order"
   ],
   [
    "Slicers for a table",
    "slicers-for-a-table"
   ],
   [
    "Remove duplicates",
    "remove-duplicates"
   ]
  ],
  "recap": "<p>Sorting changes the order, and filtering hides rows. <kbd>Ctrl</kbd> + <kbd>T</kbd> turns a list into a table that grows and has column names. <code>SUBTOTAL(109,…)</code> adds what the filter leaves visible. Keep one row of headings and no empty rows.</p>",
  "words": "SUBTOTAL SUM AGGREGATE SORTBY",
  "quiz": [
   [
    "What is the difference between filtering and deleting?",
    "A filter only hides rows. They come back when you clear it."
   ],
   [
    "Which function adds only the visible rows?",
    "<code>SUBTOTAL</code> with 109, or <code>AGGREGATE</code>."
   ],
   [
    "Name two advantages of an Excel Table.",
    "It grows with new rows, and formulas can use its column names. It also copies formulas and formats to new rows."
   ],
   [
    "What does <code>[@Price]</code> mean?",
    "The value in the column Price in the same row."
   ]
  ]
 },
 {
  "lesson": 9,
  "title": "First Charts",
  "part": "Foundations",
  "href": "09-First-Charts/index.html",
  "sections": [
   [
    "From a table to a picture",
    "from-a-table-to-a-picture"
   ],
   [
    "Which chart?",
    "which-chart"
   ],
   [
    "The parts of a chart",
    "the-parts-of-a-chart"
   ],
   [
    "Why columns begin at zero",
    "why-columns-begin-at-zero"
   ],
   [
    "Sparklines",
    "sparklines"
   ],
   [
    "A chart that grows",
    "a-chart-that-grows"
   ],
   [
    "Switch rows and columns",
    "switch-rows-and-columns"
   ],
   [
    "Move and copy",
    "move-and-copy"
   ],
   [
    "Your own chart as a template",
    "your-own-chart-as-a-template"
   ],
   [
    "What comes later",
    "what-comes-later"
   ]
  ],
  "recap": "<p>Use columns or bars to compare, a line for time, and a pie only for a few parts of a whole. A chart needs a clear title, and columns begin at zero. Leave out everything that does not help. The chart follows its cells.</p>",
  "words": "",
  "quiz": [
   [
    "Which chart shows a change over time best?",
    "A line chart."
   ],
   [
    "When does a chart need a legend?",
    "When it has two or more series."
   ],
   [
    "Why should columns begin at 0?",
    "The eye compares their heights. With another start, small differences look large."
   ],
   [
    "What is a sparkline?",
    "A tiny chart inside one cell."
   ]
  ]
 },
 {
  "lesson": 10,
  "title": "Clean Workbooks and Printing",
  "part": "Foundations",
  "href": "10-Clean-Workbooks-and-Printing/index.html",
  "sections": [
   [
    "Inputs, calculations, results",
    "inputs-calculations-results"
   ],
   [
    "Names instead of addresses",
    "names-instead-of-addresses"
   ],
   [
    "Explain your work",
    "explain-your-work"
   ],
   [
    "Print it well",
    "print-it-well"
   ],
   [
    "A name for one sheet or for all",
    "a-name-for-one-sheet-or-for-all"
   ],
   [
    "Codes in headers and footers",
    "codes-in-headers-and-footers"
   ],
   [
    "Remove unused rows at the end",
    "remove-unused-rows-at-the-end"
   ],
   [
    "Before you share a file",
    "before-you-share-a-file"
   ]
  ],
  "recap": "<p>Keep inputs, calculations and results apart, and give every input its own cell. Names make formulas readable, and a Read me sheet explains the rest. Before you print, set the width to one page, repeat the headings and look at the preview.</p>",
  "words": "",
  "quiz": [
   [
    "What does hard-coded mean?",
    "A value stands inside a formula, although it can change. It belongs in its own cell."
   ],
   [
    "What belongs on a Read me sheet?",
    "The purpose of the workbook, the source of the data, who looks after it, and the date."
   ],
   [
    "How do the headings appear on every printed page?",
    "With <strong>Page Layout → Print Titles → Rows to repeat at top</strong>."
   ],
   [
    "Why send a PDF instead of the workbook?",
    "It looks the same everywhere, and nobody can change a number by accident."
   ]
  ]
 },
 {
  "lesson": 11,
  "title": "Making Decisions",
  "part": "Working with Data",
  "href": "11-Making-Decisions/index.html",
  "sections": [
   [
    "IF: one question, two answers",
    "if-one-question-two-answers"
   ],
   [
    "AND, OR, NOT",
    "and-or-not"
   ],
   [
    "More than two answers",
    "more-than-two-answers"
   ],
   [
    "From a rule to a formula",
    "from-a-rule-to-a-formula"
   ],
   [
    "Conditions are numbers too",
    "conditions-are-numbers-too"
   ],
   [
    "Test for empty cells",
    "test-for-empty-cells"
   ],
   [
    "AND and OR do not copy like other formulas",
    "and-and-or-do-not-copy-like-other-formulas"
   ],
   [
    "Capital letters",
    "capital-letters"
   ],
   [
    "Without IFS and SWITCH",
    "without-ifs-and-switch"
   ]
  ],
  "recap": "<p><code>IF(question, yes, no)</code> chooses between two answers. <code>AND</code> needs all conditions and <code>OR</code> needs one. <code>IFS</code> stops at the first true question, so begin with the highest limit. Test every rule exactly at its limits, and keep the limits in cells.</p>",
  "words": "AND NOT IFS SWITCH TRUE FALSE XOR ISBLANK EXACT",
  "quiz": [
   [
    "What does <code>AND</code> need to give <code>TRUE</code>?",
    "Every condition must be true."
   ],
   [
    "In which order do you write the limits in <code>IFS</code>?",
    "From the highest to the lowest when you use <code>&gt;=</code>. It stops at the first one that is true."
   ],
   [
    "Why does <code>=IF(50&lt;=B2&lt;65,…)</code> not work?",
    "Excel compares twice from left to right. Write <code>AND(B2&gt;=50,B2&lt;65)</code>."
   ],
   [
    "How do you catch all other cases in <code>IFS</code>?",
    "With a last pair <code>TRUE,</code> and the answer."
   ]
  ]
 },
 {
  "lesson": 12,
  "title": "Conditional Totals",
  "part": "Working with Data",
  "href": "12-Conditional-Totals/index.html",
  "sections": [
   [
    "One condition",
    "one-condition"
   ],
   [
    "Several conditions",
    "several-conditions"
   ],
   [
    "Signs, dates and wildcards",
    "signs-dates-and-wildcards"
   ],
   [
    "When nothing is found",
    "when-nothing-is-found"
   ],
   [
    "OR between conditions",
    "or-between-conditions"
   ],
   [
    "SUMPRODUCT",
    "sumproduct"
   ],
   [
    "A real star",
    "a-real-star"
   ],
   [
    "Long numbers",
    "long-numbers"
   ],
   [
    "AVERAGEIFS without a match",
    "averageifs-without-a-match"
   ]
  ],
  "recap": "<p><code>SUMIFS(what to add, where, condition, …)</code> adds only the rows that fulfil every condition. <code>COUNTIFS</code>, <code>AVERAGEIFS</code>, <code>MAXIFS</code> and <code>MINIFS</code> work in the same way. Signs stand in quotation marks, and <code>&amp;</code> joins them with a cell. A result of 0 often means different spellings.</p>",
  "words": "SUMIF COUNTIF AVERAGEIF SUMIFS COUNTIFS AVERAGEIFS MAXIFS MINIFS SUMPRODUCT TRUE FALSE IFERROR",
  "quiz": [
   [
    "Where does the range to add stand in <code>SUMIFS</code>?",
    "At the beginning. In <code>SUMIF</code> it stands at the end."
   ],
   [
    "How do you write “more than the value in B1”?",
    "<code>&quot;&gt;&quot;&amp;B1</code>"
   ],
   [
    "What does <code>&quot;C*&quot;</code> find?",
    "Every text that begins with C."
   ],
   [
    "Your <code>SUMIF</code> shows 0, although the city is in the list. What do you check?",
    "Extra spaces, another spelling, and numbers stored as text."
   ]
  ]
 },
 {
  "lesson": 13,
  "title": "Conditional Formatting",
  "part": "Working with Data",
  "href": "13-Conditional-Formatting/index.html",
  "sections": [
   [
    "A rule instead of a brush",
    "a-rule-instead-of-a-brush"
   ],
   [
    "See the size of numbers",
    "see-the-size-of-numbers"
   ],
   [
    "Colour a whole row with a formula",
    "colour-a-whole-row-with-a-formula"
   ],
   [
    "Several rules",
    "several-rules"
   ],
   [
    "Useful formula rules",
    "useful-formula-rules"
   ],
   [
    "Icons only for problems",
    "icons-only-for-problems"
   ],
   [
    "Bars in their own column",
    "bars-in-their-own-column"
   ],
   [
    "Speed",
    "speed"
   ],
   [
    "Filter by the result",
    "filter-by-the-result"
   ]
  ],
  "recap": "<p>Conditional formatting colours cells with rules that follow the data. Bars, scales and icons compare numbers. For a whole row, use a formula for the first cell and lock the column with <code>$</code>. Keep the number of rules small, and never let a colour be the only sign.</p>",
  "words": "TRUE",
  "quiz": [
   [
    "What is the difference between a red fill and a red rule?",
    "The fill stays. The rule checks the value again after every change."
   ],
   [
    "For which cell do you write the formula of a rule?",
    "For the first cell of the range. Excel moves it for the others."
   ],
   [
    "Why does <code>=$D2=&quot;Late&quot;</code> colour the whole row?",
    "The <code>$</code> keeps the test in column D, while the row number moves."
   ],
   [
    "Two rules want different fills. Which one wins?",
    "The one that stands higher in <strong>Manage Rules</strong>."
   ]
  ]
 },
 {
  "lesson": 14,
  "title": "Text Functions",
  "part": "Working with Data",
  "href": "14-Text-Functions/index.html",
  "sections": [
   [
    "Cut a text",
    "cut-a-text"
   ],
   [
    "Find the right place",
    "find-the-right-place"
   ],
   [
    "Join texts",
    "join-texts"
   ],
   [
    "Capital letters",
    "capital-letters"
   ],
   [
    "Numbers and dates inside a text",
    "numbers-and-dates-inside-a-text"
   ],
   [
    "Everything after the last space",
    "everything-after-the-last-space"
   ],
   [
    "Count a character",
    "count-a-character"
   ],
   [
    "Compare with capital letters",
    "compare-with-capital-letters"
   ],
   [
    "A new line in a text",
    "a-new-line-in-a-text"
   ],
   [
    "Quotation marks in a text",
    "quotation-marks-in-a-text"
   ]
  ],
  "recap": "<p><code>LEFT</code>, <code>RIGHT</code> and <code>MID</code> cut a text, and <code>FIND</code> tells them where. The result is text, so use <code>VALUE</code> for numbers. <code>&amp;</code> and <code>TEXTJOIN</code> put texts together. <code>TEXT</code> gives a number or date its look inside a sentence.</p>",
  "words": "LEFT RIGHT MID LEN VALUE FIND SEARCH TEXTBEFORE TEXTAFTER TEXTJOIN TRUE CONCAT CONCATENATE PROPER TEXT SUM FALSE EXACT CHAR",
  "quiz": [
   [
    "What does <code>=MID(&quot;Shovel&quot;,3,2)</code> give?",
    "<code>ov</code>: two characters from the third one on."
   ],
   [
    "What is the difference between <code>FIND</code> and <code>SEARCH</code>?",
    "<code>FIND</code> sees capital letters. <code>SEARCH</code> does not, and it understands wildcards."
   ],
   [
    "Why is <code>=RIGHT(&quot;A-20&quot;,2)+0</code> useful?",
    "It turns the text <code>20</code> into the number 20."
   ],
   [
    "What does the <code>TRUE</code> in <code>TEXTJOIN(&quot;, &quot;,TRUE,A1:A9)</code> do?",
    "It skips empty cells."
   ]
  ]
 },
 {
  "lesson": 15,
  "title": "Cleaning Text",
  "part": "Working with Data",
  "href": "15-Cleaning-Text/index.html",
  "sections": [
   [
    "Spaces that nobody sees",
    "spaces-that-nobody-sees"
   ],
   [
    "Replace a part",
    "replace-a-part"
   ],
   [
    "Text that should be a number",
    "text-that-should-be-a-number"
   ],
   [
    "Split a text",
    "split-a-text"
   ],
   [
    "Clean in the right order",
    "clean-in-the-right-order"
   ],
   [
    "Which character is it?",
    "which-character-is-it"
   ],
   [
    "Extra spaces on purpose",
    "extra-spaces-on-purpose"
   ],
   [
    "Split into rows",
    "split-into-rows"
   ],
   [
    "The same cleaning every month",
    "the-same-cleaning-every-month"
   ],
   [
    "Many replacements",
    "many-replacements"
   ]
  ],
  "recap": "<p><code>TRIM</code> removes extra spaces, <code>SUBSTITUTE</code> replaces parts, and <code>VALUE</code> makes numbers. <code>TEXTBEFORE</code>, <code>TEXTAFTER</code> and <code>TEXTSPLIT</code> cut at a sign. Clean in a new column, check the result, and paste it as values.</p>",
  "words": "TRIM UNICHAR CLEAN SUBSTITUTE REPLACE LEFT MID FIND LEN VALUE DAY MONTH YEAR TEXTBEFORE TEXTAFTER TEXTSPLIT",
  "quiz": [
   [
    "What does <code>TRIM</code> leave in a text?",
    "One space between the words, and none at the ends."
   ],
   [
    "What is the difference between <code>SUBSTITUTE</code> and <code>REPLACE</code>?",
    "<code>SUBSTITUTE</code> searches for a text. <code>REPLACE</code> changes characters at a position."
   ],
   [
    "How do you read <code>1.250,75</code> as a number?",
    "<code>=NUMBERVALUE(&quot;1.250,75&quot;,&quot;,&quot;,&quot;.&quot;)</code>"
   ],
   [
    "Why should you clean in a new column?",
    "You can compare the result with the original, and nothing is lost."
   ]
  ]
 },
 {
  "lesson": 16,
  "title": "Dates",
  "part": "Working with Data",
  "href": "16-Dates/index.html",
  "sections": [
   [
    "A date is a number",
    "a-date-is-a-number"
   ],
   [
    "Take apart and put together",
    "take-apart-and-put-together"
   ],
   [
    "Months and ages",
    "months-and-ages"
   ],
   [
    "Weekdays, weeks and quarters",
    "weekdays-weeks-and-quarters"
   ],
   [
    "All units of DATEDIF",
    "all-units-of-datedif"
   ],
   [
    "DAYS360",
    "days360"
   ],
   [
    "WEEKNUM or ISOWEEKNUM?",
    "weeknum-or-isoweeknum"
   ],
   [
    "Two date systems",
    "two-date-systems"
   ],
   [
    "1900 and before",
    "1900-and-before"
   ],
   [
    "Two-digit years",
    "two-digit-years"
   ]
  ],
  "recap": "<p>A date is a number of days with a format, so you can add and subtract. <code>DATE</code> builds a date, and <code>DAY</code>, <code>MONTH</code> and <code>YEAR</code> take it apart. <code>EDATE</code> moves by months, <code>EOMONTH</code> finds the end of a month, and <code>DATEDIF</code> counts complete years.</p>",
  "words": "DATE EDATE EOMONTH DATEDIF TODAY WEEKDAY DAY MONTH YEAR WEEKNUM ISOWEEKNUM",
  "quiz": [
   [
    "What does Excel really store for a date?",
    "The number of days since the start of 1900."
   ],
   [
    "How do you get the first day of the month of A2?",
    "<code>=EOMONTH(A2,-1)+1</code>, or <code>=DATE(YEAR(A2),MONTH(A2),1)</code>."
   ],
   [
    "Leave goes from 9 to 13 February. How many days is that?",
    "Five: 13 − 9 + 1, because both ends count."
   ],
   [
    "Why is <code>DATE(2026,3,5)</code> better than <code>&quot;5/3/2026&quot;</code> in a formula?",
    "It means the same day on every computer."
   ]
  ]
 },
 {
  "lesson": 17,
  "title": "Time and Working Days",
  "part": "Working with Data",
  "href": "17-Time-and-Working-Days/index.html",
  "sections": [
   [
    "Time is a part of a day",
    "time-is-a-part-of-a-day"
   ],
   [
    "More than 24 hours",
    "more-than-24-hours"
   ],
   [
    "Shifts over midnight",
    "shifts-over-midnight"
   ],
   [
    "Working days",
    "working-days"
   ],
   [
    "Date and time in one cell",
    "date-and-time-in-one-cell"
   ],
   [
    "Round to a quarter of an hour",
    "round-to-a-quarter-of-an-hour"
   ],
   [
    "From minutes to a time",
    "from-minutes-to-a-time"
   ],
   [
    "Stamp the time",
    "stamp-the-time"
   ],
   [
    "Negative times",
    "negative-times"
   ]
  ],
  "recap": "<p>A time is a part of a day. Multiply by 24 to calculate with hours. Sums need the format <code>[h]:mm</code>, and shifts over midnight need <code>MOD(end-start,1)</code>. <code>NETWORKDAYS</code> counts working days, and <code>WORKDAY</code> finds the date after a number of them.</p>",
  "words": "HOUR MINUTE SECOND TIME NOW MOD NETWORKDAYS WORKDAY NETWORKDAYS.INTL WORKDAY.INTL MAX INT",
  "quiz": [
   [
    "What number is 18:00 inside Excel?",
    "0.75, three quarters of a day."
   ],
   [
    "A sum of hours shows <code>2:00</code>, but it must be about 50. What do you change?",
    "The number format, to <code>[h]:mm</code>."
   ],
   [
    "Why multiply a time by 24?",
    "A time is a part of a day. Multiplied by 24, it is a number of hours."
   ],
   [
    "What does <code>NETWORKDAYS</code> count?",
    "The days from Monday to Friday between two dates, with both ends and without the holidays in your list."
   ]
  ]
 },
 {
  "lesson": 18,
  "title": "Lookups",
  "part": "Working with Data",
  "href": "18-Lookups/index.html",
  "sections": [
   [
    "Find a value",
    "find-a-value"
   ],
   [
    "Copy a lookup",
    "copy-a-lookup"
   ],
   [
    "When nothing is found",
    "when-nothing-is-found"
   ],
   [
    "Several columns at once",
    "several-columns-at-once"
   ],
   [
    "VLOOKUP",
    "vlookup"
   ],
   [
    "Find the right band",
    "find-the-right-band"
   ],
   [
    "A table on another sheet",
    "a-table-on-another-sheet"
   ],
   [
    "The last two parts of XLOOKUP",
    "the-last-two-parts-of-xlookup"
   ],
   [
    "Values that appear twice",
    "values-that-appear-twice"
   ],
   [
    "Find a part of a text",
    "find-a-part-of-a-text"
   ],
   [
    "Why the sorted search is fast and dangerous",
    "why-the-sorted-search-is-fast-and-dangerous"
   ],
   [
    "HLOOKUP and LOOKUP",
    "hlookup-and-lookup"
   ],
   [
    "An empty result shows 0",
    "an-empty-result-shows-0"
   ],
   [
    "Without XLOOKUP",
    "without-xlookup"
   ],
   [
    "The same idea in Python and SQL",
    "the-same-idea-in-python-and-sql"
   ]
  ],
  "recap": "<p><code>XLOOKUP(what, where, result)</code> finds a value in one range and brings back the value from the same place in another. Lock the ranges with <code>$</code> before you copy. Add a fourth part for missing values, and use <code>-1</code> for bands. In <code>VLOOKUP</code>, end with <code>FALSE</code>.</p>",
  "words": "XLOOKUP VLOOKUP FALSE IFERROR IFNA TRUE HLOOKUP LOOKUP FROM",
  "quiz": [
   [
    "Which three parts does every XLOOKUP need?",
    "What to look for, where to search, and what to bring back."
   ],
   [
    "What does #N/A mean in a lookup?",
    "The value was not found. Check the spelling, extra spaces, and numbers stored as text."
   ],
   [
    "The code is in column C and the name is in column A. Can VLOOKUP find the name?",
    "Not directly. It searches in the first column of its table and looks only to the right. <code>XLOOKUP</code> can do it."
   ],
   [
    "What happens when you leave out the last part of VLOOKUP?",
    "It accepts the nearest smaller value and expects a sorted table. You can get a wrong result without an error."
   ]
  ]
 },
 {
  "lesson": 19,
  "title": "Flexible Lookups",
  "part": "Working with Data",
  "href": "19-Flexible-Lookups/index.html",
  "sections": [
   [
    "INDEX and MATCH",
    "index-and-match"
   ],
   [
    "Search in two directions",
    "search-in-two-directions"
   ],
   [
    "Several conditions",
    "several-conditions"
   ],
   [
    "Patterns in a text",
    "patterns-in-a-text"
   ],
   [
    "References that you build",
    "references-that-you-build"
   ],
   [
    "A whole row or column from INDEX",
    "a-whole-row-or-column-from-index"
   ],
   [
    "A range that grows",
    "a-range-that-grows"
   ],
   [
    "The last number in a column",
    "the-last-number-in-a-column"
   ],
   [
    "MATCH with -1 and 1",
    "match-with-1-and-1"
   ],
   [
    "FILTER for all matches",
    "filter-for-all-matches"
   ]
  ],
  "recap": "<p><code>MATCH</code> finds a place, and <code>INDEX</code> returns what stands there. With two <code>MATCH</code> functions, <code>INDEX</code> searches in both directions. For several conditions, multiply the tests and look for 1. Avoid <code>INDIRECT</code> and <code>OFFSET</code> when a normal reference works. A pattern finds a text when you know only how it looks.</p>",
  "words": "INDEX MATCH CHOOSE INDIRECT OFFSET VLOOKUP XMATCH XLOOKUP TRUE SUMIFS TEXTBEFORE REGEXEXTRACT REGEXTEST FALSE FILTER REGEXREPLACE ROW COLUMN ROWS COLUMNS ADDRESS SUM",
  "quiz": [
   [
    "What does <code>MATCH</code> give back?",
    "A number: the place of the value in the list."
   ],
   [
    "Name one advantage of <code>INDEX</code> and <code>MATCH</code> over <code>VLOOKUP</code>.",
    "The result can stand on any side, and inserted columns do not break the formula. It also searches in two directions."
   ],
   [
    "Why do you search for <code>1</code> when there are several conditions?",
    "The product of the tests is 1 only where all conditions are true."
   ],
   [
    "Why is <code>INDIRECT</code> risky?",
    "It uses a text as an address. When a sheet is renamed or a cell moves, the text stays the same and the formula breaks."
   ],
   [
    "What does the pattern <code>[0-9]{4}</code> find?",
    "Four digits in a row."
   ]
  ]
 },
 {
  "lesson": 20,
  "title": "Dynamic Arrays",
  "part": "Working with Data",
  "href": "20-Dynamic-Arrays/index.html",
  "sections": [
   [
    "One formula, many cells",
    "one-formula-many-cells"
   ],
   [
    "Modern and classic arrays",
    "modern-and-classic-arrays"
   ],
   [
    "Refer to the result",
    "refer-to-the-result"
   ],
   [
    "One value from a list: @",
    "one-value-from-a-list"
   ],
   [
    "FILTER: only the rows that fit",
    "filter-only-the-rows-that-fit"
   ],
   [
    "SORT, SORTBY and UNIQUE",
    "sort-sortby-and-unique"
   ],
   [
    "Make numbers with SEQUENCE",
    "make-numbers-with-sequence"
   ],
   [
    "A small search tool",
    "a-small-search-tool"
   ],
   [
    "From classic to modern",
    "from-classic-to-modern"
   ],
   [
    "Older versions",
    "older-versions"
   ],
   [
    "Advanced Filter",
    "advanced-filter"
   ],
   [
    "UNIQUE has two more parts",
    "unique-has-two-more-parts"
   ],
   [
    "Random samples",
    "random-samples"
   ]
  ],
  "recap": "<p>One formula can fill many cells. <code>FILTER</code> keeps rows, <code>SORT</code> and <code>SORTBY</code> order them, <code>UNIQUE</code> removes repeats, and <code>SEQUENCE</code> counts. Use <code>#</code> for the whole result. Multiply tests for AND, and add them for OR.</p>",
  "words": "SORT SORTBY SUMIF SEQUENCE TEXTSPLIT FILTER CHOOSECOLS TAKE UNIQUE LARGE ROWS TRUE",
  "quiz": [
   [
    "What does <code>A5#</code> mean?",
    "All cells into which the formula in <code>A5</code> spills."
   ],
   [
    "A formula stands in curly brackets. What does that tell you?",
    "It is a classic array, entered with <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Enter</kbd>. All its cells must be changed together."
   ],
   [
    "How do you repair <code>#SPILL!</code>?",
    "Empty the cells where the result wants to go, or undo merged cells there."
   ],
   [
    "How do you write OR in a <code>FILTER</code>?",
    "Add the tests: <code>(test1)+(test2)</code>."
   ],
   [
    "What is the difference between <code>SORT</code> and <code>SORTBY</code>?",
    "<code>SORT</code> sorts by one of its own columns. <code>SORTBY</code> sorts by any other list."
   ]
  ]
 },
 {
  "lesson": 21,
  "title": "Data Validation",
  "part": "Working with Data",
  "href": "21-Data-Validation/index.html",
  "sections": [
   [
    "Stop mistakes before they happen",
    "stop-mistakes-before-they-happen"
   ],
   [
    "Dropdown lists",
    "dropdown-lists"
   ],
   [
    "A list that depends on another cell",
    "a-list-that-depends-on-another-cell"
   ],
   [
    "Your own rule",
    "your-own-rule"
   ],
   [
    "Good messages",
    "good-messages"
   ],
   [
    "Six questions about data quality",
    "six-questions-about-data-quality"
   ],
   [
    "A list from a formula",
    "a-list-from-a-formula"
   ],
   [
    "Search in a long list",
    "search-in-a-long-list"
   ],
   [
    "Checkboxes",
    "checkboxes"
   ],
   [
    "Forms",
    "forms"
   ]
  ],
  "recap": "<p>Data validation checks what people type: numbers, dates, lengths, lists or your own formula. Dropdowns prevent different spellings. Keep the lists in a table with a name, and write messages that say what is right. Check old and pasted data separately.</p>",
  "words": "TRUE COUNTBLANK FALSE COUNTIF",
  "quiz": [
   [
    "When does Excel check an entry?",
    "When somebody types it. Pasted values are not checked, and old values stay."
   ],
   [
    "How do you find wrong values that are already in the sheet?",
    "With <strong>Data Validation → Circle Invalid Data</strong>."
   ],
   [
    "Which style of alert refuses a wrong entry?",
    "<strong>Stop</strong>."
   ],
   [
    "What must the formula of a custom rule return?",
    "<code>TRUE</code> for an entry that is accepted."
   ]
  ]
 },
 {
  "lesson": 22,
  "title": "Errors and Checking Formulas",
  "part": "Working with Data",
  "href": "22-Errors-and-Checking-Formulas/index.html",
  "sections": [
   [
    "Every error has a reason",
    "every-error-has-a-reason"
   ],
   [
    "Handle an error, or show it?",
    "handle-an-error-or-show-it"
   ],
   [
    "Test before you calculate",
    "test-before-you-calculate"
   ],
   [
    "Follow a formula",
    "follow-a-formula"
   ],
   [
    "Build in a check",
    "build-in-a-check"
   ],
   [
    "ISERR, ISNA, ERROR.TYPE",
    "iserr-isna-error-type"
   ],
   [
    "#N/A on purpose",
    "n-a-on-purpose"
   ],
   [
    "Formulas that differ from their neighbours",
    "formulas-that-differ-from-their-neighbours"
   ],
   [
    "Compare two versions of a file",
    "compare-two-versions-of-a-file"
   ],
   [
    "Formulas that explain themselves",
    "formulas-that-explain-themselves"
   ]
  ],
  "recap": "<p>An error name tells you what to look for. Repair the first cell of the chain. Use <code>IFNA</code> or a test instead of <code>IFERROR</code> around everything, and never hide a problem behind 0. Trace Precedents, Evaluate Formula and control cells help you to trust a workbook.</p>",
  "words": "IFERROR IFNA TRUE FALSE ISNA ISERR ERROR.TYPE LET",
  "quiz": [
   [
    "What does <code>#REF!</code> tell you?",
    "The formula points to a cell that does not exist any more, or to a column outside of the table."
   ],
   [
    "Why is <code>IFNA</code> often better than <code>IFERROR</code> around a lookup?",
    "It hides only “not found”. Other mistakes stay visible."
   ],
   [
    "Ten cells show <code>#VALUE!</code>. Which one do you repair?",
    "The first one in the chain. The others only pass it on."
   ],
   [
    "What does <kbd>F9</kbd> do inside a formula?",
    "It shows the value of the selected part. Leave with <kbd>Esc</kbd>."
   ]
  ]
 },
 {
  "lesson": 23,
  "title": "Asking Good Questions",
  "part": "Analysis",
  "href": "23-Asking-Good-Questions/index.html",
  "sections": [
   [
    "From a wish to a question",
    "from-a-wish-to-a-question"
   ],
   [
    "Know your dataset",
    "know-your-dataset"
   ],
   [
    "Types of values",
    "types-of-values"
   ],
   [
    "Four kinds of questions",
    "four-kinds-of-questions"
   ],
   [
    "A plan on one page",
    "a-plan-on-one-page"
   ],
   [
    "One, two or more variables",
    "one-two-or-more-variables"
   ],
   [
    "Exploratory analysis",
    "exploratory-analysis"
   ],
   [
    "Correlation is not a cause",
    "correlation-is-not-a-cause"
   ],
   [
    "Who is missing?",
    "who-is-missing"
   ]
  ],
  "recap": "<p>Begin with a clear question: a measure, a period and a comparison. Learn what one row of the data means. Dimensions are for grouping, and measures are for calculating. Plan on one page, and finish with a sentence that helps somebody to decide.</p>",
  "words": "SUMIFS",
  "quiz": [
   [
    "What three things make a question measurable?",
    "What you measure, for which part and period, and what you compare it with."
   ],
   [
    "What is the difference between a dimension and a measure?",
    "You group by a dimension, such as the city. You calculate with a measure, such as the amount."
   ],
   [
    "Why must you know what one row means?",
    "Otherwise you count or add the wrong things, for example items instead of orders."
   ],
   [
    "What turns a finding into an insight?",
    "The reason, and what somebody can do with it."
   ]
  ]
 },
 {
  "lesson": 24,
  "title": "Cleaning a Dataset",
  "part": "Analysis",
  "href": "24-Cleaning-a-Dataset/index.html",
  "sections": [
   [
    "Look before you clean",
    "look-before-you-clean"
   ],
   [
    "Four problems, four repairs",
    "four-problems-four-repairs"
   ],
   [
    "Other names, one category",
    "other-names-one-category"
   ],
   [
    "Repeated rows",
    "repeated-rows"
   ],
   [
    "What to do with gaps",
    "what-to-do-with-gaps"
   ],
   [
    "A checklist",
    "a-checklist"
   ],
   [
    "Repeated by several columns",
    "repeated-by-several-columns"
   ],
   [
    "Nearly the same names",
    "nearly-the-same-names"
   ],
   [
    "When you do this every month",
    "when-you-do-this-every-month"
   ],
   [
    "Check the total against the source",
    "check-the-total-against-the-source"
   ]
  ],
  "recap": "<p>Keep the raw data, and measure the problems first. Repair with formulas in a second sheet: dates, categories, units and spaces. Look at repeated rows and strange values before you remove anything. Leave gaps empty unless you know better, and write down every change.</p>",
  "words": "DATE TRUE AVERAGE SUBSTITUTE",
  "quiz": [
   [
    "What do you do before you clean?",
    "You profile the data: count rows, gaps, texts, repeated values, and look at the smallest and largest values."
   ],
   [
    "Why is a table of names better than many <code>SUBSTITUTE</code> functions?",
    "Anybody can read it and add a line, and the formula stays short."
   ],
   [
    "What does <code>=COUNTIF($A$2:A5,A5)&gt;1</code> tell you?",
    "That the value of A5 appeared before in the rows above."
   ],
   [
    "What belongs in the record of changes?",
    "Each problem, what you did about it, and how many rows it affected."
   ]
  ]
 },
 {
  "lesson": 25,
  "title": "PivotTables",
  "part": "Analysis",
  "href": "25-PivotTables/index.html",
  "sections": [
   [
    "A question becomes a table",
    "a-question-becomes-a-table"
   ],
   [
    "Make one in Excel",
    "make-one-in-excel"
   ],
   [
    "Another calculation",
    "another-calculation"
   ],
   [
    "Groups of dates and numbers",
    "groups-of-dates-and-numbers"
   ],
   [
    "Sort, filter and top ten",
    "sort-filter-and-top-ten"
   ],
   [
    "Refresh",
    "refresh"
   ],
   [
    "Layout",
    "layout"
   ],
   [
    "The size of a file",
    "the-size-of-a-file"
   ],
   [
    "Old names in the filter list",
    "old-names-in-the-filter-list"
   ],
   [
    "Keep the column width",
    "keep-the-column-width"
   ],
   [
    "Count different values",
    "count-different-values"
   ]
  ],
  "recap": "<p>A PivotTable groups a list by the fields that you choose and calculates a result for each group. Put dimensions into rows and columns, and measures into values. Group dates, sort by the value, and refresh after each change of the data.</p>",
  "words": "",
  "quiz": [
   [
    "Which four areas does a PivotTable have?",
    "Rows, Columns, Values and Filters."
   ],
   [
    "You changed a number in the data, but the PivotTable shows the old result. Why?",
    "It uses a copy of the data. Refresh it."
   ],
   [
    "How do you see the rows behind a number?",
    "Double-click it. Excel lists them on a new sheet."
   ],
   [
    "Why should the source be an Excel Table?",
    "New rows then belong to it, and a refresh includes them."
   ]
  ]
 },
 {
  "lesson": 26,
  "title": "PivotTable Calculations",
  "part": "Analysis",
  "href": "26-PivotTable-Calculations/index.html",
  "sections": [
   [
    "Show the number in another way",
    "show-the-number-in-another-way"
   ],
   [
    "Your own calculation",
    "your-own-calculation"
   ],
   [
    "Read a value with a formula",
    "read-a-value-with-a-formula"
   ],
   [
    "A summary with one formula",
    "a-summary-with-one-formula"
   ],
   [
    "Difference from a fixed value",
    "difference-from-a-fixed-value"
   ],
   [
    "% of parent",
    "of-parent"
   ],
   [
    "Switch off GETPIVOTDATA",
    "switch-off-getpivotdata"
   ],
   [
    "All parts of GROUPBY",
    "all-parts-of-groupby"
   ],
   [
    "A list of all calculated fields",
    "a-list-of-all-calculated-fields"
   ]
  ],
  "recap": "<p><strong>Show Values As</strong> turns a sum into a share, a difference, a rank or a running total. Always say what 100% means. A calculated field adds first and calculates afterwards. <code>GETPIVOTDATA</code> reads a value by its meaning, and <code>GROUPBY</code> builds a summary with one formula.</p>",
  "words": "GETPIVOTDATA GROUPBY PIVOTBY",
  "quiz": [
   [
    "Which setting shows how much everything was until March?",
    "<strong>Running Total In</strong>, with the months as the base field."
   ],
   [
    "A calculated field divides Amount by Quantity. In which order does Excel work?",
    "It adds all amounts and all quantities of the group, and then it divides."
   ],
   [
    "Why does Excel write <code>GETPIVOTDATA</code> instead of <code>C7</code>?",
    "The value is found by its field names, so the formula is still right when the table changes."
   ],
   [
    "What do you not need with <code>GROUPBY</code>?",
    "A refresh. It calculates like every formula."
   ]
  ]
 },
 {
  "lesson": 27,
  "title": "PivotCharts, Slicers and Timelines",
  "part": "Analysis",
  "href": "27-PivotCharts-Slicers-and-Timelines/index.html",
  "sections": [
   [
    "A chart that follows the table",
    "a-chart-that-follows-the-table"
   ],
   [
    "Slicers",
    "slicers"
   ],
   [
    "One slicer for several reports",
    "one-slicer-for-several-reports"
   ],
   [
    "A small report",
    "a-small-report"
   ],
   [
    "When something goes wrong",
    "when-something-goes-wrong"
   ],
   [
    "Speed",
    "speed"
   ],
   [
    "Not every chart type works",
    "not-every-chart-type-works"
   ],
   [
    "A slicer without PivotTable",
    "a-slicer-without-pivottable"
   ],
   [
    "Read the chosen value in a formula",
    "read-the-chosen-value-in-a-formula"
   ],
   [
    "Protect a report",
    "protect-a-report"
   ],
   [
    "Refresh when the file opens",
    "refresh-when-the-file-opens"
   ]
  ],
  "recap": "<p>A PivotChart follows its PivotTable. Slicers are filters that everybody can see, and timelines are slicers for dates. <strong>Report Connections</strong> links one slicer to several reports. Keep data, PivotTables and report on separate sheets.</p>",
  "words": "GETPIVOTDATA GROUPBY SUBTOTAL",
  "quiz": [
   [
    "What happens to a PivotChart when you filter its PivotTable?",
    "It shows the same filtered values."
   ],
   [
    "How does one slicer control three PivotTables?",
    "With <strong>Report Connections</strong>. All of them must use the same source."
   ],
   [
    "Which tool filters dates by dragging?",
    "A timeline."
   ],
   [
    "Excel refuses to group dates. What is the reason?",
    "At least one of the cells contains text or is empty."
   ]
  ]
 },
 {
  "lesson": 28,
  "title": "Describing Data",
  "part": "Analysis",
  "href": "28-Describing-Data/index.html",
  "sections": [
   [
    "The middle has three names",
    "the-middle-has-three-names"
   ],
   [
    "How far apart?",
    "how-far-apart"
   ],
   [
    "Quartiles and percentiles",
    "quartiles-and-percentiles"
   ],
   [
    "Rank",
    "rank"
   ],
   [
    "INC or EXC?",
    "inc-or-exc"
   ],
   [
    "Several modes",
    "several-modes"
   ],
   [
    "A trimmed mean",
    "a-trimmed-mean"
   ],
   [
    "Compare the spread of different things",
    "compare-the-spread-of-different-things"
   ],
   [
    "All at once",
    "all-at-once"
   ]
  ],
  "recap": "<p>The mean uses every value, and the median ignores extremes. The standard deviation measures the spread. Quartiles and percentiles say how many values lie below a limit. Give a middle <strong>and</strong> a spread, and look at a chart.</p>",
  "words": "AVERAGE MEDIAN MODE.SNGL STDEV.S VAR.S STDEV.P VAR.P RANK.EQ RANK.AVG STDEV QUARTILE.INC QUARTILE.EXC",
  "quiz": [
   [
    "A single huge value was added. Which middle changes a lot?",
    "The mean. The median hardly moves."
   ],
   [
    "What does a small standard deviation tell you?",
    "Most values lie close to the mean."
   ],
   [
    "When do you use <code>STDEV.P</code>?",
    "When you have all values of the group, not only a sample."
   ],
   [
    "What does the third quartile mean?",
    "Three quarters of the values are less than or equal to it."
   ]
  ]
 },
 {
  "lesson": 29,
  "title": "Distributions and Relationships",
  "part": "Analysis",
  "href": "29-Distributions-and-Relationships/index.html",
  "sections": [
   [
    "The shape of the data",
    "the-shape-of-the-data"
   ],
   [
    "Outliers",
    "outliers"
   ],
   [
    "Two columns together",
    "two-columns-together"
   ],
   [
    "Could it be chance?",
    "could-it-be-chance"
   ],
   [
    "An A/B test",
    "an-a-b-test"
   ],
   [
    "Skewness and kurtosis",
    "skewness-and-kurtosis"
   ],
   [
    "Covariance",
    "covariance"
   ],
   [
    "Take a sample",
    "take-a-sample"
   ],
   [
    "Analysis ToolPak",
    "analysis-toolpak"
   ],
   [
    "How strong is strong?",
    "how-strong-is-strong"
   ]
  ],
  "recap": "<p>A histogram shows the shape, and a box chart shows the middle half and the outliers. <code>CORREL</code> measures if two columns move in a line, but it does not prove a cause. <code>T.TEST</code> tells you how easily chance could produce a difference between two averages. For two shares, as in an A/B test, use <code>NORM.S.DIST</code>.</p>",
  "words": "FREQUENCY CORREL T.TEST NORM.S.DIST SKEW KURT COVARIANCE.S",
  "quiz": [
   [
    "What does a long tail to the right mean for mean and median?",
    "A few large values pull the mean up, so it is larger than the median."
   ],
   [
    "What does a correlation of −0.9 say?",
    "When one value rises, the other one usually falls, almost in a line."
   ],
   [
    "Is an outlier always a mistake?",
    "No. It can be a rare but real case. Check it before you decide."
   ],
   [
    "A t-test gives 0.30. What does that tell you?",
    "Such a difference appears often by chance. You cannot conclude that the versions differ."
   ],
   [
    "In an A/B test, page B wins with 6 orders against 4. Do you change the page?",
    "No. With so few orders, chance explains the difference easily. Wait for the planned number of visitors."
   ]
  ]
 },
 {
  "lesson": 30,
  "title": "Choosing the Right Chart",
  "part": "Analysis",
  "href": "30-Choosing-the-Right-Chart/index.html",
  "sections": [
   [
    "Begin with the question",
    "begin-with-the-question"
   ],
   [
    "Parts of a whole",
    "parts-of-a-whole"
   ],
   [
    "Steps from one number to another",
    "steps-from-one-number-to-another"
   ],
   [
    "The few that matter most",
    "the-few-that-matter-most"
   ],
   [
    "Two or three numbers for each point",
    "two-or-three-numbers-for-each-point"
   ],
   [
    "Combine two types",
    "combine-two-types"
   ],
   [
    "When a table is better",
    "when-a-table-is-better"
   ],
   [
    "Which versions?",
    "which-versions"
   ],
   [
    "Doughnut",
    "doughnut"
   ],
   [
    "Small multiples",
    "small-multiples"
   ],
   [
    "Maps",
    "maps"
   ],
   [
    "Gantt charts",
    "gantt-charts"
   ]
  ],
  "recap": "<p>The question decides the chart. Use stacked columns or a treemap for parts, a waterfall for steps, a funnel for losses, a Pareto for the most important reasons, and a scatter chart for relationships. Combine series only when they have the same unit.</p>",
  "words": "",
  "quiz": [
   [
    "Which chart shows how several steps lead from one number to another?",
    "A waterfall chart."
   ],
   [
    "What does the line in a Pareto chart show?",
    "The running share: how much of everything the first bars cover together."
   ],
   [
    "Why can a second axis mislead?",
    "You choose both scales freely, so the place where the lines cross or how close they are means nothing."
   ],
   [
    "When is a 100% stacked chart useful?",
    "When you compare the parts inside each group and the size of the groups does not matter."
   ]
  ]
 },
 {
  "lesson": 31,
  "title": "Charts That Tell a Story",
  "part": "Analysis",
  "href": "31-Charts-That-Tell-a-Story/index.html",
  "sections": [
   [
    "The title is the message",
    "the-title-is-the-message"
   ],
   [
    "A title that follows the data",
    "a-title-that-follows-the-data"
   ],
   [
    "Colour with a purpose",
    "colour-with-a-purpose"
   ],
   [
    "Charts that mislead",
    "charts-that-mislead"
   ],
   [
    "Write the insight",
    "write-the-insight"
   ],
   [
    "Highlight with a formula",
    "highlight-with-a-formula"
   ],
   [
    "Labels from cells",
    "labels-from-cells"
   ],
   [
    "Lines for events",
    "lines-for-events"
   ],
   [
    "The order of a report",
    "the-order-of-a-report"
   ],
   [
    "One look for all charts",
    "one-look-for-all-charts"
   ]
  ],
  "recap": "<p>Write the message into the title, and link it to a cell when the data can change. Use one quiet colour and one strong one. Check the axis, the period and the scale of every chart that you see. Finish with what, why and so what.</p>",
  "words": "",
  "quiz": [
   [
    "What is the difference between a label and a message in a title?",
    "A label names the subject. A message says what the chart shows."
   ],
   [
    "How does a chart title follow a cell?",
    "Click the title, type <code>=</code> in the formula bar, and click the cell."
   ],
   [
    "Which axis must begin at 0?",
    "The axis of columns and bars, because their length is the value."
   ],
   [
    "Which three parts make a good insight?",
    "What we see, why it happens, and what to do."
   ]
  ]
 },
 {
  "lesson": 32,
  "title": "Trends and Forecasting",
  "part": "Analysis",
  "href": "32-Trends-and-Forecasting/index.html",
  "sections": [
   [
    "Growth",
    "growth"
   ],
   [
    "Moving average",
    "moving-average"
   ],
   [
    "A straight line into the future",
    "a-straight-line-into-the-future"
   ],
   [
    "Check your method first",
    "check-your-method-first"
   ],
   [
    "Seasons",
    "seasons"
   ],
   [
    "Cohorts: do customers come back?",
    "cohorts-do-customers-come-back"
   ],
   [
    "FORECAST.ETS",
    "forecast-ets"
   ],
   [
    "Growth in per cent every month",
    "growth-in-per-cent-every-month"
   ],
   [
    "A trendline in the chart",
    "a-trendline-in-the-chart"
   ],
   [
    "Smoothing hides events",
    "smoothing-hides-events"
   ],
   [
    "A target is not a forecast",
    "a-target-is-not-a-forecast"
   ]
  ],
  "recap": "<p>Growth is <code>new / old - 1</code>. A moving average shows the direction behind the noise. <code>FORECAST.LINEAR</code> extends a straight line, and the Forecast Sheet handles seasons. Test a method on past months, and always give a range.</p>",
  "words": "FORECAST.LINEAR FORECAST.ETS FORECAST.ETS.CONFINT",
  "quiz": [
   [
    "Sales go from 200 to 250. What is the growth?",
    "25%: the change of 50, divided by the start of 200."
   ],
   [
    "Why use an average of seven days for a shop?",
    "Every average then contains each weekday once, so weekends don't make it jump."
   ],
   [
    "When does a straight line give a bad forecast?",
    "When there are seasons, a bend, or one unusual value."
   ],
   [
    "What is a cohort?",
    "A group of customers who started in the same period."
   ]
  ]
 },
 {
  "lesson": 33,
  "title": "Business Metrics",
  "part": "Analysis",
  "href": "33-Business-Metrics/index.html",
  "sections": [
   [
    "From income to profit",
    "from-income-to-profit"
   ],
   [
    "Budget and reality",
    "budget-and-reality"
   ],
   [
    "When does it begin to pay?",
    "when-does-it-begin-to-pay"
   ],
   [
    "Growth over several years",
    "growth-over-several-years"
   ],
   [
    "Stock, invoices and cash",
    "stock-invoices-and-cash"
   ],
   [
    "Is the project on time and in the budget?",
    "is-the-project-on-time-and-in-the-budget"
   ],
   [
    "A good KPI",
    "a-good-kpi"
   ],
   [
    "Similar words at work",
    "similar-words-at-work"
   ],
   [
    "Numbers for marketing",
    "numbers-for-marketing"
   ],
   [
    "Numbers for people",
    "numbers-for-people"
   ],
   [
    "Numbers for operations",
    "numbers-for-operations"
   ],
   [
    "Other ratios",
    "other-ratios"
   ],
   [
    "Price or quantity?",
    "price-or-quantity"
   ]
  ],
  "recap": "<p>Follow the money: income, gross profit, net profit. Compare the budget in rupees and in percent, and watch the sign of costs. Break-even is fixed costs divided by the contribution. Watch the cash as closely as the profit, and choose a few KPIs that lead to an action. In a project, earned value shows whether the money really brought finished work.</p>",
  "words": "",
  "quiz": [
   [
    "What is the difference between gross and net profit?",
    "The gross profit subtracts only the cost of the goods. The net profit subtracts all costs."
   ],
   [
    "Costs are ₹5,000 above the budget. Is the variance good?",
    "No. More income is good, but more cost is bad."
   ],
   [
    "What does the break-even point tell you?",
    "How many units you must sell until all costs are covered."
   ],
   [
    "How can a shop with a profit run out of money?",
    "Customers pay later than the bills must be paid, or the money is in the stock."
   ],
   [
    "A project has spent less than planned. Is that good?",
    "Not always. Perhaps less work is done. Compare the money spent with the earned value."
   ]
  ]
 },
 {
  "lesson": 34,
  "title": "What-If Analysis",
  "part": "Analysis",
  "href": "34-What-If-Analysis/index.html",
  "sections": [
   [
    "A model first",
    "a-model-first"
   ],
   [
    "Goal Seek: from the result back to the input",
    "goal-seek-from-the-result-back-to-the-input"
   ],
   [
    "Data Table: many answers at once",
    "data-table-many-answers-at-once"
   ],
   [
    "Scenarios",
    "scenarios"
   ],
   [
    "Solver: several inputs and limits",
    "solver-several-inputs-and-limits"
   ],
   [
    "Which input matters most?",
    "which-input-matters-most"
   ],
   [
    "Rounding in Goal Seek",
    "rounding-in-goal-seek"
   ],
   [
    "Solver finds a hill, not always the highest one",
    "solver-finds-a-hill-not-always-the-highest-one"
   ],
   [
    "Chance in a model",
    "chance-in-a-model"
   ]
  ],
  "recap": "<p>Build a model with separate inputs. Goal Seek searches one input for a result. A Data Table shows many combinations, and scenarios change a whole set of inputs. Solver finds the best plan within limits. The answer is only as good as the assumptions.</p>",
  "words": "",
  "quiz": [
   [
    "Which tool finds one input for a wanted result?",
    "Goal Seek."
   ],
   [
    "How many inputs can a Data Table change?",
    "One or two."
   ],
   [
    "What can Solver do that Goal Seek cannot?",
    "Change several cells, look for a maximum or minimum, and respect limits."
   ],
   [
    "Why must guesses stand in their own cells?",
    "You can see and change them, and all tools for what-if questions need them there."
   ]
  ]
 },
 {
  "lesson": 35,
  "title": "Financial Functions",
  "part": "Professional Excel",
  "href": "35-Financial-Functions/index.html",
  "sections": [
   [
    "Money has a direction",
    "money-has-a-direction"
   ],
   [
    "Where does each payment go?",
    "where-does-each-payment-go"
   ],
   [
    "Saving",
    "saving"
   ],
   [
    "Is the investment worth it?",
    "is-the-investment-worth-it"
   ],
   [
    "Real dates",
    "real-dates"
   ],
   [
    "A small financial model",
    "a-small-financial-model"
   ],
   [
    "Begin or end of the month",
    "begin-or-end-of-the-month"
   ],
   [
    "Nominal and effective rate",
    "nominal-and-effective-rate"
   ],
   [
    "Losing value",
    "losing-value"
   ],
   [
    "Several answers for IRR",
    "several-answers-for-irr"
   ],
   [
    "The three statements",
    "the-three-statements"
   ]
  ],
  "recap": "<p>Pay is negative, receive is positive, and rate and periods use the same unit. <code>PMT</code> finds the payment, <code>IPMT</code> and <code>PPMT</code> divide it, and <code>FV</code> shows what savings become. <code>NPV</code> and <code>IRR</code> judge investments, and <code>XNPV</code> and <code>XIRR</code> do it with real dates.</p>",
  "words": "PMT NPER RATE NPV XNPV XIRR IRR IPMT PPMT EFFECT SLN DDB",
  "quiz": [
   [
    "Why does <code>PMT</code> give a negative number?",
    "The payment leaves you. Money out is negative."
   ],
   [
    "The loan has 9% per year and monthly payments. Which rate goes into the formula?",
    "9%/12."
   ],
   [
    "What does an NPV above zero say?",
    "The investment brings more than the return you want."
   ],
   [
    "Why does the first payment stay outside of <code>NPV</code>?",
    "The function treats its first value as one period away, but this payment happens today."
   ]
  ]
 },
 {
  "lesson": 36,
  "title": "LET and LAMBDA",
  "part": "Professional Excel",
  "href": "36-LET-and-LAMBDA/index.html",
  "sections": [
   [
    "LET: a name for each step",
    "let-a-name-for-each-step"
   ],
   [
    "LAMBDA: your own function",
    "lambda-your-own-function"
   ],
   [
    "Save it with a name",
    "save-it-with-a-name"
   ],
   [
    "Optional inputs",
    "optional-inputs"
   ],
   [
    "Fast workbooks",
    "fast-workbooks"
   ],
   [
    "A function that calls itself",
    "a-function-that-calls-itself"
   ],
   [
    "Advanced Formula Environment",
    "advanced-formula-environment"
   ],
   [
    "Comments in a formula",
    "comments-in-a-formula"
   ],
   [
    "Older versions",
    "older-versions"
   ],
   [
    "More for speed",
    "more-for-speed"
   ]
  ],
  "recap": "<p><code>LET</code> names the steps of a formula: name, value, name, value, result. <code>LAMBDA</code> is a formula with inputs, and with a name it becomes your own function. Test it in a cell first, then save it. Volatile functions and repeated lookups make a workbook slow.</p>",
  "words": "LET LAMBDA SUM WITHTAX ISOMITTED OFFSET INDIRECT TODAY NOW RAND SUMPRODUCT MARGIN DISCOUNT VIP REDUCE",
  "quiz": [
   [
    "What is the last part of a <code>LET</code>?",
    "The result. Everything before it is a pair of name and value."
   ],
   [
    "Why does <code>=LAMBDA(x,x*2)</code> alone give <code>#CALC!</code>?",
    "It is a function without a value. Add <code>(5)</code>, or save it with a name."
   ],
   [
    "What is a volatile function?",
    "One that calculates again after every change in the workbook, such as <code>TODAY</code> or <code>OFFSET</code>."
   ],
   [
    "Where do you change a saved function?",
    "In the Name Manager. All cells that use it follow."
   ]
  ]
 },
 {
  "lesson": 37,
  "title": "Advanced Arrays",
  "part": "Professional Excel",
  "href": "37-Advanced-Arrays/index.html",
  "sections": [
   [
    "Stack and cut",
    "stack-and-cut"
   ],
   [
    "Repeat for each value",
    "repeat-for-each-value"
   ],
   [
    "A report in one formula",
    "a-report-in-one-formula"
   ],
   [
    "A short form",
    "a-short-form"
   ],
   [
    "Make a table from nothing",
    "make-a-table-from-nothing"
   ],
   [
    "Undo a crosstab",
    "undo-a-crosstab"
   ],
   [
    "Several results from each value",
    "several-results-from-each-value"
   ],
   [
    "Tables and spilled arrays",
    "tables-and-spilled-arrays"
   ]
  ],
  "recap": "<p>Stack with <code>VSTACK</code> and <code>HSTACK</code>, cut with <code>TAKE</code>, <code>DROP</code> and <code>CHOOSECOLS</code>, and change the shape with <code>TOCOL</code> and <code>WRAPROWS</code>. <code>MAP</code>, <code>BYROW</code> and <code>BYCOL</code> run a LAMBDA for each part, and <code>SCAN</code> and <code>REDUCE</code> remember what came before.</p>",
  "words": "VSTACK HSTACK TAKE DROP CHOOSECOLS CHOOSEROWS EXPAND TOCOL TOROW WRAPROWS WRAPCOLS LAMBDA MAP BYROW BYCOL SCAN REDUCE MAKEARRAY GROUPBY IFNA FILTER LET TOTALS",
  "quiz": [
   [
    "How do you put two tables with the same columns below each other?",
    "With <code>VSTACK</code>."
   ],
   [
    "What is the difference between <code>SCAN</code> and <code>REDUCE</code>?",
    "<code>SCAN</code> shows every step. <code>REDUCE</code> shows only the last result."
   ],
   [
    "Why does <code>=MAX(B2:D9)</code> not give one result for each row?",
    "It takes the whole range together. <code>BYROW</code> runs it once for each row."
   ],
   [
    "What does <code>TAKE(list,-3)</code> give?",
    "The last three rows."
   ]
  ]
 },
 {
  "lesson": 38,
  "title": "Planning a Dashboard",
  "part": "Professional Excel",
  "href": "38-Planning-a-Dashboard/index.html",
  "sections": [
   [
    "What is a dashboard?",
    "what-is-a-dashboard"
   ],
   [
    "Five questions before you start",
    "five-questions-before-you-start"
   ],
   [
    "Choose the KPIs",
    "choose-the-kpis"
   ],
   [
    "Draw it first",
    "draw-it-first"
   ],
   [
    "Rules for the layout",
    "rules-for-the-layout"
   ],
   [
    "Three layers",
    "three-layers"
   ],
   [
    "Three kinds of dashboards",
    "three-kinds-of-dashboards"
   ],
   [
    "Requirements in one page",
    "requirements-in-one-page"
   ],
   [
    "Agree on definitions",
    "agree-on-definitions"
   ],
   [
    "When Excel is the wrong tool",
    "when-excel-is-the-wrong-tool"
   ]
  ],
  "recap": "<p>Begin with the reader and the decision, not with charts. Choose three to six numbers with a comparison and an action. Draw a wireframe on paper, put the most important number at the top left, and keep data, calculations and dashboard apart.</p>",
  "words": "",
  "quiz": [
   [
    "What is the difference between a dashboard and a report?",
    "A dashboard shows in a minute if everything is all right. A report gives the details of what happened."
   ],
   [
    "Which question tells you if a number belongs on the dashboard?",
    "What would you do if it turned red?"
   ],
   [
    "Where does the most important number go?",
    "At the top left."
   ],
   [
    "Why separate data, calculations and dashboard?",
    "You find mistakes faster, and new data does not destroy the layout."
   ]
  ]
 },
 {
  "lesson": 39,
  "title": "Building a Dashboard",
  "part": "Professional Excel",
  "href": "39-Building-a-Dashboard/index.html",
  "sections": [
   [
    "Three layers in action",
    "three-layers-in-action"
   ],
   [
    "Build it step by step",
    "build-it-step-by-step"
   ],
   [
    "A card",
    "a-card"
   ],
   [
    "Three signs for a number",
    "three-signs-for-a-number"
   ],
   [
    "Dropdown or slicer?",
    "dropdown-or-slicer"
   ],
   [
    "Navigation and print",
    "navigation-and-print"
   ],
   [
    "Test it",
    "test-it"
   ],
   [
    "Pictures that follow",
    "pictures-that-follow"
   ],
   [
    "Bars inside cells",
    "bars-inside-cells"
   ],
   [
    "Hide and show with a choice",
    "hide-and-show-with-a-choice"
   ],
   [
    "The same page for each manager",
    "the-same-page-for-each-manager"
   ],
   [
    "A page of notes",
    "a-page-of-notes"
   ]
  ],
  "recap": "<p>Data, Calc, Dashboard: three layers, and each has one job. A dropdown or slicer lets the reader choose. Cards show number and comparison, and signs support the colours. Test the numbers, the limits and the people before you send it.</p>",
  "words": "GETPIVOTDATA SUMIFS",
  "quiz": [
   [
    "Why do all formulas refer to one cell for the city?",
    "You choose once, and everything follows. There is only one place to change."
   ],
   [
    "What does <code>&quot;*&quot;</code> do in <code>SUMIFS</code>?",
    "It fits every text. So “All” includes all cities."
   ],
   [
    "Which three parts does a KPI card need?",
    "A name, a number, and a comparison."
   ],
   [
    "Which quick test finds wrong formulas?",
    "Add up all cities and compare with “All”."
   ]
  ]
 },
 {
  "lesson": 40,
  "title": "Power Query: Get Data",
  "part": "Professional Excel",
  "href": "40-Power-Query-Get-Data/index.html",
  "sections": [
   [
    "The work you repeat every month",
    "the-work-you-repeat-every-month"
   ],
   [
    "Try it here",
    "try-it-here"
   ],
   [
    "In Excel",
    "in-excel"
   ],
   [
    "Where to load it",
    "where-to-load-it"
   ],
   [
    "Many sources, the same steps",
    "many-sources-the-same-steps"
   ],
   [
    "Refresh by itself",
    "refresh-by-itself"
   ],
   [
    "Privacy levels",
    "privacy-levels"
   ],
   [
    "Regional settings",
    "regional-settings"
   ],
   [
    "Column quality",
    "column-quality"
   ],
   [
    "Which versions?",
    "which-versions"
   ]
  ],
  "recap": "<p>Power Query imports data and remembers every step. Set the types early, name your queries, and load the result as a Table. Next month, replace the file and click Refresh All. The source always stays as it was.</p>",
  "words": "ABC",
  "quiz": [
   [
    "Does Power Query change the source file?",
    "No. It reads the file and stores only the list of steps."
   ],
   [
    "What does ETL mean?",
    "Extract, Transform, Load: get the data, change it, and put it somewhere."
   ],
   [
    "You typed a correction into the green Table. What happens after a refresh?",
    "It is gone. The Table is written again from the source."
   ],
   [
    "Why load a query as a connection only?",
    "It is a step on the way. Another query uses it, and nobody needs to see it on a sheet."
   ]
  ]
 },
 {
  "lesson": 41,
  "title": "Power Query: Transform",
  "part": "Professional Excel",
  "href": "41-Power-Query-Transform/index.html",
  "sections": [
   [
    "The same mess, cleaned once",
    "the-same-mess-cleaned-once"
   ],
   [
    "Whole value or part of it?",
    "whole-value-or-part-of-it"
   ],
   [
    "Errors and null",
    "errors-and-null"
   ],
   [
    "Fill down",
    "fill-down"
   ],
   [
    "New columns",
    "new-columns"
   ],
   [
    "From wide to long",
    "from-wide-to-long"
   ],
   [
    "Group By",
    "group-by"
   ],
   [
    "Column From Examples",
    "column-from-examples"
   ],
   [
    "Dates and times",
    "dates-and-times"
   ],
   [
    "Two heading rows",
    "two-heading-rows"
   ],
   [
    "Keep the errors as a list",
    "keep-the-errors-as-a-list"
   ],
   [
    "Order of the steps",
    "order-of-the-steps"
   ]
  ],
  "recap": "<p>Clean text first, then types, then duplicates. Look for the reason of errors before you remove them. Custom columns use <code>[Column]</code>, Unpivot makes one row for each value, and Group By summarises. All of it runs again with one click.</p>",
  "words": "VAN",
  "quiz": [
   [
    "What is the difference between <code>null</code> and <code>Error</code>?",
    "<code>null</code> means that there is no value. An error means that a step failed for this cell."
   ],
   [
    "Why “Unpivot Other Columns” and not the months themselves?",
    "New months next time are then included automatically."
   ],
   [
    "How do you write a condition in a custom column?",
    "<code>if [Amount] &gt; 700 then &quot;Large&quot; else &quot;Small&quot;</code>, in lower case."
   ],
   [
    "Why trim before you remove duplicates?",
    "<code>Delhi</code> and <code>Delhi </code> are different values. Only after cleaning are they equal."
   ]
  ]
 },
 {
  "lesson": 42,
  "title": "Power Query: Combine",
  "part": "Professional Excel",
  "href": "42-Power-Query-Combine/index.html",
  "sections": [
   [
    "Append: more rows",
    "append-more-rows"
   ],
   [
    "Merge: more columns",
    "merge-more-columns"
   ],
   [
    "Which rows stay?",
    "which-rows-stay"
   ],
   [
    "The trap with duplicates",
    "the-trap-with-duplicates"
   ],
   [
    "A folder full of files",
    "a-folder-full-of-files"
   ],
   [
    "Compare two lists",
    "compare-two-lists"
   ],
   [
    "References",
    "references"
   ],
   [
    "Keys from several columns",
    "keys-from-several-columns"
   ],
   [
    "Query folding",
    "query-folding"
   ],
   [
    "Faster queries",
    "faster-queries"
   ],
   [
    "Fuzzy matching",
    "fuzzy-matching"
   ],
   [
    "Data checks",
    "data-checks"
   ],
   [
    "The same steps in Python and SQL",
    "the-same-steps-in-python-and-sql"
   ]
  ],
  "recap": "<p>Append puts tables below each other and matches columns by name. Merge adds columns with a key, and the join decides which rows stay. Count the rows before and after. A folder query reads all files, and a full join finds every difference between two lists.</p>",
  "words": "VSTACK UNION LEFT JOIN GROUP",
  "quiz": [
   [
    "What is the difference between Append and Merge?",
    "Append adds rows below. Merge adds columns from a table with a common key."
   ],
   [
    "After a merge, you have more rows than before. Why?",
    "A key appears more than once in the second table."
   ],
   [
    "What does a left anti join keep?",
    "The rows of the first table that have no partner in the second one."
   ],
   [
    "What is the difference between Duplicate and Reference?",
    "A duplicate is an independent copy. A reference continues from the other query, so changes flow through."
   ]
  ]
 },
 {
  "lesson": 43,
  "title": "The M Language",
  "part": "Professional Excel",
  "href": "43-The-M-Language/index.html",
  "sections": [
   [
    "Each step is a line",
    "each-step-is-a-line"
   ],
   [
    "Rules of M",
    "rules-of-m"
   ],
   [
    "Three containers",
    "three-containers"
   ],
   [
    "Conditions and errors",
    "conditions-and-errors"
   ],
   [
    "A function for repeated work",
    "a-function-for-repeated-work"
   ],
   [
    "Parameters",
    "parameters"
   ],
   [
    "See all functions",
    "see-all-functions"
   ],
   [
    "Types of a new column",
    "types-of-a-new-column"
   ],
   [
    "An error with your own words",
    "an-error-with-your-own-words"
   ],
   [
    "Lazy steps",
    "lazy-steps"
   ],
   [
    "Better names",
    "better-names"
   ]
  ],
  "recap": "<p>M is a chain of named steps between <code>let</code> and <code>in</code>. Each step uses the one before. Lists use <code>{}</code>, records use <code>[]</code>, and <code>each</code> runs for every row. Functions and parameters turn a query into a tool that works for the next file too.</p>",
  "words": "IFERROR THEN ELSE",
  "quiz": [
   [
    "What do <code>let</code> and <code>in</code> mean?",
    "<code>let</code> begins the list of steps, and <code>in</code> names the result."
   ],
   [
    "What does <code>each [Price] * 2</code> do?",
    "It takes the price of the current row and doubles it, for every row."
   ],
   [
    "What is the difference between <code>{}</code> and <code>[]</code>?",
    "<code>{}</code> is a list, or takes an item by its number. <code>[]</code> is a record, or takes a column or field by its name."
   ],
   [
    "Why write a function?",
    "The same steps can run for many files or values, and you change them in one place."
   ]
  ]
 },
 {
  "lesson": 44,
  "title": "Data Models",
  "part": "Professional Excel",
  "href": "44-Data-Models/index.html",
  "sections": [
   [
    "One big table, many problems",
    "one-big-table-many-problems"
   ],
   [
    "Keys and relationships",
    "keys-and-relationships"
   ],
   [
    "Build it in Excel",
    "build-it-in-excel"
   ],
   [
    "The table with dates",
    "the-table-with-dates"
   ],
   [
    "Grain: what is one row?",
    "grain-what-is-one-row"
   ],
   [
    "Snowflake",
    "snowflake"
   ],
   [
    "Hierarchies",
    "hierarchies"
   ],
   [
    "Hide the keys",
    "hide-the-keys"
   ],
   [
    "How large can it be?",
    "how-large-can-it-be"
   ],
   [
    "Where it works",
    "where-it-works"
   ]
  ],
  "recap": "<p>Write each fact once. The fact table in the middle holds events, and the dimensions around it describe them. Relationships connect a foreign key with a primary key. A PivotTable from the Data Model then uses fields of all tables together.</p>",
  "words": "XLOOKUP COUNTIF",
  "quiz": [
   [
    "What is a primary key?",
    "A column in which every value exists once, so it identifies one row."
   ],
   [
    "What belongs in a fact table?",
    "What happened: keys and numbers, one row for each event."
   ],
   [
    "Why does the model need a separate table with dates?",
    "It contains every day, also those without orders, and calculations with time need it."
   ],
   [
    "What does “grain” mean?",
    "What exactly one row stands for."
   ]
  ]
 },
 {
  "lesson": 45,
  "title": "DAX Basics",
  "part": "Professional Excel",
  "href": "45-DAX-Basics/index.html",
  "sections": [
   [
    "A measure is a question",
    "a-measure-is-a-question"
   ],
   [
    "Write one",
    "write-one"
   ],
   [
    "Build on what you have",
    "build-on-what-you-have"
   ],
   [
    "SUMX: row by row",
    "sumx-row-by-row"
   ],
   [
    "Measure or calculated column?",
    "measure-or-calculated-column"
   ],
   [
    "KPIs",
    "kpis"
   ],
   [
    "Implicit measures",
    "implicit-measures"
   ],
   [
    "RELATEDTABLE",
    "relatedtable"
   ],
   [
    "BLANK",
    "blank"
   ],
   [
    "The same language in Power BI",
    "the-same-language-in-power-bi"
   ]
  ],
  "recap": "<p>A measure is one question that works everywhere. <code>SUM</code>, <code>COUNTROWS</code> and <code>DISTINCTCOUNT</code> begin, <code>DIVIDE</code> protects against empty months, and <code>SUMX</code> with <code>RELATED</code> calculates row by row. Measures build on measures. Columns are for groups, measures are for values.</p>",
  "words": "SUMX RELATED SUM AVERAGE MIN MAX COUNTROWS DISTINCTCOUNT DIVIDE AVERAGEX COUNTX MINX MAXX RELATEDTABLE BLANK",
  "quiz": [
   [
    "What is a measure?",
    "A formula that the report calculates again for each cell, with the rows that belong to it."
   ],
   [
    "What does <code>SUMX</code> do?",
    "It goes through a table, calculates for each row, and adds the results."
   ],
   [
    "What does <code>RELATED</code> do?",
    "It follows a relationship and takes the value from the other table."
   ],
   [
    "When do you need a calculated column?",
    "When you want to filter or group by the result."
   ]
  ]
 },
 {
  "lesson": 46,
  "title": "DAX Context and Time",
  "part": "Professional Excel",
  "href": "46-DAX-Context-and-Time/index.html",
  "sections": [
   [
    "The filter context",
    "the-filter-context"
   ],
   [
    "CALCULATE changes the context",
    "calculate-changes-the-context"
   ],
   [
    "Time",
    "time"
   ],
   [
    "Row context and filter context",
    "row-context-and-filter-context"
   ],
   [
    "Variables",
    "variables"
   ],
   [
    "ALLSELECTED",
    "allselected"
   ],
   [
    "Keep a filter",
    "keep-a-filter"
   ],
   [
    "A fiscal year",
    "a-fiscal-year"
   ],
   [
    "DAX Studio",
    "dax-studio"
   ]
  ],
  "recap": "<p>Each cell filters the data, and the measure answers with the rows that stay. <code>CALCULATE</code> replaces or removes filters, and <code>ALL</code> makes shares possible. With a full date table, <code>TOTALYTD</code> and <code>SAMEPERIODLASTYEAR</code> compare periods. Rows alone don't filter: <code>CALCULATE</code> turns them into filters.</p>",
  "words": "CALCULATE DIVIDE ALL ALLEXCEPT VALUES TOTALYTD TOTALQTD TOTALMTD SAMEPERIODLASTYEAR DATEADD SUMX FILTER SUM SELECTEDVALUE MAX VAR RETURN ALLSELECTED",
  "quiz": [
   [
    "What is the filter context of a cell?",
    "All filters together: from the row, the column, the slicers and the filter area."
   ],
   [
    "What does <code>CALCULATE</code> do?",
    "It changes the filters first, and then calculates the measure."
   ],
   [
    "How do you calculate the share of all cities?",
    "Divide the measure by the same measure without the filter: <code>CALCULATE([Income], ALL(Sales[City]))</code>."
   ],
   [
    "Which function gives the same period of last year?",
    "<code>SAMEPERIODLASTYEAR</code>, inside <code>CALCULATE</code>."
   ]
  ]
 },
 {
  "lesson": 47,
  "title": "Recording Macros",
  "part": "Professional Excel",
  "href": "47-Recording-Macros/index.html",
  "sections": [
   [
    "What a macro is",
    "what-a-macro-is"
   ],
   [
    "Record before you write",
    "record-before-you-write"
   ],
   [
    "Fixed or relative",
    "fixed-or-relative"
   ],
   [
    "Three ways to start a macro",
    "three-ways-to-start-a-macro"
   ],
   [
    "Save and trust",
    "save-and-trust"
   ],
   [
    "Your own macros in every workbook",
    "your-own-macros-in-every-workbook"
   ],
   [
    "A macro in the ribbon",
    "a-macro-in-the-ribbon"
   ],
   [
    "What the recorder cannot do",
    "what-the-recorder-cannot-do"
   ],
   [
    "Signed macros",
    "signed-macros"
   ]
  ],
  "recap": "<p>The recorder turns your clicks into VBA. Record short jobs, read the code with <kbd>Alt</kbd> + <kbd>F11</kbd>, and remove <code>Select</code>. Fixed cells repeat the same place, and relative references follow the active cell. Save as <code>.xlsm</code>, save before you run, and trust only macros from people that you know.</p>",
  "words": "PERSONAL.XLSB",
  "quiz": [
   [
    "Which file type keeps macros?",
    "<code>.xlsm</code>. An <code>.xlsx</code> file loses them."
   ],
   [
    "What does <strong>Use Relative References</strong> change?",
    "The recorder then counts from the active cell, not from fixed addresses."
   ],
   [
    "Can you undo a macro with <kbd>Ctrl</kbd> + <kbd>Z</kbd>?",
    "No. Save before you run it."
   ],
   [
    "How do you shorten <code>Range(&quot;A1&quot;).Select</code> and <code>Selection.Font.Bold = True</code>?",
    "Join them: <code>Range(&quot;A1&quot;).Font.Bold = True</code>"
   ],
   [
    "A mail from an unknown sender contains an <code>.xlsm</code> file. What do you do?",
    "Leave the macros off, and ask the sender in another way."
   ]
  ]
 },
 {
  "lesson": 48,
  "title": "Writing VBA",
  "part": "Professional Excel",
  "href": "48-Writing-VBA/index.html",
  "sections": [
   [
    "Variables and cells",
    "variables-and-cells"
   ],
   [
    "Conditions and loops",
    "conditions-and-loops"
   ],
   [
    "Sheets, and your own functions",
    "sheets-and-your-own-functions"
   ],
   [
    "Find mistakes",
    "find-mistakes"
   ],
   [
    "Arrays: read once, write once",
    "arrays-read-once-write-once"
   ],
   [
    "Collections",
    "collections"
   ],
   [
    "Events: code that starts by itself",
    "events-code-that-starts-by-itself"
   ],
   [
    "A form for input",
    "a-form-for-input"
   ],
   [
    "Files and PDF",
    "files-and-pdf"
   ],
   [
    "What to learn next",
    "what-to-learn-next"
   ]
  ],
  "recap": "<p>Variables keep values, <code>For</code> repeats, and <code>If</code> decides. Find the last row instead of writing a fixed number, and always say which sheet you mean. A Function gives a value back. Step through with <kbd>F8</kbd> when the result is wrong, and save before you run.</p>",
  "words": "",
  "quiz": [
   [
    "What does <code>Option Explicit</code> do?",
    "VBA then complains about every variable that you did not declare, such as a misspelt name."
   ],
   [
    "How do you find the last filled row in column A?",
    "<code>Cells(Rows.Count, 1).End(xlUp).Row</code>"
   ],
   [
    "What is the difference between a Sub and a Function?",
    "A Sub does something. A Function gives a value back, and you can use it in a cell."
   ],
   [
    "What does <kbd>F8</kbd> do in the editor?",
    "It runs one line, so that you can watch the sheet and the variables."
   ],
   [
    "Can you undo a macro with <kbd>Ctrl</kbd> + <kbd>Z</kbd>?",
    "No. Save before you run it."
   ]
  ]
 },
 {
  "lesson": 49,
  "title": "Office Scripts and Power Automate",
  "part": "Professional Excel",
  "href": "49-Office-Scripts-and-Power-Automate/index.html",
  "sections": [
   [
    "What Office Scripts are",
    "what-office-scripts-are"
   ],
   [
    "Record, then edit",
    "record-then-edit"
   ],
   [
    "The TypeScript that you need",
    "the-typescript-that-you-need"
   ],
   [
    "A report on a new sheet",
    "a-report-on-a-new-sheet"
   ],
   [
    "Run it without you: Power Automate",
    "run-it-without-you-power-automate"
   ],
   [
    "Scripts, VBA or Power Query?",
    "scripts-vba-or-power-query"
   ],
   [
    "Limits to know",
    "limits-to-know"
   ],
   [
    "Inputs",
    "inputs"
   ],
   [
    "Useful list functions",
    "useful-list-functions"
   ],
   [
    "Learn more",
    "learn-more"
   ]
  ],
  "recap": "<p>An Office Script begins with <code>main(workbook)</code>. Ask for a sheet, ask for a range, read all values once, and write the results. Rows and columns count from 0. Power Automate starts the script on a schedule and passes on what it returns. Use Power Query for data, and code for the steps that are left.</p>",
  "words": "",
  "quiz": [
   [
    "In which language are Office Scripts written?",
    "TypeScript."
   ],
   [
    "What is the name of the function where each script begins?",
    "<code>main</code>. It receives the workbook."
   ],
   [
    "Which cell is <code>sheet.getCell(1, 0)</code>?",
    "A2: the second row and the first column, because counting begins at 0."
   ],
   [
    "Why should a script for a flow name its sheet?",
    "In a flow, nobody has chosen an active sheet."
   ],
   [
    "What can a scheduled flow do that VBA can't?",
    "Run in the cloud while no computer is on."
   ]
  ]
 },
 {
  "lesson": 50,
  "title": "Professional Workbooks",
  "part": "Professional Excel",
  "href": "50-Professional-Workbooks/index.html",
  "sections": [
   [
    "Three kinds of cells",
    "three-kinds-of-cells"
   ],
   [
    "Checks that watch your numbers",
    "checks-that-watch-your-numbers"
   ],
   [
    "Test before you send",
    "test-before-you-send"
   ],
   [
    "Protect",
    "protect"
   ],
   [
    "Personal data",
    "personal-data"
   ],
   [
    "Work together, and hand over",
    "work-together-and-hand-over"
   ],
   [
    "Templates",
    "templates"
   ],
   [
    "Linked workbooks and consolidation",
    "linked-workbooks-and-consolidation"
   ],
   [
    "Make a slow workbook fast",
    "make-a-slow-workbook-fast"
   ],
   [
    "Excel and SQL",
    "excel-and-sql"
   ],
   [
    "Excel and Python",
    "excel-and-python"
   ],
   [
    "Excel and Power BI",
    "excel-and-power-bi"
   ],
   [
    "Copilot",
    "copilot"
   ],
   [
    "When to leave Excel",
    "when-to-leave-excel"
   ],
   [
    "Compare two lists",
    "compare-two-lists"
   ]
  ],
  "recap": "<p>Separate inputs, calculations and outputs, and write each assumption once. Let the workbook check itself, test it with strange values, and describe it in a <code>Read me</code>. Protection prevents accidents. To keep a secret, leave it out. When a workbook becomes a system for many people, it is time for another tool.</p>",
  "words": "COUNTA UNIQUE COUNT OFFSET INDIRECT TODAY NOW INDEX XMATCH WHERE SUMIFS GROUP XLOOKUP JOIN ORDER SELECT",
  "quiz": [
   [
    "What are the three kinds of cells in a good workbook?",
    "Inputs, calculations and outputs, each in its own place."
   ],
   [
    "Is a protected, hidden sheet safe?",
    "No. It prevents accidents, not reading. Leave secret data out of the file."
   ],
   [
    "What should a check compare first?",
    "The total of the report with the total of the data."
   ],
   [
    "What does a PivotTable carry with it?",
    "A copy of its source data. Check it before you share the file."
   ],
   [
    "Name two signs that a task is too big for Excel.",
    "For example: over a million rows, many people changing it at once, or a business that stops when the file breaks."
   ]
  ]
 }
];
globalThis.TERMS = [
 [
  "Count",
  "How many there are",
  "term-count"
 ],
 [
  "Amount",
  "How much money it is",
  "term-amount"
 ],
 [
  "Share",
  "A part of a whole, usually in percent",
  "term-share"
 ],
 [
  "Rate",
  "How often something happens, compared with how often it could happen",
  "term-rate"
 ],
 [
  "Ratio",
  "One number compared with another. It doesn't have to be a part of it",
  "term-ratio"
 ],
 [
  "Growth rate",
  "The change compared with the start",
  "term-growth-rate"
 ],
 [
  "Percentage point",
  "The plain difference between two percentages",
  "term-percentage-point"
 ],
 [
  "Index",
  "Every value compared with a start value of 100",
  "term-index"
 ],
 [
  "Van",
  "400",
  "term-van"
 ],
 [
  "Swing",
  "75",
  "term-swing"
 ],
 [
  "Bear",
  "150",
  "term-bear"
 ],
 [
  "Revenue",
  "The money earned by selling, before any cost. This course calls it income. Tax that you only pass on, such as GST, is not part of it",
  "term-revenue"
 ],
 [
  "Units sold",
  "The number of pieces, not the money",
  "term-units-sold"
 ],
 [
  "Orders",
  "The number of purchases. One order can hold many pieces",
  "term-orders"
 ],
 [
  "Gross sales",
  "All sales before anything is taken off",
  "term-gross-sales"
 ],
 [
  "Net sales",
  "What is left of the gross sales",
  "term-net-sales"
 ],
 [
  "Average order value (AOV)",
  "What one order brings",
  "term-average-order-value-aov"
 ],
 [
  "Cost of goods sold (COGS)",
  "What the sold goods cost you",
  "term-cost-of-goods-sold-cogs"
 ],
 [
  "Gross profit",
  "What is left after the goods",
  "term-gross-profit"
 ],
 [
  "Operating expenses",
  "Costs of running the business",
  "term-operating-expenses"
 ],
 [
  "Operating profit",
  "What the business itself earns",
  "term-operating-profit"
 ],
 [
  "EBITDA",
  "Profit before interest, tax, depreciation and amortisation",
  "term-ebitda"
 ],
 [
  "Net profit",
  "What is left after all costs, interest and tax",
  "term-net-profit"
 ],
 [
  "Gross margin",
  "Gross profit as a share of the revenue",
  "term-gross-margin"
 ],
 [
  "Net margin",
  "Net profit as a share of the revenue",
  "term-net-margin"
 ],
 [
  "Markup",
  "Profit compared with the cost, not with the price",
  "term-markup"
 ],
 [
  "Market share",
  "Your part of all sales in the market",
  "term-market-share"
 ],
 [
  "YoY and MoM",
  "Year over year, and month over month",
  "term-yoy-and-mom"
 ],
 [
  "YTD",
  "Year to date: from the first day of the year until today",
  "term-ytd"
 ],
 [
  "Target, budget, forecast",
  "What you want, what you plan to spend and earn, and what you now expect",
  "term-target-budget-forecast"
 ],
 [
  "Target reached",
  "How much of the target is done",
  "term-target-reached"
 ],
 [
  "Impressions",
  "How often an ad was shown. One person can count many times",
  "term-impressions"
 ],
 [
  "Reach",
  "How many different people saw it",
  "term-reach"
 ],
 [
  "Click rate (CTR)",
  "The share of impressions with a click",
  "term-click-rate-ctr"
 ],
 [
  "Conversion rate",
  "The share of clicks or visits that end with the goal, such as an order",
  "term-conversion-rate"
 ],
 [
  "Bounce rate",
  "The share of visits that ended without real interest. Google Analytics counts a visit that was shorter than 10 seconds, with only one page and no important action",
  "term-bounce-rate"
 ],
 [
  "Cost per click (CPC)",
  "What one click costs",
  "term-cost-per-click-cpc"
 ],
 [
  "Cost per order (CPA)",
  "What one order costs in advertising",
  "term-cost-per-order-cpa"
 ],
 [
  "Customer acquisition cost (CAC)",
  "What one new customer costs, with all marketing and selling costs",
  "term-customer-acquisition-cost-cac"
 ],
 [
  "ROAS",
  "Return on ad spend: the revenue for each rupee of advertising",
  "term-roas"
 ],
 [
  "ROI",
  "Return on investment: the profit for each rupee spent",
  "term-roi"
 ],
 [
  "Lead",
  "A person who showed interest and could become a customer",
  "term-lead"
 ],
 [
  "Cart abandonment rate",
  "The share of started baskets that are never paid",
  "term-cart-abandonment-rate"
 ],
 [
  "Customer retention rate",
  "The share of customers from the start who are still there at the end. New ones don't count",
  "term-customer-retention-rate"
 ],
 [
  "Churn rate",
  "The share of customers from the start who left",
  "term-churn-rate"
 ],
 [
  "Repeat purchase rate",
  "The share of customers who bought more than once",
  "term-repeat-purchase-rate"
 ],
 [
  "Average revenue per user (ARPU)",
  "What one customer brings in a period",
  "term-average-revenue-per-user-arpu"
 ],
 [
  "Customer lifetime value (CLV)",
  "What a customer brings in the whole time. Careful companies count the profit, not the revenue",
  "term-customer-lifetime-value-clv"
 ],
 [
  "MRR and ARR",
  "Revenue from subscriptions that repeats each month, or each year",
  "term-mrr-and-arr"
 ],
 [
  "CSAT",
  "The share of satisfied answers in a survey",
  "term-csat"
 ],
 [
  "NPS",
  "Would people recommend you, from 0 to 10? The result lies between −100 and 100 and is not a percentage of happy customers",
  "term-nps"
 ],
 [
  "Cohort",
  "A group that began at the same time, followed over the months",
  "term-cohort"
 ],
 [
  "Headcount",
  "The number of people",
  "term-headcount"
 ],
 [
  "FTE",
  "Full-time equivalent: working hours as full-time jobs",
  "term-fte"
 ],
 [
  "Attrition rate",
  "The share of employees who left in a period",
  "term-attrition-rate"
 ],
 [
  "Employee turnover rate",
  "In many companies the same number as attrition. Others separate them: turnover counts everybody who left, and attrition only the jobs that were not filled again",
  "term-employee-turnover-rate"
 ],
 [
  "Voluntary and involuntary",
  "The person decided to leave, or the company decided",
  "term-voluntary-and-involuntary"
 ],
 [
  "Employee retention rate",
  "The share of people from the start who are still there",
  "term-employee-retention-rate"
 ],
 [
  "Absence rate",
  "The share of planned working days that were missed",
  "term-absence-rate"
 ],
 [
  "Attendance rate",
  "The share of planned days that were attended",
  "term-attendance-rate"
 ],
 [
  "Vacancy rate",
  "The share of jobs with nobody in them",
  "term-vacancy-rate"
 ],
 [
  "Time to fill",
  "From the start of the search for a job until somebody accepts",
  "term-time-to-fill"
 ],
 [
  "Time to hire",
  "From the first contact with this person until they accept",
  "term-time-to-hire"
 ],
 [
  "Offer acceptance rate",
  "The share of job offers that were accepted",
  "term-offer-acceptance-rate"
 ],
 [
  "CTC",
  "Cost to company: everything the employer pays for a person in a year",
  "term-ctc"
 ],
 [
  "Gross salary",
  "The salary before tax and other deductions",
  "term-gross-salary"
 ],
 [
  "Net salary",
  "What arrives in the bank account, also called take-home pay",
  "term-net-salary"
 ],
 [
  "People on 1 January",
  "50",
  "term-people-on-1-january"
 ],
 [
  "Left, and were there on 1 January",
  "5",
  "term-left-and-were-there-on-1-january"
 ],
 [
  "Left, but joined during the year",
  "2",
  "term-left-but-joined-during-the-year"
 ],
 [
  "People on 31 December",
  "53",
  "term-people-on-31-december"
 ],
 [
  "",
  "",
  "term-"
 ],
 [
  "Stock on hand",
  "What lies in the store now",
  "term-stock-on-hand"
 ],
 [
  "Average stock",
  "The usual level in a period",
  "term-average-stock"
 ],
 [
  "Stock turnover",
  "How often the stock is sold in a year",
  "term-stock-turnover"
 ],
 [
  "Days in stock",
  "How long goods lie there on average",
  "term-days-in-stock"
 ],
 [
  "Days left (days of supply)",
  "How long the stock lasts from today",
  "term-days-left-days-of-supply"
 ],
 [
  "Lead time",
  "From the order until the goods arrive",
  "term-lead-time"
 ],
 [
  "Safety stock",
  "Extra stock for late deliveries and busy days",
  "term-safety-stock"
 ],
 [
  "Reorder point",
  "The stock level at which you must order again",
  "term-reorder-point"
 ],
 [
  "Stockout",
  "Nothing is left when somebody wants it",
  "term-stockout"
 ],
 [
  "Fill rate",
  "The share of what was ordered that you could deliver at once from stock",
  "term-fill-rate"
 ],
 [
  "On-time delivery rate",
  "The share of deliveries that came by the promised time",
  "term-on-time-delivery-rate"
 ],
 [
  "OTIF",
  "On time and in full",
  "term-otif"
 ],
 [
  "Cancellation rate",
  "The share of orders that were stopped before delivery",
  "term-cancellation-rate"
 ],
 [
  "Return rate",
  "The share of sold goods that came back",
  "term-return-rate"
 ],
 [
  "Refund rate",
  "The share of orders where money was paid back. The goods don't have to come back",
  "term-refund-rate"
 ],
 [
  "Defect rate",
  "The share of checked pieces with a fault",
  "term-defect-rate"
 ],
 [
  "Shrinkage",
  "Stock that is missing: stolen, broken or never written down",
  "term-shrinkage"
 ],
 [
  "Throughput",
  "How much is finished in a period",
  "term-throughput"
 ],
 [
  "Capacity use",
  "How much of the possible work is done",
  "term-capacity-use"
 ],
 [
  "Backlog",
  "Work that has arrived and isn't finished",
  "term-backlog"
 ],
 [
  "Asset",
  "Something the business owns or will receive",
  "term-asset"
 ],
 [
  "Liability",
  "Something the business must pay",
  "term-liability"
 ],
 [
  "Equity",
  "What would belong to the owners after all debts",
  "term-equity"
 ],
 [
  "Invoice",
  "A bill: it asks for money",
  "term-invoice"
 ],
 [
  "Receipt",
  "A proof that money was paid",
  "term-receipt"
 ],
 [
  "Accounts receivable",
  "Money that customers still owe you",
  "term-accounts-receivable"
 ],
 [
  "Accounts payable",
  "Money that you still owe suppliers",
  "term-accounts-payable"
 ],
 [
  "Open",
  "Not paid yet. The date for paying may still be in the future",
  "term-open"
 ],
 [
  "Overdue",
  "Not paid, and the date for paying has passed",
  "term-overdue"
 ],
 [
  "DSO",
  "Days sales outstanding: how long customers take to pay",
  "term-dso"
 ],
 [
  "Cash flow",
  "The money that really came in and went out",
  "term-cash-flow"
 ],
 [
  "Working capital",
  "The money for daily business",
  "term-working-capital"
 ],
 [
  "Current ratio",
  "Can the bills of the next 12 months be paid?",
  "term-current-ratio"
 ],
 [
  "Fixed cost",
  "Stays the same when you sell more",
  "term-fixed-cost"
 ],
 [
  "Variable cost",
  "Grows with each piece",
  "term-variable-cost"
 ],
 [
  "Contribution",
  "What one piece pays towards the fixed costs",
  "term-contribution"
 ],
 [
  "Break-even point",
  "The quantity where the profit is 0",
  "term-break-even-point"
 ],
 [
  "CapEx",
  "Money for things that last for years",
  "term-capex"
 ],
 [
  "OpEx",
  "Money for daily running costs",
  "term-opex"
 ],
 [
  "Depreciation",
  "The cost of a lasting thing, spread over the years of its use",
  "term-depreciation"
 ],
 [
  "CAGR",
  "The steady yearly growth that leads from the first to the last value",
  "term-cagr"
 ],
 [
  "Milestone",
  "An important point in the plan",
  "term-milestone"
 ],
 [
  "Baseline",
  "The first agreed plan, kept to compare with",
  "term-baseline"
 ],
 [
  "Effort",
  "The working time",
  "term-effort"
 ],
 [
  "Duration",
  "The time from start to end",
  "term-duration"
 ],
 [
  "Risk",
  "Something that could go wrong",
  "term-risk"
 ],
 [
  "Issue",
  "Something that has gone wrong",
  "term-issue"
 ],
 [
  "Earned value",
  "What the finished work is worth, according to the budget. See Business Metrics",
  "term-earned-value"
 ],
 [
  "SLA",
  "Service level agreement: the promised service",
  "term-sla"
 ],
 [
  "First response time",
  "From the question to the first answer",
  "term-first-response-time"
 ],
 [
  "Resolution time",
  "From the question to the solution",
  "term-resolution-time"
 ],
 [
  "Uptime",
  "The share of time that a system works",
  "term-uptime"
 ],
 [
  "Average",
  "The total divided by the number of values. One huge value can move it a lot",
  "term-average"
 ],
 [
  "Median",
  "The value in the middle of the sorted list",
  "term-median"
 ],
 [
  "Weighted average",
  "An average where large groups count more",
  "term-weighted-average"
 ],
 [
  "Percentage",
  "A part of 100",
  "term-percentage"
 ],
 [
  "Percentile",
  "A place in the sorted list",
  "term-percentile"
 ],
 [
  "Budget variance",
  "The difference from the plan",
  "term-budget-variance"
 ],
 [
  "Variance in statistics",
  "How far values are spread. It has nothing to do with a budget",
  "term-variance-in-statistics"
 ],
 [
  "Outlier",
  "A value far away from the others. It can be a mistake, or the most interesting row",
  "term-outlier"
 ],
 [
  "Statistically significant",
  "Chance alone would rarely give such a difference. It doesn't mean “large” or “important”",
  "term-statistically-significant"
 ],
 [
  "Correlation",
  "Two things move together. It doesn't prove that one causes the other",
  "term-correlation"
 ],
 [
  "Turnover",
  "Revenue (in British and Indian English), leaving employees, or how fast stock is sold",
  "term-turnover"
 ],
 [
  "Return",
  "Goods that come back, or the gain from an investment",
  "term-return"
 ],
 [
  "Sales",
  "The money, the pieces or the number of orders",
  "term-sales"
 ],
 [
  "Income",
  "Revenue, net profit or a person's salary. In this course: revenue",
  "term-income"
 ],
 [
  "Margin",
  "Gross, operating or net margin, or even the profit in rupees",
  "term-margin"
 ],
 [
  "Variance",
  "Difference from the budget, or spread of values",
  "term-variance"
 ],
 [
  "Discount rate",
  "How much a price is reduced, or the interest rate that turns future money into today's value",
  "term-discount-rate"
 ],
 [
  "Retention",
  "Customers or employees who stay",
  "term-retention"
 ],
 [
  "Active customer",
  "Logged in, or bought something? In the last 30 days, or in a year?",
  "term-active-customer"
 ],
 [
  "Year",
  "The calendar year, or the financial year. In India it runs from April to March",
  "term-year"
 ],
 [
  "Swings are returned most often",
  "Swings have the highest return rate: 16 of 75 orders (21.3%)",
  "term-swings-are-returned-most-often"
 ],
 [
  "The van is our best item",
  "The van sells the most pieces: 1,200 in 2026",
  "term-the-van-is-our-best-item"
 ],
 [
  "Delivery loses the most people",
  "Delivery has the highest attrition rate in 2026",
  "term-delivery-loses-the-most-people"
 ],
 [
  "Sales are up 20%",
  "Revenue in 2026 is 20% higher than in 2025",
  "term-sales-are-up-20"
 ],
 [
  "The rate fell by 2%",
  "The rate fell by 2 percentage points, from 10% to 8%",
  "term-the-rate-fell-by-2"
 ]
];
