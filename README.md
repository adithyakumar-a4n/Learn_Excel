# Learn Excel

A free course that takes you from your first cell to complete dashboards, data models and automated reports. It is for complete beginners, for people who use Excel at work, and for anyone revising.

**[Open the live site](https://adithyakumar-a4n.github.io/Learn_Excel/)**

![The home page of the course. It looks like a green Excel sheet with a formula bar, a greeting, a cell for your name, a quote, and the four parts of the course.](assets/home-page.webp)

You learn by doing. Almost every idea comes with a live sheet on the page: type a formula, change a value, and watch what happens. Then you repeat it in your own Excel with a practice workbook.

| Part | Level | Lessons | What you learn |
|---|---|---|---|
| **Foundations** | Beginner | 0 to 10 | Cells, formulas, functions, tables, first charts, printing |
| **Working with Data** | Intermediate | 11 to 22 | Conditions, text, dates, lookups, dynamic arrays, validation, errors |
| **Analysis** | Intermediate | 23 to 34 | Cleaning, PivotTables, statistics, charts, forecasts, business numbers |
| **Professional Excel** | Advanced | 35 to 50 | Finance, `LAMBDA`, dashboards, Power Query, DAX, VBA, Office Scripts |
| **Projects** | All | 10 projects | Real problems with data, values to compare and a solution |
| **Checkpoints** | All | 4 checkpoints | Mixed tasks after each part that don't say which function to use |
| **Interview practice** | All | 30 questions | Common questions for analysts, solved on the page |

**Contents:** [Start here](#start-here) | [What you need](#what-you-need) | [Which path is for me?](#which-path-is-for-me) | [How the course works](#how-the-course-works) | [User guide](#user-guide) | [Your progress](#your-progress) | [Lessons](#lessons) | [Projects](#projects) | [Quick revision](#for-quick-revision) | [Folders](#what-is-in-this-repository) | [How it is built](#how-it-is-built) | [Questions](#questions) | [Contributing](#contributing) | [License](#license)

## Start here

1. Open the [live site](https://adithyakumar-a4n.github.io/Learn_Excel/). To work without the internet, download this repository instead: choose **Code → Download ZIP** and unzip it, or run:

   ```
   git clone https://github.com/adithyakumar-a4n/Learn_Excel.git
   ```

   Then open `index.html` in your browser. There is nothing to install.
2. Type your name in the green sheet at the top, if you like.
3. Begin with lesson 0 and follow the lessons in order, or [choose a goal](#which-path-is-for-me).

GitHub shows HTML files as code. Open them in a browser to read the lessons.

## What you need

| For | You need |
|---|---|
| The lessons on the page | A current browser. The pages are tested in Chrome |
| The practice workbooks | Excel. Microsoft 365 is best. [Excel for the web](https://excel.cloud.microsoft/) is free and enough for most of the first 34 lessons |
| Dynamic arrays, `LET` and `LAMBDA` (20, 36, 37) | Microsoft 365 or a recent version. The pattern functions in lesson 19 need Microsoft 365 |
| Power Query (40 to 43) | Excel for Windows is best. On a Mac, some sources are missing |
| Data models and DAX (44 to 46) | Excel for Windows |
| Macros and VBA (47, 48) | Excel for Windows or Mac |
| Office Scripts (49) | A work or school account with a suitable licence. For Personal and Family it is a preview |

A lesson says at the top if it needs a certain version. The sheets on the page work without it. The course costs nothing and needs no account.

## Which path is for me?

Everybody begins with lessons 0 to 10. After that, a goal shows you only the lessons you need:

<!-- build: goals -->
| Goal | Choose it if | After lesson 10 | Projects |
|---|---|---|---|
| **New data analyst** | I want my first job with data. | 11 to 34, 38 to 42, 50 | 4, 5, 10 |
| **Working data analyst** | I already analyse data, and I want to do it faster. | 20, 25 to 32, 36 to 46 | 7, 8 |
| **Data engineer** | I move, clean and check data between systems. | 15, 20 to 22, 24, 40 to 44, 50 | 7 |
| **Business analyst** | I prepare numbers and reports for decisions. | 11 to 13, 18, 23 to 27, 30 to 34, 38, 39 | 4, 6 |
| **Finance analyst** | I work with budgets, invoices and loans. | 11 to 19, 22, 25, 32 to 35, 47 to 49 | 2, 9 |
| **Data scientist** | I use statistics or Python, and need Excel beside it. | 12, 15, 20, 23 to 25, 28 to 32, 40, 41, 50 | 5 |
| **Operations analyst** | I plan stock, deliveries or working hours. | 11, 12, 16 to 18, 21, 22, 24, 25, 32, 33, 38, 39, 47 to 49 | 3 |
| **Excel power user** | I use Excel every day, and want everything that saves time. | 11 to 22, 25 to 27, 36 to 50 | 8, 9 |
<!-- end -->

On the home page, choose one under **Your goal**, or press **Help me choose** and pick the sentence that fits you. **Lock this goal** keeps it safe from an accidental click, and **Change goal** opens it again. You lose no progress when you change it.

## How the course works

Most lessons have the same order:

1. **The idea**, on a live sheet that you can change.
2. **Common mistakes**, and how to repair them.
3. **Practice:** tasks that the page checks with other numbers too, so a typed answer doesn't pass.
4. **In your Excel:** a starter workbook, a solution, and values to compare.
5. **Quiz and recap**, for a quick check.
6. **In depth:** details that you can skip on your first read.

After each part, a checkpoint mixes the topics. The projects then join what you learned in one realistic problem.

## User guide

### The home page

| Where | What you can do |
|---|---|
| **Green sheet** | Type your name and press Enter. Later, choose the pencil or double-click your name to change it. Click any cell to see the formula behind it |
| **Start button** | Opens lesson 0. Later, it opens your next lesson |
| **New quote** | Shows another quote. You also get a new one on every visit |
| **Lessons** | Choose a goal, tick finished lessons, and save or load your progress |
| **Playground** | A free sheet with four sets of data: a tea shop, class marks, monthly expenses, and an empty sheet. Click an example formula to put it into the sheet |
| **Search bar** | Finds lessons, functions, business terms and projects, on every page. Press **Alt + Q** to use it, as in Excel. Choose with the arrow keys and press Enter |
| **Sun and moon switch** | Turns dark mode on and off, on every page |

### The practice sheet

![A practice sheet in the Lookups lesson. While XLOOKUP is typed, a box below the cell shows its parts, with the current one in bold.](assets/function-help.webp)

Click a cell and type, as in Excel. A formula begins with `=`.

- **Function help:** type `=SU` to see a list of functions. Choose with the arrow keys and Tab, or click one. After the bracket, you see the parts of the function, and the line above the cells explains the current one.
- **References:** while a formula waits for a cell, click the cell or drag over a range.
- **Colours:** each reference in the formula has the colour of its cells.
- **Copying:** drag the small square in the corner of the selection.
- **Errors:** a cell with an error has a green corner. Select it to learn what went wrong.
- **Status bar:** select several cells to see their average, count and sum.
- **Full screen:** gives the sheet the whole window. On a phone, long formulas get more lines, and a row of signs such as `$` and `:` appears while you type. Close it with **Close**, Esc or the Back button.

Buttons below a sheet, where they are useful:

| Button | What it does |
|---|---|
| **Check my answer** | Tests your formula, also with other numbers |
| **Hint** | Gives one hint at a time. The last one usually names the function |
| **Copy down**, **Copy right** | Copies the formula to the next cells |
| **Show the steps** | Calculates the formula one part at a time |
| **Show the search** | Shows how a lookup goes through the list |
| **Show formulas** | Shows the formulas instead of the results |
| **Undo**, **Reset** | Takes back the last change, or brings back the first version |

You can't break anything: **Reset** always brings the sheet back.

<details>
<summary>Keys in the practice sheet</summary>

They are the keys of Excel for Windows. On a Mac, use Cmd instead of Ctrl.

| Key | What it does |
|---|---|
| Arrow keys, Enter, Home | Move to another cell |
| Ctrl + arrow key | Jump to the end of the data |
| Shift + arrow key | Select several cells |
| Ctrl + A | Select the whole sheet |
| F2 | Edit the cell |
| Enter, Tab | Finish the entry, and go down or right |
| Esc | Close the list of functions, or cancel the entry |
| F4 | Change `A1` to `$A$1`, `A$1` and `$A1` while you edit |
| Ctrl + D, Ctrl + R | Copy down, copy right |
| Ctrl + C, Ctrl + V | Copy and paste |
| Ctrl + Z | Undo |
| Ctrl + Enter | Write the entry into all selected cells |
| Ctrl + Shift + Enter | Enter a classic array formula |
| Ctrl + / | Select the whole array |
| Delete | Empty the selected cells |

</details>

### Other tools in the lessons

PivotTables, Power Query, DAX, VBA and Office Scripts are small working models of the real thing. You drag fields, add steps or change the code, and see the result at once. Then you repeat it in Excel.

### The workbooks

1. Download the **starter** from the lesson and open it in Excel. If Excel shows **Protected View**, choose **Enable Editing**.
2. Do the steps from the section "In your Excel". Yellow cells are for your answers.
3. Compare your results with the values on the page.
4. Open the **solution** only when you are done or stuck.

### Projects, checkpoints and interview practice

- **Projects:** you get the data and a goal. Enter your results on the page to check them.
- **Checkpoints:** solve the tasks without hints first. A list at the end shows which lesson to read again.
- **Interview practice:** solve the question, then read the short answer aloud.

## Your progress

Everything is saved **in your own browser**. There is no account and no server, and nothing is sent anywhere. So any number of people can use the course, and nobody sees the progress of another person.

| What | When it is saved |
|---|---|
| Solved tasks | As soon as the answer is right. Each lesson shows how many you have solved |
| Finished lessons | When you choose **Mark as done** in a lesson, or tick it on the home page |
| Your name | When you press Enter in the green sheet |
| Your goal, and whether it is locked | When you choose or lock it |
| Dark mode | When you use the switch |
| The order of the quotes | On each visit, so that none comes back before you have seen them all |

The formulas you type are **not** saved, so that you can practise again with a fresh sheet.

### Move to another device, or keep a copy

1. Below the lessons on the home page, choose **Save my progress**. You get the file `learn-excel-progress.json`.
2. Bring the file to the other device, for example by email or USB stick.
3. Open the home page there and choose **Load my progress**.

The file holds your solved tasks, finished lessons, goal and name. Loading adds it to what is there already, so nothing is lost. Dark mode does not move with it.

### Good to know

- **Clearing the browser data** deletes your progress. Save the file first.
- **A private window** forgets your progress when you close it.
- **Two people on one computer** need separate browser profiles.
- **The live site and a downloaded copy** save separately. Use the file to move between them.
- **Clear progress** removes finished lessons and solved tasks. Your name and goal stay.

<details>
<summary>How it works, for developers</summary>

The pages use `localStorage`, a small store that every browser has:

| Key | Content |
|---|---|
| `learn-excel-progress` | `{ "version": 1, "lessons": { "Lookups": { "solved": [1, 2, 4], "done": true } } }` |
| `learn-excel-name` | The name |
| `learn-excel-path` | The goal |
| `learn-excel-path-locked` | `yes`, if the goal is locked |
| `learn-excel-theme` | `dark` or `light` |
| `learn-excel-quotes` | The shuffled quotes |

Lessons are saved by name, not by number, so progress survives when lessons move. `progress.js` checks everything it reads, because a file may be damaged or edited. If the browser blocks saving, the page says so and still works until you close it. Open tabs follow each other.

</details>

## Lessons

Open a part to see its lessons. The [course folder](Excel%20Block/README.md) has the same list, and the [curriculum](Excel%20Block/CURRICULUM.md) shows where every topic is taught.

<!-- build: lessons -->
### Foundations

<details>
<summary>Lessons 0 to 10, beginner</summary>

| | Lesson | What it covers |
|---|---|---|
| 0 | [Getting Started](Excel%20Block/00-Getting-Started/README.md) | Open Excel, look around and save your first workbook. |
| 1 | [Entering and Editing Data](Excel%20Block/01-Entering-and-Editing-Data/README.md) | Type, select, copy and fill cells quickly. |
| 2 | [Rows, Columns and Sheets](Excel%20Block/02-Rows-Columns-and-Sheets/README.md) | Arrange a workbook, and keep the headings in view. |
| 3 | [Formatting](Excel%20Block/03-Formatting/README.md) | Make a sheet easy to read with fonts, borders and colours. |
| 4 | [Number Formats](Excel%20Block/04-Number-Formats/README.md) | Show money, percentages and dates without changing the values. |
| 5 | [Formulas](Excel%20Block/05-Formulas/README.md) | Let Excel calculate, and know the order it uses. |
| 6 | [Cell References](Excel%20Block/06-Cell-References/README.md) | Write one formula, copy it, and control which cells it uses. |
| 7 | [Essential Functions](Excel%20Block/07-Essential-Functions/README.md) | Add, average, count and round with ready-made functions. |
| 8 | [Sorting, Filtering and Tables](Excel%20Block/08-Sorting-Filtering-and-Tables/README.md) | Put data in order, and show only what you need. |
| 9 | [First Charts](Excel%20Block/09-First-Charts/README.md) | Turn a small table into a clear picture. |
| 10 | [Clean Workbooks and Printing](Excel%20Block/10-Clean-Workbooks-and-Printing/README.md) | Build sheets that other people understand, and print them well. |

</details>

### Working with Data

<details>
<summary>Lessons 11 to 22, intermediate</summary>

| | Lesson | What it covers |
|---|---|---|
| 11 | [Making Decisions](Excel%20Block/11-Making-Decisions/README.md) | Give a different answer in a different situation. |
| 12 | [Conditional Totals](Excel%20Block/12-Conditional-Totals/README.md) | Add and count only the rows that fit. |
| 13 | [Conditional Formatting](Excel%20Block/13-Conditional-Formatting/README.md) | Let the colours change with the data. |
| 14 | [Text Functions](Excel%20Block/14-Text-Functions/README.md) | Cut, join and search text. |
| 15 | [Cleaning Text](Excel%20Block/15-Cleaning-Text/README.md) | Repair spaces, spelling and numbers stored as text. |
| 16 | [Dates](Excel%20Block/16-Dates/README.md) | Calculate with days, months and years. |
| 17 | [Time and Working Days](Excel%20Block/17-Time-and-Working-Days/README.md) | Measure hours and count working days. |
| 18 | [Lookups](Excel%20Block/18-Lookups/README.md) | Find a value in one table and use it in another. |
| 19 | [Flexible Lookups](Excel%20Block/19-Flexible-Lookups/README.md) | Search in two directions, and with several conditions. |
| 20 | [Dynamic Arrays](Excel%20Block/20-Dynamic-Arrays/README.md) | Fill many cells with one formula. |
| 21 | [Data Validation](Excel%20Block/21-Data-Validation/README.md) | Stop wrong entries before they happen. |
| 22 | [Errors and Checking Formulas](Excel%20Block/22-Errors-and-Checking-Formulas/README.md) | Read every error, and find where it begins. |

</details>

### Analysis

<details>
<summary>Lessons 23 to 34, intermediate</summary>

| | Lesson | What it covers |
|---|---|---|
| 23 | [Asking Good Questions](Excel%20Block/23-Asking-Good-Questions/README.md) | Know what to look for before you calculate. |
| 24 | [Cleaning a Dataset](Excel%20Block/24-Cleaning-a-Dataset/README.md) | Make a messy table ready for work. |
| 25 | [PivotTables](Excel%20Block/25-PivotTables/README.md) | Summarise thousands of rows without a formula. |
| 26 | [PivotTable Calculations](Excel%20Block/26-PivotTable-Calculations/README.md) | Show shares, differences and running totals. |
| 27 | [PivotCharts, Slicers and Timelines](Excel%20Block/27-PivotCharts-Slicers-and-Timelines/README.md) | Build a report that people can click. |
| 28 | [Describing Data](Excel%20Block/28-Describing-Data/README.md) | Find the middle, the spread and the rank. |
| 29 | [Distributions and Relationships](Excel%20Block/29-Distributions-and-Relationships/README.md) | See the shape of your data, and what moves together. |
| 30 | [Choosing the Right Chart](Excel%20Block/30-Choosing-the-Right-Chart/README.md) | Match the chart to the question. |
| 31 | [Charts That Tell a Story](Excel%20Block/31-Charts-That-Tell-a-Story/README.md) | Lead the reader to the point. |
| 32 | [Trends and Forecasting](Excel%20Block/32-Trends-and-Forecasting/README.md) | Measure growth, and estimate what comes next. |
| 33 | [Business Metrics](Excel%20Block/33-Business-Metrics/README.md) | Calculate margins, budgets and other key numbers. |
| 34 | [What-If Analysis](Excel%20Block/34-What-If-Analysis/README.md) | Test ideas before you decide. |

</details>

### Professional Excel

<details>
<summary>Lessons 35 to 50, advanced</summary>

| | Lesson | What it covers |
|---|---|---|
| 35 | [Financial Functions](Excel%20Block/35-Financial-Functions/README.md) | Work with loans, savings and investments. |
| 36 | [LET and LAMBDA](Excel%20Block/36-LET-and-LAMBDA/README.md) | Name the parts of a formula, and write your own functions. |
| 37 | [Advanced Arrays](Excel%20Block/37-Advanced-Arrays/README.md) | Reshape and combine lists with formulas. |
| 38 | [Planning a Dashboard](Excel%20Block/38-Planning-a-Dashboard/README.md) | Choose what to show, and for whom. |
| 39 | [Building a Dashboard](Excel%20Block/39-Building-a-Dashboard/README.md) | Put the key numbers on one interactive page. |
| 40 | [Power Query: Get Data](Excel%20Block/40-Power-Query-Get-Data/README.md) | Bring data in, and refresh it with one click. |
| 41 | [Power Query: Transform](Excel%20Block/41-Power-Query-Transform/README.md) | Clean data once, and repeat the steps every month. |
| 42 | [Power Query: Combine](Excel%20Block/42-Power-Query-Combine/README.md) | Join tables and whole folders of files. |
| 43 | [The M Language](Excel%20Block/43-The-M-Language/README.md) | Read and change the code behind Power Query. |
| 44 | [Data Models](Excel%20Block/44-Data-Models/README.md) | Connect several tables without lookups. |
| 45 | [DAX Basics](Excel%20Block/45-DAX-Basics/README.md) | Write measures that work in every report. |
| 46 | [DAX Context and Time](Excel%20Block/46-DAX-Context-and-Time/README.md) | Understand what a measure counts, and compare periods. |
| 47 | [Recording Macros](Excel%20Block/47-Recording-Macros/README.md) | Record a task, and repeat it with one click. |
| 48 | [Writing VBA](Excel%20Block/48-Writing-VBA/README.md) | Program with variables, conditions and loops. |
| 49 | [Office Scripts and Power Automate](Excel%20Block/49-Office-Scripts-and-Power-Automate/README.md) | Automate workbooks on the web, on a schedule. |
| 50 | [Professional Workbooks](Excel%20Block/50-Professional-Workbooks/README.md) | Protect, test, document and hand over your work. |

</details>
<!-- end -->

## Projects

Each project has a starter workbook, results to compare and a solution. Try it yourself before you open the solution.

<!-- build: projects -->
| | Project | What you do | Level | After lesson |
|---|---|---|---|---|
| 1 | [Student Performance](Excel%20Block/51-Projects/01-Student-Performance/README.md) | Turn the marks of a class into averages, results and a chart. | Beginner | 10 |
| 2 | [Personal Finance Manager](Excel%20Block/51-Projects/02-Personal-Finance-Manager/README.md) | Track income and expenses, and compare them with a budget. | Beginner to Intermediate | 17 |
| 3 | [Inventory Management](Excel%20Block/51-Projects/03-Inventory-Management/README.md) | Know what to order, when, and from which supplier. | Intermediate | 22 |
| 4 | [Retail Sales Analysis](Excel%20Block/51-Projects/04-Retail-Sales-Analysis/README.md) | Find out where the sales come from, and what changed. | Intermediate | 27 |
| 5 | [HR Analytics](Excel%20Block/51-Projects/05-HR-Analytics/README.md) | Study a workforce: size, pay, and the people who leave. | Intermediate | 31 |
| 6 | [Marketing Campaigns](Excel%20Block/51-Projects/06-Marketing-Campaigns/README.md) | Compare campaigns by cost, conversion rate and ROI. | Intermediate | 33 |
| 7 | [Automated Data Pipeline](Excel%20Block/51-Projects/07-Automated-Data-Pipeline/README.md) | Join and clean monthly files with queries that you refresh with one click. | Advanced | 43 |
| 8 | [Sales Intelligence](Excel%20Block/51-Projects/08-Sales-Intelligence/README.md) | Build a data model with measures that answer many questions. | Advanced | 46 |
| 9 | [Automated Financial Report](Excel%20Block/51-Projects/09-Automated-Financial-Report/README.md) | Match two records of the same payments, and automate the report. | Advanced | 49 |
| 10 | [Complete Business Analysis](Excel%20Block/51-Projects/10-Complete-Business-Analysis/README.md) | Go from raw data to a recommendation for a manager. | Advanced | 50 |
<!-- end -->

## For quick revision

On the live site, use the search bar or the menu at the top. In a downloaded copy, open these files in your browser:

| Page | File |
|---|---|
| Cheat sheet: formulas, keys and steps on one page | `Excel Block/cheat-sheet.html` |
| Glossary: the words in short sentences | `Excel Block/glossary.html` |
| Business terms: the words that you meet at work, such as attrition, churn, margin and ROI | `Excel Block/business-terms.html` |
| Revise: search every topic, or test yourself | `Excel Block/revise.html` |

## What is in this repository

```
Learn_Excel/
├── index.html                  home page: lessons, progress and playground
├── README.md                   this guide
├── CONTRIBUTING.md             how to report a mistake or suggest a change
├── LICENSE
├── 404.html                    shown for a wrong address
├── assets/                     icon, portrait, preview and the pictures of this guide
├── Excel Block/                the course. Most files here are built from tools/
│   ├── cheat-sheet.html
│   ├── glossary.html
│   ├── business-terms.html     words from work, and how to keep them apart
│   ├── revise.html             search and test questions
│   ├── CURRICULUM.md           every topic, and where it is taught
│   ├── 18-Lookups/             one folder for each lesson
│   │   ├── index.html          the lesson
│   │   ├── README.md           a short summary
│   │   └── *.xlsx              starter and solution workbook
│   ├── 51-Projects/            data, starter files and solutions
│   ├── 52-Checkpoints/         mixed tasks after each part
│   ├── 53-Interview-Practice/  questions for analysts
│   ├── js/                     the practice sheet and the other programs of the pages
│   └── css/                    the design, for light and dark mode
└── tools/                      builds the course
    ├── build.cjs               makes all pages from the texts
    ├── content/                the texts of the lessons, projects and other pages
    └── tests/                  compare the course with real Excel
```

## How it is built

The site is plain HTML, CSS and JavaScript. It uses no framework, no library and no outside service, so it also works offline.

- **The practice sheet** is written for this course. It knows about 180 functions, not all of Excel.
- **The lessons** are text files in `tools/content/lessons`. A Node.js program turns them into pages and calculates every example. It stops if one is wrong.
- **The results are compared with real Excel:** formulas, practice sheets, workbooks, queries, DAX measures and macros. Office Scripts and a few VBA examples can't be compared automatically.

[tools/README.md](tools/README.md) explains the files, the commands and the format of a lesson.

## Questions

**Can I read the lessons on GitHub?** The README files give you a summary of each lesson. For the full lesson, open the live site.

**Can I skip lessons?** Yes, if you can answer the quiz at the end. Not sure where to begin? Try the checkpoint of a part. If it is easy, go to the next part.

**Can I use Google Sheets or LibreOffice?** For the basics, mostly yes. The steps and pictures are for Excel, and some later topics exist only there.

**My formula works in Excel, but not on the page. Why?** The practice sheet knows the functions of the course, and for some of them only the usual parts. Is it a function from a lesson? Then please [report it](https://github.com/adithyakumar-a4n/Learn_Excel/issues).

**Excel shows `#NAME?` in a solution. Why?** Your version doesn't know a newer function. See [What you need](#what-you-need).

**Is my data safe?** Your entries stay in your browser. Still, don't type passwords or private company data into a practice sheet.

**My progress is gone. Can you bring it back?** No, because it was only in your browser. With a saved file, you can load it again.

## Contributing

Corrections and improvements are welcome, also small ones such as a typo. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). You may use, change and share this material if you keep the copyright notice. The portrait photo of the creator is not included. The quotes on the home page belong to their authors.

Microsoft and Excel are trademarks of Microsoft. This course is independent and not connected with Microsoft.

## Creator

Created by Adithya Kumar, a Computer Science Engineering student specialising in AI and Machine Learning: [GitHub](https://github.com/adithyakumar-a4n), [LinkedIn](https://www.linkedin.com/in/adithyakumar07/).

If the course helps you, give the repository a star so that others can find it.
