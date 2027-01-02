# Tools

The texts of the course, and the programs that build and test it. To suggest a change, read [CONTRIBUTING.md](../CONTRIBUTING.md) first.

**Contents:** [Build](#build) | [Test](#test) | [Files](#files) | [Format of a lesson](#format-of-a-lesson) | [Add something new](#add-something-new)

## Build

You need [Node.js](https://nodejs.org/) 24 or newer. There is nothing else to install. From the main folder, run:

```
node tools/build.cjs
```

It builds all pages, the README files of the lessons, and the lists in the main README. It stops if a formula or a setting is wrong. Then open `index.html` in the main folder with your browser.

## Test

The commands marked with * also need PowerShell 7 and Excel for Windows, signed in with Microsoft 365. They stop if Excel does not know the newer functions. Can't run them? Say so in your pull request.

| Command | What it does | Run it after a change to |
|---|---|---|
| `node tools/tests/test-engine.cjs` | Compares the practice sheet with recorded answers from Excel | `engine.js`, `functions.js` |
| `pwsh tools/tests/record-answers.ps1` * | Records the answers of Excel again | `excel-cases.json` |
| `pwsh tools/tests/compare-sheets.ps1` * | Calculates every practice sheet with Excel | A sheet in a lesson |
| `pwsh tools/make-workbooks.ps1 -Only "^18"` * | Makes the workbooks of lesson 18 and compares the results. Without `-Only`: all of them | A `book` block |
| `pwsh tools/tests/compare-queries.ps1` * | Runs the example queries with the real Power Query | A `query` block |
| `pwsh tools/tests/compare-dax.ps1` * | Calculates the measures with the real Data Model | A DAX measure |
| `node tools/tests/compare-code.cjs` * | Runs the macros of the pages in Excel | A VBA example |

- `compare-sheets` and `make-workbooks` take a few minutes. Share the work between windows with `-Part 1 -Of 3`, `-Part 2 -Of 3` and `-Part 3 -Of 3`.
- With Excel 2021, `compare-sheets -Old` skips the sheets that need newer functions.
- Save your work in Excel before you begin, because these commands open and close Excel.

## Files

### Texts to edit

| File | Content |
|---|---|
| `content/lessons/NN.md` | A lesson: text, sheets, tasks, quiz |
| `content/projects/NN.md` | A project |
| `content/checkpoints/N.md` | The checkpoint after a part |
| `content/interview.md` | The interview practice |
| `content/cheat-sheet.md`, `content/glossary.md`, `content/business-terms.md` | The pages with the same names |
| `content/quotes.txt` | The quotes on the home page, each with its source |
| `course.cjs` | Titles, parts, versions, goals and the order of the projects |
| `data.cjs` | Larger tables that several lessons use |
| `content/files/` | Files that the build copies into a lesson, and the queries and code of the workbooks |

### Programs

| File | What it does |
|---|---|
| `build.cjs` | Builds everything |
| `markdown.cjs` | Turns a lesson file into HTML |
| `home.cjs` | The home page |
| `dark.cjs` | Makes the colours of dark mode from the normal styles |
| `make-array-lab.ps1` | Makes the extra workbook of lesson 20 |
| `make-workbooks.ps1` | Makes the starter and solution workbooks |
| `tests/` | The tests above, with the test formulas and the recorded answers |
| `output/` | Written by the build for the tests. It is not in Git |

### Scripts and styles of the pages

Scripts are in `Excel Block/js`, styles in `Excel Block/css`. Edit these files directly. The build only links them.

| File | What it does |
|---|---|
| `engine.js`, `functions.js` | Calculate the formulas |
| `sheet.js`, `sheet.css` | The practice sheet: cells, keys, full screen |
| `help.js` | Function help: the text for each function and each part |
| `extras.js` | Sorting, filters, validation, conditional formatting, Goal Seek |
| `charts.js`, `pivot.js`, `query.js`, `code.js` | Charts, PivotTables and DAX, Power Query, VBA and Office Scripts |
| `widgets.js` | Step by step pictures, questions, and checked results in projects |
| `progress.js` | Saves and checks the progress |
| `theme.js` | The dark mode switch |
| `search.js` | The search bar at the top of every page |
| `welcome.js`, `hub.js`, `style.css` | The home page |
| `revise.js` | Search and test questions |
| `lesson.css` | The design of the other pages |

`quotes.js`, `revise-data.js`, `search-data.js`, `dark-home.css` and `dark-lesson.css` are written by the build.

## Format of a lesson

~~~~text
## Totals                     a section. Fixed names: What you will learn, Common mistakes,
                              Practice, In your Excel, Quiz, Recap, In depth
**bold**  `=SUM(A1:A3)`  {Ctrl+C}  [[18]]     text, code, keys, and a link to lesson 18

~~~xl A sheet that people can change
start: B4                                      the cell that is selected first
format: B2:B4 ₹                                a number format
array: C2:C4 | =B2:B4*2                        a classic array, as with Ctrl + Shift + Enter
try: A larger order | B2=90 | select B4 | The total follows.
--- Orders
Item | Price
Van | 20
Crayon | 35
Total | =SUM(B2:B3)
~~~

~~~xl Task 1: Add them up
task: B4 | =SUM(B2:B3)                         where the answer goes, and one right answer
test: B2=5 ; B3=7                              it must also work with these numbers
hint: Which function adds?
--- Orders
Item | Price
Van | 20
Crayon | 35
Total |
~~~

~~~book file-name                              the starter and solution workbook
answer: B4 | =SUM(B2:B3)                       yellow in the starter, filled in the solution
check: B4                                      a value to compare on the page
step: Add up the prices in B4.
--- Orders
Item | Price
Van | 20
Crayon | 35
Total |
~~~

? A quiz question
= Its answer
~~~~

Other blocks are `walk` (step by step), `choice` (one right answer), `pivot`, `query`, `tables` and `code`. The finished lessons show how to use them.

## Add something new

**A lesson:** add it to its part in `course.cjs`, then write `content/lessons/NN.md`. All pages, menus and lists follow. If the numbers of later lessons change, rename their files, and correct the lesson numbers in the goals and projects.

**A function for the practice sheet:** add it in `functions.js`, with its parts in the first line. Explain it in `help.js`; the build stops if a text is missing. Add a few formulas to `tests/excel-cases.json` and run `record-answers`, then `test-engine`.

**A quote:** add a line to `content/quotes.txt` with the quote, the author and the source. Check the original first, because many famous quotes carry the wrong name.
