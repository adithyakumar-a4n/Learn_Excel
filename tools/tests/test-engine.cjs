// Compares the practice sheet with the answers that real Excel gave. Run: node tools/tests/test-engine.cjs
const Engine = require("../../Excel Block/js/engine.js");
const { data, formulas } = require("./excel-cases.json");
const { version, answers } = require("./excel-answers.json");

// Excel itself stops XIRR after about eight digits.
const same = (a, b, formula) => (typeof a === "number" && typeof b === "number"
    ? Math.abs(a - b) <= (formula.includes("XIRR") ? 1e-7 : 1e-12) * Math.max(1, Math.abs(a))
    : a?.err || b?.err ? a?.err === b?.err : a === b);

let wrong = 0;
for (const [i, formula] of formulas.entries()) {
    const book = new Engine.Workbook();
    book.addSheet("Sheet1", 40, 12);
    data.forEach((row, r) => row.forEach((value, c) => {
        if (value === null || value === "") return;
        book.set("Sheet1", r + 1, c + 1, typeof value === "string" ? `'${value}` : value);
    }));
    book.set("Sheet1", 20, 11, formula);
    book.recalculate();
    const wanted = answers[i];
    const rows = wanted?.rows ?? [[wanted]];
    const area = book.lastTables.get("Sheet1!20,11")?.rows ?? [[0]];
    const found = rows.map((row, r) => row.map((_, c) => book.get("Sheet1", 20 + r, 11 + c)));
    const fits = rows.every((row, r) => row.every((value, c) => same(value, found[r][c], formula)))
        && area.length === rows.length && area[0].length === rows[0].length;
    if (!fits) {
        wrong += 1;
        console.log(`${formula}\n   Excel: ${JSON.stringify(rows)}\n   Here:  ${JSON.stringify(found)}`);
    }
}
console.log(`${formulas.length - wrong} of ${formulas.length} formulas agree with Excel ${version}.`);
process.exitCode = wrong ? 1 : 0;
