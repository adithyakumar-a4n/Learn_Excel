// The lessons, learning paths and projects. A lesson is linked as soon as tools/lessons/NN.md exists.
const { existsSync } = require("node:fs");
const { join } = require("node:path");

const NEW = ["Microsoft 365.", "The main functions of this lesson need Microsoft 365 or a recent version of Excel. The sheets on this page work without it."];
const WINDOWS = ["Excel for Windows.", "Power Pivot needs Excel for Windows. The examples on this page work everywhere."];
const DESKTOP = ["Desktop Excel.", "Macros run in Excel for Windows and Mac, not in the browser. You can run the code on this page everywhere."];
const parts = [
    { name: "Foundations", level: "Beginner", about: "Learn how a workbook works, step by step.", lessons: [
        ["Getting Started", "Open Excel, look around and save your first workbook."],
        ["Entering and Editing Data", "Type, select, copy and fill cells quickly."],
        ["Rows, Columns and Sheets", "Arrange a workbook, and keep the headings in view."],
        ["Formatting", "Make a sheet easy to read with fonts, borders and colours."],
        ["Number Formats", "Show money, percentages and dates without changing the values."],
        ["Formulas", "Let Excel calculate, and know the order it uses."],
        ["Cell References", "Write one formula, copy it, and control which cells it uses."],
        ["Essential Functions", "Add, average, count and round with ready-made functions."],
        ["Sorting, Filtering and Tables", "Put data in order, and show only what you need."],
        ["First Charts", "Turn a small table into a clear picture."],
        ["Clean Workbooks and Printing", "Build sheets that other people understand, and print them well."],
    ] },
    { name: "Working with Data", level: "Intermediate", about: "Decide, count, clean and find.", lessons: [
        ["Making Decisions", "Give a different answer in a different situation."],
        ["Conditional Totals", "Add and count only the rows that fit."],
        ["Conditional Formatting", "Let the colours change with the data."],
        ["Text Functions", "Cut, join and search text."],
        ["Cleaning Text", "Repair spaces, spelling and numbers stored as text."],
        ["Dates", "Calculate with days, months and years."],
        ["Time and Working Days", "Measure hours and count working days."],
        ["Lookups", "Find a value in one table and use it in another."],
        ["Flexible Lookups", "Search in two directions, and with several conditions."],
        ["Dynamic Arrays", "Fill many cells with one formula.", NEW],
        ["Data Validation", "Stop wrong entries before they happen."],
        ["Errors and Checking Formulas", "Read every error, and find where it begins."],
    ] },
    { name: "Analysis", level: "Intermediate", about: "Turn data into answers.", lessons: [
        ["Asking Good Questions", "Know what to look for before you calculate."],
        ["Cleaning a Dataset", "Make a messy table ready for work."],
        ["PivotTables", "Summarise thousands of rows without a formula."],
        ["PivotTable Calculations", "Show shares, differences and running totals."],
        ["PivotCharts, Slicers and Timelines", "Build a report that people can click."],
        ["Describing Data", "Find the middle, the spread and the rank."],
        ["Distributions and Relationships", "See the shape of your data, and what moves together."],
        ["Choosing the Right Chart", "Match the chart to the question."],
        ["Charts That Tell a Story", "Lead the reader to the point."],
        ["Trends and Forecasting", "Measure growth, and estimate what comes next."],
        ["Business Metrics", "Calculate margins, budgets and other key numbers."],
        ["What-If Analysis", "Test ideas before you decide."],
    ] },
    { name: "Professional Excel", level: "Advanced", about: "Automate, model and report.", lessons: [
        ["Financial Functions", "Work with loans, savings and investments."],
        ["LET and LAMBDA", "Name the parts of a formula, and write your own functions.", NEW],
        ["Advanced Arrays", "Reshape and combine lists with formulas.", NEW],
        ["Planning a Dashboard", "Choose what to show, and for whom."],
        ["Building a Dashboard", "Put the key numbers on one interactive page."],
        ["Power Query: Get Data", "Bring data in, and refresh it with one click.", ["Excel for Windows.", "Power Query is complete on Windows. On a Mac, some sources are missing. The steps on this page work everywhere."]],
        ["Power Query: Transform", "Clean data once, and repeat the steps every month."],
        ["Power Query: Combine", "Join tables and whole folders of files."],
        ["The M Language", "Read and change the code behind Power Query."],
        ["Data Models", "Connect several tables without lookups.", WINDOWS],
        ["DAX Basics", "Write measures that work in every report.", WINDOWS],
        ["DAX Context and Time", "Understand what a measure counts, and compare periods.", WINDOWS],
        ["Recording Macros", "Record a task, and repeat it with one click.", DESKTOP],
        ["Writing VBA", "Program with variables, conditions and loops.", DESKTOP],
        ["Office Scripts and Power Automate", "Automate workbooks on the web, on a schedule.", ["A work or school account.", "Office Scripts need a suitable Microsoft 365 licence. For Personal and Family they are only a preview. You can follow every step on this page without one."]],
        ["Professional Workbooks", "Protect, test, document and hand over your work."],
    ] },
];

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
// Every path begins with lessons 0 to 10. The last text is the sentence in “Help me choose”.
const paths = [
    ["New data analyst", "From the first formula to a finished analysis.", [...range(11, 34), ...range(38, 42)], ["04", "05", "10"], "I want my first job with data."],
    ["Working data analyst", "For people who know lookups and PivotTables already.", [20, ...range(25, 32), ...range(36, 46)], ["07", "08"], "I already analyse data, and I want to do it faster."],
    ["Data engineer", "Clean, check, move and model data.", [15, 20, 21, 22, 24, ...range(40, 44), 50], ["07"], "I move, clean and check data between systems."],
    ["Business analyst", "Rules, totals, reports and decisions.", [11, 12, 13, 18, ...range(23, 27), ...range(30, 34), 38, 39], ["04", "06"], "I prepare numbers and reports for decisions."],
    ["Finance analyst", "Dates, budgets, loans, forecasts and reports.", [11, 12, 16, 17, 18, 19, 25, ...range(32, 35), ...range(47, 49)], ["02", "09"], "I work with budgets, invoices and loans."],
    ["Data scientist", "Explore and describe data before you model it elsewhere.", [20, 23, 24, ...range(28, 32), 40, 41, 50], ["05"], "I use statistics or Python, and need Excel beside it."],
    ["Operations analyst", "Stock, time, capacity and automation.", [11, 12, 16, 17, 18, 21, 24, 25, 32, 33, 38, 39, ...range(47, 49)], ["03"], "I plan stock, deliveries or working hours."],
    ["Excel power user", "Everything that saves time.", [...range(11, 22), 25, 26, 27, ...range(36, 50)], ["08", "09"], "I use Excel every day, and want everything that saves time."],
].map(([name, about, lessons, projects, fits]) => ({ name, about, fits, lessons: [...range(0, 10), ...lessons], projects }));

const projects = [
    ["Student Performance", "Turn the marks of a class into averages, results and a chart.", "Beginner", 10, [6, 7, 8, 9]],
    ["Personal Finance Manager", "Track income and expenses, and compare them with a budget.", "Beginner to Intermediate", 17, [11, 12, 13, 16]],
    ["Inventory Management", "Know what to order, when, and from which supplier.", "Intermediate", 22, [11, 12, 18, 21]],
    ["Retail Sales Analysis", "Find out where the sales come from, and what changed.", "Intermediate", 27, [18, 25, 26, 27]],
    ["HR Analytics", "Study a workforce: size, pay, and the people who leave.", "Intermediate", 31, [24, 25, 28, 31]],
    ["Marketing Campaigns", "Compare campaigns by cost, conversion and return.", "Intermediate", 33, [12, 30, 33]],
    ["Automated Data Pipeline", "Join and clean monthly files with queries that you refresh with one click.", "Advanced", 43, [40, 41, 42, 43]],
    ["Sales Intelligence", "Build a data model with measures that answer many questions.", "Advanced", 46, [44, 45, 46]],
    ["Automated Financial Report", "Match two records of the same payments, and automate the report.", "Advanced", 49, [18, 22, 47, 48, 49]],
    ["Complete Business Analysis", "Go from raw data to a recommendation for a manager.", "Advanced", 50, [23, 24, 25, 39]],
].map(([title, about, level, after, uses], i) => {
    const number = String(i + 1).padStart(2, "0");
    return { number, title, about, level, after, uses, folder: `${number}-${title.replace(/[^A-Za-z0-9]+/g, "-")}`, ready: existsSync(join(__dirname, "content/projects", `${number}.md`)) };
});

module.exports = { parts, paths, projects };
