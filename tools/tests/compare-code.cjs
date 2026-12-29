// Runs the VBA of the pages in real Excel and compares every cell. Run node tools/build.cjs first.
// Excel starts the commands through VBScript, so types are removed. Code that VBScript cannot read is named at the end.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const Engine = require("../../Excel Block/js/engine.js");
require("../../Excel Block/js/functions.js");
const { Host, run } = require("../../Excel Block/js/code.js");

const quote = (text) => `"${String(text).replace(/"/g, '""')}"`;
const toVbs = (code) => code
    .replace(/^Attribute.*$/gm, "").replace(/^\s*Option Explicit/gm, "")
    .replace(/\s+As\s+(New\s+)?\w+/g, "").replace(/\bNext \w+/g, "Next")
    .replace(/\bMsgBox\b|\bDebug\.Print\b/g, "Note").replace(/\bAfter:=/g, ", ").replace(/\w+:=/g, "")
    .replace(/(?<![.\w"])(Range|Cells|Rows|Columns|Worksheets|ActiveSheet|Selection|ActiveCell|ActiveWorkbook|WorksheetFunction)\b(?!")/g, "xl.$1")
    .replace(/(?<![.\w])Format\(/g, "xl.WorksheetFunction.Text(");
const unreadable = /On Error GoTo|Case Is|Case .+ To |Dim \w+\(.+ To/;

const jobs = [];
const skipped = [];
for (const { title, language, sources, sheets, tests } of JSON.parse(fs.readFileSync(path.join(__dirname, "../output/codes.json"), "utf8"))) {
    if (language !== "vba") continue;
    for (const source of sources) for (const test of tests) {
        if (unreadable.test(source)) { if (!skipped.includes(title)) skipped.push(title); continue; }
        const book = new Engine.Workbook();
        const looks = {};
        const cells = [];
        sheets.forEach(({ name, rows }, i) => {
            book.addSheet(name, Math.max(rows.length, 6) + 1, 8);
            looks[name] = new Map();
            const own = rows.flatMap((row, r) => row.map((input, c) => [r + 1, c + 1, input]));
            if (!i) for (const [place, input] of Object.entries(test)) { const { r, c } = Engine.fromA1(place); own.push([r, c, input]); }
            for (const [r, c, input] of own) if (input !== "") { book.set(name, r, c, input); cells.push([name, r, c, input]); }
        });
        book.recalculate();
        const host = new Host(book, looks, sheets[0].name);
        run("vba", source, host);
        book.recalculate();
        jobs.push({ title, source, names: sheets.map(({ name }) => name), cells, book, looks, log: host.log });
    }
}
const lines = [
    "Dim xl, book, sheet, cell, code", "Set xl = CreateObject(\"Excel.Application\")", "xl.DisplayAlerts = False", "Const xlUp = -4162", "Const xlDown = -4121", "Const xlToLeft = -4159", "Const xlToRight = -4161", "Const xlNone = -4142",
    "Sub Note(text)", "WScript.Echo \"N\" & vbTab & text", "End Sub",
];
jobs.forEach(({ source, names, cells }, i) => {
    lines.push("Set book = xl.Workbooks.Add(-4167)", ...names.flatMap((name, n) => [n ? "book.Worksheets.Add , book.Worksheets(book.Worksheets.Count)" : "", `book.Worksheets(${n + 1}).Name = ${quote(name)}`]), "book.Worksheets(1).Activate");
    for (const [name, r, c, input] of cells) lines.push(`book.Worksheets(${quote(name)}).Cells(${r}, ${c}).Formula2 = ${quote(input)}`);
    const code = toVbs(source);
    const main = [...code.matchAll(/^Sub (\w+)\(\s*\)/gm)][0][1];
    lines.push(`WScript.Echo "J" & vbTab & ${i}`, "code = \"\"", ...code.split(/\r?\n/).map((line) => `code = code & ${quote(line)} & vbLf`), "On Error Resume Next", "Err.Clear", "ExecuteGlobal code", main, "If Err.Number <> 0 Then WScript.Echo \"E\" & vbTab & Err.Description",
        "For Each sheet In book.Worksheets", "For Each cell In sheet.UsedRange.Cells", "If Not IsEmpty(cell.Value2) Or cell.Interior.ColorIndex <> -4142 Then", "If IsError(cell.Value2) Then", "WScript.Echo \"C\" & vbTab & sheet.Name & vbTab & cell.Row & vbTab & cell.Column & vbTab & cell.Text & vbTab & (cell.Interior.ColorIndex <> -4142)", "Else", "WScript.Echo \"C\" & vbTab & sheet.Name & vbTab & cell.Row & vbTab & cell.Column & vbTab & cell.Value2 & vbTab & (cell.Interior.ColorIndex <> -4142)", "End If", "End If", "Next", "Next", "book.Close False", "On Error GoTo 0");
});
// Each run is guarded, so that Excel is always closed at the end.
lines.push("xl.Quit");
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "code-"));
const file = path.join(folder, "run.vbs");
fs.writeFileSync(file, `\ufeff${lines.join("\r\n")}`, "utf16le");
let output;
try {
    output = execFileSync("cscript", ["//nologo", file], { timeout: 100000, stdio: ["ignore", "pipe", "pipe"] }).toString("latin1");
} catch (error) {
    console.log(error.stdout?.toString("latin1").slice(-300), error.stderr?.toString("latin1"));
    process.exit(1);
} finally {
    fs.rmSync(folder, { recursive: true });
}
let right = 0;
let wrong = 0;
const found = [];
for (const line of output.split(/\r?\n/)) {
    const [kind, ...rest] = line.split("\t");
    if (kind === "J") found.push({ cells: new Map(), log: [] });
    else if (kind === "C") found.at(-1).cells.set(rest.slice(0, 3).join(","), rest.slice(3));
    else if (kind === "E") found.at(-1).log.push(`error: ${rest.join(" ")}`);
    else if (kind === "N") found.at(-1).log.push(rest.join("\t"));
}
jobs.forEach(({ title, book, looks, log }, i) => {
    const say = (text) => { wrong++; console.log(`${title}: ${text}`); };
    const own = found[i];
    if (!own) return say("no result");
    for (const [name, { rows, cols }] of book.sheets) for (let r = 1; r <= rows; r++) for (let c = 1; c <= cols; c++) {
        const [value = "", fill = "False"] = own.cells.get([name, r, c].join(",")) ?? [];
        const mine = book.get(name, r, c) ?? "";
        const text = Engine.isErr(mine) ? mine.err : mine === true ? "True" : mine === false ? "False" : String(mine);
        const same = typeof mine === "number" && value !== "" ? Math.abs(mine - Number(value)) < 1e-7 : text === value;
        if (!same) say(`${name}!${Engine.toA1(r, c)}: Excel ${value}, page ${text}`);
        else if (Boolean(looks[name].get(`${r},${c}`)?.back) !== (fill !== "False" && fill !== "Falsch")) say(`${name}!${Engine.toA1(r, c)}: another colour`);
        else right++;
    }
    if (log.join("|") !== own.log.join("|")) say(`message: Excel ${own.log}, page ${log}`);
    else right++;
});
console.log(`${jobs.length} macro runs: ${right} results are the same in Excel, ${wrong} are different.${skipped.length ? ` Not compared: ${skipped.join("; ")}` : ""}`);
if (wrong) process.exit(1);
