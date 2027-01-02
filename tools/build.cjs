// Builds the pages of the course from tools/lessons, tools/home.html and tools/course.cjs.
// Run: node tools/build.cjs     Then, after a change to a workbook: pwsh tools/make-workbooks.ps1
// Change the files in tools, not the finished pages: the next build writes those again.
const fs = require("node:fs");
const path = require("node:path");
const Engine = require("../Excel Block/js/engine.js");
const { parts: course, paths, projects } = require("./course.cjs");
const data = require("./data.cjs");
const Help = require("../Excel Block/js/help.js");
for (const [name, { args }] of Object.entries(Engine.FUNCTIONS)) {
    if (!Help.FUNCTIONS[name]) throw new Error(`help.js has no text for ${name}.`);
    for (const part of args) if (!Help.explain(name, part)) throw new Error(`help.js has no text for ${part} of ${name}.`);
}
const Pivot = require("../Excel Block/js/pivot.js");
const Query = require("../Excel Block/js/query.js");
const { toHtml, inline, escape } = require("./markdown.cjs");

const out = path.join(__dirname, "../Excel Block");
const content = path.join(__dirname, "content");
const output = path.join(__dirname, "output"); // for the tests. Git ignores it
fs.mkdirSync(output, { recursive: true });
const slug = (text) => text.toLowerCase().replace(/<[^>]*>|&\w+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Moves HTML to the right. The lines of a code block stay where they are, because their spaces are visible.
const indent = (text, spaces) => {
    let code = false;
    return text.trim().split("\n").map((row) => {
        const moved = row && !code ? " ".repeat(spaces) + row : row;
        code = row.lastIndexOf("<pre") > row.lastIndexOf("</pre>") || (code && !row.includes("</pre>"));
        return moved;
    }).join("\n");
};

const lessons = [];
for (const part of course) for (const [title, about, needs] of part.lessons) {
    const number = String(lessons.length).padStart(2, "0");
    lessons.push({
        number, title, about, needs, part: part.name, level: part.level,
        folder: `${number}-${title.replace(/[^A-Za-z0-9]+/g, "-")}`,
        ready: fs.existsSync(path.join(content, "lessons", `${number}.md`)),
    });
}
const ready = lessons.filter((lesson) => lesson.ready);

const states = []; // every sheet of the pages, for compare-sheets.ps1

// "Van | 20 | =B2*2" becomes one row of cells.
const readRows = (text) => text.trim().split("\n").map((row) => row.split("|").map((cell) => cell.trim().replaceAll("·", " ")));

function readSheets(sheets) {
    const book = new Engine.Workbook();
    const list = Object.entries(sheets).map(([name, sheet]) => {
        let rows = readRows(sheet.rows);
        // "@large" alone, or below a line of titles that adds columns for the learner
        const titles = rows.length === 2 && rows[1][0].startsWith("@") && rows.shift();
        const shared = /^@(\w+)$/.exec(rows[0][0])?.[1];
        if (shared) {
            if (!data[shared]) throw new Error(`No data called ${shared}`);
            const { fields, rows: records } = data[shared];
            const date = fields.indexOf("Date");
            rows = [fields, ...records.map((record) => record.map((value, i) => (i === date ? Engine.format(value, "yyyy-mm-dd") : String(value))))];
            if (titles) rows[0] = titles;
            const last = rows.length;
            sheet = { ...sheet, formats: Object.fromEntries(fields.flatMap((field, i) => {
                const code = i === date ? "d mmm yyyy" : ["Price", "Amount", "Cost", "Salary", "Paid", "Target", "Income"].includes(field) ? "₹#,##0" : null;
                const column = Engine.toA1(1, i + 1).replace("1", "");
                return code ? [[`${column}2:${column}${last}`, code]] : [];
            }).concat(Object.entries(sheet.formats ?? {}))) };
        }
        const width = Math.max(...rows.map((row) => row.length));
        for (const row of rows) while (row.length < width) row.push("");
        const formats = {};
        for (const [range, code] of Object.entries(sheet.formats ?? {})) for (const { r, c } of Engine.cellsOf(range)) formats[`${r},${c}`] = code;
        book.addSheet(name, sheet.size?.[0] ?? rows.length, sheet.size?.[1] ?? width);
        rows.forEach((row, r) => row.forEach((input, c) => book.set(name, r + 1, c + 1, input)));
        const bold = new Set((sheet.bold ?? []).flatMap((range) => Engine.cellsOf(range).map(({ r, c }) => `${r},${c}`)));
        return { name, rows, width, formats, bold, size: sheet.size };
    });
    return { book, list };
}

// A practice sheet. The table inside also works without JavaScript.
const codes = []; // the macros and scripts, for the comparison with real Excel
function xl({ title, sheets, names = {}, arrays, tools = "steps", start, sheet, actions, task, copyRight, extra }) {
    const { book, list } = readSheets(sheets);
    for (const [name, target] of Object.entries(names)) book.setName(name, target);
    for (const { sheet: own, range, formula } of arrays ?? []) book.setArray(own, range, formula);
    book.recalculate();
    // A button must not write to, or select, a cell that the sheet does not have.
    for (const { label, set, select } of actions ?? []) for (const key of [...Object.keys(set), ...(select ? [select] : [])]) {
        const [range, name = sheet ?? list[0].name] = key.split("!").reverse();
        const { rows, cols } = book.sheets.get(name);
        if (Engine.cellsOf(range).some(({ r, c }) => r > rows || c > cols)) throw new Error(`${title}: the button “${label}” uses ${key}, which is outside the sheet`);
    }
    const lookOf = (name, r, c) => list.find((item) => item.name === name)?.formats[`${r},${c}`];
    states.push({ page: current, title, names, arrays, sheets: list.map(({ name, rows }) => ({ name, rows })), sets: [{}, ...(actions ?? []).map(({ set }) => set), ...(task?.answer ? [task, ...task.tests].map((set, i) => ({ ...(i ? set : {}), answer: [task.target, task.answer, task.sheet] })) : [])], sheet });
    if (extra?.code) codes.push({ title: `${current}: ${title}`, language: extra.code.language, sources: [extra.code.text, extra.answerCode].filter(Boolean), sheets: list.map(({ name, rows }) => ({ name, rows })), tests: extra.codeTests ?? [{}] });
    const tables = list.map(({ name, rows, formats, bold, size }) => {
        const body = rows.map((row, r) => `<tr>${row.map((input, c) => {
            const key = `${r + 1},${c + 1}`;
            const shown = Engine.format(book.get(name, r + 1, c + 1), formats[key] || Engine.autoFormat(book, name, r + 1, c + 1, lookOf));
            const tag = (r === 0 && input) || bold.has(key) ? "th" : "td";
            const own = shown === input ? "" : ` data-input="${escape(input)}"`;
            return `<${tag}${own}${formats[key] ? ` data-format="${escape(formats[key])}"` : ""}>${escape(shown)}</${tag}>`;
        }).join("")}</tr>`).join("\n");
        const shape = size ? ` data-rows="${size[0]}" data-cols="${size[1]}"` : "";
        return `<div class="scroll">\n<table data-name="${escape(name)}"${shape}>\n${list.length > 1 ? `<caption>${escape(name)}</caption>\n` : ""}${body}\n</table>\n</div>`;
    });
    const options = { ...(Object.keys(names).length ? { names } : {}), sheet, arrays, actions, task, copyRight, ...extra };
    const json = JSON.stringify(options).replace(/</g, "\\u003c");
    return [
        `<figure class="xl${task ? " xl-task" : ""}" data-tools="${tools}"${start ? ` data-start="${start}"` : ""}>`,
        `<figcaption>${title}</figcaption>`,
        ...tables,
        extra?.code ? `<pre class="code-plain"><code>${escape(extra.code.text)}</code></pre>` : "",
        json === "{}" ? "" : `<script type="application/json">${json}</script>`,
        "</figure>",
    ].filter(Boolean).join("\n");
}

const table = (head, ...rows) => `<div class="scroll">\n<table>\n<thead>\n<tr>${head.map((cell) => `<th scope="col">${cell}</th>`).join("")}</tr>\n</thead>\n<tbody>\n${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("\n")}\n</tbody>\n</table>\n</div>`;

const books = []; // the workbooks that make-workbooks.ps1 creates with Excel
let current = ""; // the folder of the page that is being built

// The box with the files for the visitor's own Excel, and the values to compare.
function workbook({ name, sheets, names = {}, answers, checks, steps, extra, files, compare }) {
    const { book, list: parts } = readSheets(sheets);
    // Longer code of a step, such as a query, comes from a file.
    for (const op of [...(extra.start ?? []), ...(extra.solution ?? [])]) if (op.file) op.m = fs.readFileSync(path.join(content, "files", op.file), "utf8");
    for (const [label, target] of Object.entries(names)) book.setName(label, target);
    const first = parts[0].name;
    const cells = [];
    const areas = [];
    for (const [key, formula] of Object.entries(answers)) {
        const [range, sheet = first] = key.split("!").reverse();
        const [top] = Engine.cellsOf(range);
        const last = Engine.cellsOf(range).at(-1);
        areas.push({ sheet, range, formula, first: cells.length, rows: last.r - top.r + 1, cols: last.c - top.c + 1 });
        for (const { r, c } of Engine.cellsOf(range)) {
            const input = Engine.shift(formula, r - top.r, c - top.c);
            const { rows, cols } = book.sheets.get(sheet) ?? (() => { throw new Error(`No sheet ${sheet}`); })();
            if (r > rows || c > cols) Object.assign(book.sheets.get(sheet), { rows: Math.max(rows, r), cols: Math.max(cols, c) });
            book.set(sheet, r, c, input);
            cells.push({ sheet, cell: Engine.toA1(r, c), formula: input });
        }
    }
    book.recalculate();
    for (const cell of cells) {
        const { r, c } = Engine.fromA1(cell.cell);
        cell.value = book.get(cell.sheet, r, c);
        if (Engine.isErr(cell.value)) cell.value = cell.value.err;
    }
    for (const area of areas) area.values = cells.slice(area.first, area.first + area.rows * area.cols).map(({ value }) => value);
    books.push({
        file: `${current}/${name}`, names, answers: areas, ...extra,
        sheets: parts.map(({ name: label, rows, formats, bold }) => ({
            name: label, rows,
            bold: [...bold].map((key) => Engine.toA1(...key.split(",").map(Number))),
            formats: Object.entries(ranges(formats)),
        })),
    });
    const shown = checks.map(([key, formula, code]) => {
        let value;
        let what = key;
        let format = { "₹": "₹#,##0", "₹2": "₹#,##0.00", "%": "0%", "%1": "0.0%", ",": "#,##0" }[code] ?? code;
        if (formula) value = Engine.calculate(book, first, 1, 1, formula);
        else {
            const [place, sheet = first] = key.split("!").reverse();
            const { r, c } = Engine.fromA1(place);
            value = book.get(sheet, r, c);
            format = parts.find((part) => part.name === sheet).formats[`${r},${c}`];
            what = parts.length > 1 ? `\`${place}\` on the sheet ${sheet}` : `\`${place}\``;
        }
        if (Array.isArray(value)) [[value]] = value;
        if (Engine.isErr(value) || value === null) throw new Error(`${name}: the check ${key} gives ${value?.err ?? "nothing"}`);
        return { what: inline(what), value, text: Engine.format(value, format) };
    });
    for (const [file, from] of files) {
        fs.mkdirSync(path.join(out, current), { recursive: true });
        fs.writeFileSync(path.join(out, current, file), data.files[from ?? file]?.() ?? fs.readFileSync(path.join(content, "files", from ?? file)));
    }
    current && (extras[current] = { name, yellow: areas.length > 0, files: files.map(([file]) => file) });
    return `<div class="workbook">
<p class="files"><a href="${name}-starter.xlsx" download>Download the starter workbook</a> <a href="${name}-solution.xlsx" download>Download the solution</a>${files.map(([file]) => ` <a href="${file}" download>${file}</a>`).join("")}</p>
<ol>
${steps.map((step) => `<li>${step}</li>`).join("\n")}
</ol>
${compare ? "" : `${shown.length ? `<p>Your values should be:</p>
${table(["Where", "Value"], ...shown.map(({ what, text }) => [what, escape(text)]))}\n` : ""}`}</div>${compare ? `
<div class="checkpoints">
<p><strong>Compare your results</strong></p>
${shown.map(({ what, value, text }) => `<label>${what} <input type="text" autocomplete="off" ${typeof value === "number" ? `data-answer="${value}" data-near="${text.includes("%") ? 0.0006 : text.includes(".") ? 0.006 : 0.6}"` : `data-text="${escape(value)}"`}></label>`).join("\n")}
<details>
<summary>Show the results</summary>
${table(["Result", "Value"], ...shown.map(({ what, text }) => [what, escape(text)]))}
</details>
</div>` : ""}`;
}
const extras = {};

// { "2,3": code, "3,3": code } becomes { "C2:C3": code }
function ranges(formats) {
    const result = {};
    const rest = new Map(Object.entries(formats));
    for (const [key, code] of rest) {
        const [r, c] = key.split(",").map(Number);
        let end = r;
        while (rest.get(`${end + 1},${c}`) === code) rest.delete(`${++end},${c}`);
        result[`${Engine.toA1(r, c)}:${Engine.toA1(end, c)}`] = code;
    }
    return result;
}

const measures = new Map();
function pivot(title, source, config) {
    if (!data[source]) throw new Error(`No data called ${source}`);
    const full = { data: data[source], ...config };
    // The results of all measures in several groupings, for the comparison with the real DAX engine
    if (config.measures && !measures.has(JSON.stringify(config.measures))) {
        const groups = [[], ["City"], ["Category"], ["Year"], ["Quarter"], ["Month"], ["City", "Quarter"], ["Category", "Year"]];
        measures.set(JSON.stringify(config.measures), { page: current, measures: config.measures.map(({ name, dax }) => [name, dax]), groups: groups.map((fields) => ({
            fields, rows: (({ lines, grid }) => lines.flatMap((line, r) => (fields.length && line.total ? [] : [{ key: line.key ?? [], values: grid[r].map(({ result }) => result) }])))(Pivot.compute(full, { rows: fields, values: config.measures.map(({ name }) => ({ measure: name })) })),
        })) });
    }
    return `<figure class="pivot">
<figcaption>${title}</figcaption>
<div class="pivot-result">
${Pivot.toHtml(full, config.setup)}
</div>
<script type="application/json">${JSON.stringify(full).replace(/</g, "\\u003c")}</script>
</figure>`;
}

// A small Power Query. The table without JavaScript is the result of the first steps.
const queries = [];
function typedTable([head, ...rows]) {
    const read = (text) => (text === "" || text === "null" ? null : /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : /^\d{4}-\d\d-\d\d$/.test(text) ? Engine.readDate(text).value : text);
    const kindOf = (texts) => (texts.every((text) => /^-?\d+(\.\d+)?$/.test(text)) ? "number" : texts.every((text) => /^\d{4}-\d\d-\d\d$/.test(text)) ? "date" : "text");
    const columns = head.map((name, i) => ({ name, type: kindOf(rows.map((row) => row[i]).filter((text) => text && text !== "null")) }));
    return { columns, rows: rows.map((row) => columns.map(({ type }, i) => (type === "text" && read(row[i] ?? "") !== null ? row[i] : read(row[i] ?? "")))) };
}
function query(title, { source, typed, add, steps, task, others, tables }) {
    const file = (text) => {
        const [name, count] = text.split(" | ").map((part) => part.trim());
        if (!data.files[name]) throw new Error(`No file ${name}`);
        const lines = data.files[name]().trim().split("\r\n").map((line) => line.split(","));
        return count ? lines.slice(0, Number(count)) : lines;
    };
    const raw = (lines) => ({ columns: lines[0].map((_, i) => ({ name: `Column${i + 1}`, type: "text" })), rows: lines });
    const named = Object.fromEntries([...Object.entries(others).map(([name, text]) => [name, typedTable(file(text))]), ...tables.slice(source ? 0 : 1).map(([name, rows]) => [name, typedTable(rows)])]);
    const start = source ? (typed ? typedTable(file(source)) : raw(file(source))) : typedTable(tables[0][1]);
    const config = { source: start, others: named, steps, add, task };
    const states = Query.run(config, steps);
    for (const [part, list] of [["steps", steps], ["task", task?.steps]]) {
        if (!list?.length) continue;
        const all = Query.run(config, list);
        const failed = all.find((state) => state.failed);
        if (failed) throw new Error(`${title}: ${failed.name}: ${failed.failed}`);
        const inM = ({ columns, rows }) => `#table(type table [${columns.map(({ name, type }) => `#"${name}" = ${type === "any" ? "any" : `nullable ${type}`}`).join(", ")}], {${rows.map((row) => `{${row.map((value, i) => (value !== null && columns[i].type === "date" ? `Date.From(${value})` : Query.quote(value))).join(", ")}}`).join(", ")}})`;
        const before = Object.entries(named).map(([name, table]) => `${Query.id(name)} = ${inM(table)}, `).join("");
        const { table } = all.at(-1);
        queries.push({ page: current, title, part, m: Query.program(all, inM(start)).replace("let\n", `let ${before}\n`), columns: table.columns.map(({ name }) => name), rows: table.rows.map((row) => row.map((value) => (Query.isError(value) ? null : value))) });
    }
    return `<figure class="query">
<figcaption>${title}</figcaption>
<div class="query-table">
${Query.toHtml(states.at(-1).table)}
</div>
<script type="application/json">${JSON.stringify(config).replace(/</g, "\\u003c")}</script>
</figure>`;
}

const SCRIPTS = ["progress", "engine", "functions", "help", "sheet", "extras", "charts", "pivot", "query", "code", "widgets"];
// The home page is index.html in the main folder. All other pages are in "Excel Block".
const LINKS = [["../index.html", "Learn Excel"], ["../index.html#playground", "Playground"], ["51-Projects/index.html", "Projects"], ["cheat-sheet.html", "Cheat sheet"], ["glossary.html", "Glossary"], ["business-terms.html", "Business terms"], ["revise.html", "Revise"]];
const lessonLink = (up) => (number) => {
    const lesson = lessons[Number(number)];
    if (!lesson) throw new Error(`No lesson ${number}`);
    return `<a href="${up}${lesson.folder}/index.html">${lesson.title}</a>`;
};
const tidy = (html) => indent(html.replace(/<h3>(.*?)<\/h3>/g, (_, text) => `<h3 id="${slug(text)}">${text}</h3>`), 12);

// The frame of every page except the home page
const SITE = "https://adithyakumar-a4n.github.io/";
const more = (title) => `        <p class="foot-note">Found a mistake? <a href="https://github.com/adithyakumar-a4n/Learn_Excel/issues/new?title=${encodeURIComponent(`Mistake in: ${title}`)}">Report it on GitHub</a>. Other free courses: <a href="${SITE}Learn_Web_Development/">Learn Web Development</a> and <a href="${SITE}Learn_Python/">Learn Python</a>.</p>\n`;
const known = Object.keys(Engine.parts.FUNCTIONS).length;
function shell({ title, about, up, here, before = "", main, after = "", scripts = SCRIPTS, id = "", kind = "lesson" }) {
    const live = /<figure class="xl/.test(main);
    const end = after.includes("</footer>") ? after.replace("    </footer>", () => `${more(title)}    </footer>`) : `\n    <footer>\n${more(title)}    </footer>\n${after}`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${escape(about)}">
    <title>${escape(title)} | Learn Excel</title>
    <meta property="og:type" content="article">
    <meta property="og:url" content="%PAGE%">
    <meta property="og:title" content="${escape(title)} | Learn Excel">
    <meta property="og:description" content="${escape(about)}">
    <meta property="og:image" content="${SITE}Learn_Excel/assets/preview.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="A green Excel sheet with the words Learn Excel in the selected cell">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="${up}../assets/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="${up}css/lesson.css">
    <link rel="stylesheet" href="${up}css/sheet.css">
    <link rel="stylesheet" href="${up}css/dark-lesson.css">
    <script src="${up}js/theme.js"></script>
    <script src="${up}js/search.js" defer></script>
${scripts.map((name) => `    <script src="${up}js/${name}.js" defer></script>`).join("\n")}
</head>
<body>
    <a class="skip" href="#content">Skip to the content</a>

    <header>
        <div class="tools">
            <form class="search-bar" role="search">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                <input type="search" placeholder="Search" aria-label="Search any topic, term or function" title="Alt + Q" autocomplete="off" spellcheck="false" enterkeyhint="go">
                <kbd aria-hidden="true">Alt + Q</kbd>
            </form>
        </div>
        <nav class="course" aria-label="Course">
${LINKS.map(([href, text]) => `            <a href="${up}${href}"${href === here ? ' aria-current="page"' : ""}>${text}</a>`).join("\n")}
        </nav>
${before}    </header>

    <main id="content"${id && ` data-lesson-id="${id}" data-kind="${kind}"`}>
${live ? `        <noscript><p class="needs"><strong>JavaScript is off.</strong> You can read this page, but the sheets show only their values. Turn JavaScript on to calculate, use the buttons and check your answers.</p></noscript>
` : ""}${main}
${live ? `        <p class="limits">The sheets on this page are for practice. They know ${known} functions, not all of Excel.</p>
` : ""}    </main>
${end}</body>
</html>
`;
}

const sectionsOf = (sections) => sections.map(({ title, id, html }) => `        <section>\n            <h2 id="${id}">${title}</h2>\n${tidy(html)}\n        </section>`).join("\n\n");
const contents = (sections) => `        <details class="toc">
            <summary>On this page</summary>
            <ul>
${sections.map(({ title, id }) => `                <li><a href="#${id}">${title}</a></li>`).join("\n")}
            </ul>
        </details>`;
function read(file, up) {
    const lines = fs.readFileSync(path.join(content, file), "utf8").replace(/\r/g, "").split("\n");
    try {
        const { html, sections, quiz } = toHtml(lines, { xl, table, workbook, pivot, query, link: lessonLink(up) });
        // One line of text after a task explains this task. It belongs under the title, not under the sheet.
        const explain = (body) => body.replace(/(<figcaption>Task\b.*?<\/figcaption>)((?:(?!<figcaption>)[^])*?<\/figure>)\n(<p>.*<\/p>)(?=\n<(?:figure|details|div class="choice)|$)/g, "$1\n$3$2");
        return { intro: html, quiz, sections: sections.map(([title, body]) => ({ title, id: slug(title), html: explain(body) })) };
    } catch (problem) {
        problem.message = `${file}: ${problem.message}`;
        throw problem;
    }
}
const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
    fs.writeFileSync(path.join(out, file), text.replace("%PAGE%", () => `${SITE}Learn_Excel/Excel%20Block/${encodeURI(file)}`));
};
const readme = (goals) => goals.map((goal) => `- ${goal}`).join("\n");
// The files of a folder, and what to do with each kind.
const KINDS = {
    csv: "data to import with Power Query",
    bas: "a VBA module. In the Visual Basic editor, choose **File → Import File**",
    ts: "an Office Script. Copy the code into the Code Editor of Excel",
    xlsx: "an extra workbook to practise with",
};
const filesOf = (folder) => {
    const own = extras[folder];
    if (!own) return "";
    return `\n## Files\n\n${[
        `[Starter workbook](${own.name}-starter.xlsx): begin here${own.yellow ? ". The yellow cells are for you" : ", and follow the steps on the page"}`,
        `[Solution workbook](${own.name}-solution.xlsx): compare it when you are done`,
        ...own.files.map((file) => `[${file}](${file})${KINDS[file.split(".").pop()] ? `: ${KINDS[file.split(".").pop()]}` : ""}`),
    ].map((item) => `- ${item}`).join("\n")}\n`;
};
// The last line of a README: the one before, the list, and the one after.
const footer = (before, [all, link], after) => `\n---\n\n${[before && `[← ${before.title}](../${before.folder.split("/").pop()}/README.md)`, `[${all}](${link})`, after && `[${after.title} →](../${after.folder.split("/").pop()}/README.md)`].filter(Boolean).join(" · ")}\n`;
const plain = (html) => html.replace(/<\/?code>/g, "`").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

// A checkpoint after each part: mixed tasks that do not say which function to use
const checkpoints = course.map(({ name, lessons: own }, i) => ({
    number: i + 1, part: name, title: `Checkpoint: ${name}`, about: "Mixed tasks that don't tell you which function to use.",
    id: `Checkpoint-${i + 1}`, folder: `52-Checkpoints/${String(i + 1).padStart(2, "0")}-${name.replace(/[^A-Za-z0-9]+/g, "-")}`,
    after: lessons.filter((lesson) => lesson.part === name).at(-1),
}));

const topics = []; // for the revision page
const passages = []; // every section of the lessons, to find where a function is explained
const countTasks = (sections) => sections.reduce((sum, { html }) => sum + (html.match(/<figcaption>Task\b/g) ?? []).length, 0);
const idOf = (lesson) => lesson.folder.replace(/^\d+-/, ""); // progress is saved under this name
function page(lesson) {
    current = lesson.folder;
    const { sections, quiz } = read(`lessons/${lesson.number}.md`, "../");
    const i = ready.indexOf(lesson);
    lesson.tasks = countTasks(sections);
    if (!lesson.tasks) throw new Error(`${lesson.folder} has no task`);
    const [before, after] = [ready[i - 1], ready[i + 1]];
    const last = i === ready.length - 1;
    const pager = (place) => `        <nav class="pager" aria-label="Previous and next lesson, ${place}">
${[
        before && `            <a rel="prev" href="../${before.folder}/index.html">← Previous: ${before.title}</a>`,
        `            <a href="../../index.html#lessons">All lessons</a>`,
        after && `            <a rel="next" href="../${after.folder}/index.html">Next: ${after.title} →</a>`,
        last && `            <a rel="next" href="../51-Projects/index.html">Next: Projects →</a>`,
    ].filter(Boolean).join("\n")}
        </nav>`;
    const ownProjects = projects.filter((project) => project.after === Number(lesson.number));
    write(`${lesson.folder}/index.html`, shell({
        title: lesson.title, about: lesson.about, up: "../", id: idOf(lesson),
        before: `        <details class="menu">
            <summary>Jump to a lesson</summary>
            <ol start="0">
${ready.map((item) => `                <li value="${Number(item.number)}"><a href="../${item.folder}/index.html"${item === lesson ? ' aria-current="page"' : ""}>${item.title}</a></li>`).join("\n")}
            </ol>
        </details>
${pager("top")}
`,
        main: `        <p class="meta">Lesson ${Number(lesson.number)} of ${lessons.length - 1} · ${lesson.part} · ${lesson.level}</p>
        <h1>${lesson.title}</h1>
        <p class="lead">${lesson.about}</p>
${lesson.needs ? `        <p class="needs"><strong>${lesson.needs[0]}</strong> ${lesson.needs[1]}</p>\n` : ""}
${contents(sections)}

${sectionsOf(sections)}
${ownProjects.map((project) => `
        <p class="needs"><strong>Ready for a project.</strong> You now know enough for <a href="../51-Projects/${project.folder}/index.html">${project.title}</a>.</p>`).join("")}
${checkpoints.filter((checkpoint) => checkpoint.after === lesson).map((checkpoint) => `
        <p class="needs"><strong>The last lesson of this part.</strong> Test what you can do now in the <a href="../${checkpoint.folder}/index.html">checkpoint</a>.</p>`).join("")}`,
        after: `
    <footer>
${pager("bottom")}
    </footer>
`,
    }));
    const skip = new Set(["What you will learn", "Common mistakes", "Practice", "In your Excel", "Quiz", "Recap", "In depth"]);
    const goals = /<ul>([^]*?)<\/ul>/.exec(sections[0].html)[1].match(/<li>.*?<\/li>/g).map((goal) => goal.replace(/<\/?code>/g, "`").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"'));
    write(`${lesson.folder}/README.md`, `# ${Number(lesson.number)}. ${lesson.title}

${lesson.about}

**Level:** ${lesson.part}, ${lesson.level}
${lesson.needs ? `\n**In your Excel:** ${lesson.needs[1].replace("this page", "the lesson page")}\n` : ""}
**Read the lesson:** open [index.html](index.html) in your browser.

## What you will learn

${readme(goals)}

## In this lesson

${readme(sections.filter(({ title }) => !skip.has(title)).map(({ title }) => plain(title)))}

**To practise:** ${lesson.tasks} ${lesson.tasks === 1 ? "task that the page checks" : "tasks that the page checks"}${quiz.length ? `, and ${quiz.length} quiz questions with answers` : ""}.
${filesOf(lesson.folder)}${footer(lessons[Number(lesson.number) - 1], ["All lessons", "../README.md"], lessons[Number(lesson.number) + 1])}`);
    passages.push(...sections.map(({ title, id, html }) => ({ lesson, id, title: plain(title), html, own: !skip.has(title) })));
    topics.push({
        lesson: Number(lesson.number), title: lesson.title, part: lesson.part, href: `${lesson.folder}/index.html`,
        sections: sections.flatMap(({ title, id, html }) => [...(skip.has(title) ? [] : [[title.replace(/<[^>]+>/g, ""), id]]), ...[...html.matchAll(/<h3>(.*?)<\/h3>/g)].map(([, text]) => [text.replace(/<[^>]+>/g, ""), slug(text)])]),
        recap: sections.find(({ title }) => title === "Recap")?.html ?? "",
        words: [...new Set(sections.flatMap(({ html }) => [...html.matchAll(/<code>([A-Z][A-Z.]{2,})\b/g)].map(([, name]) => name)))].join(" "),
        quiz: quiz.map((pair) => pair.map((text) => inline(text, lessonLink("")))),
    });
}
ready.forEach(page);

// Checkpoints and interview practice
for (const checkpoint of checkpoints) {
    current = checkpoint.folder;
    const { sections } = read(`checkpoints/${checkpoint.number}.md`, "../../");
    checkpoint.tasks = countTasks(sections);
    const next = lessons[Number(checkpoint.after.number) + 1];
    const pager = (place) => `        <nav class="pager" aria-label="Previous and next page, ${place}">
            <a rel="prev" href="../../${checkpoint.after.folder}/index.html">← Previous: ${checkpoint.after.title}</a>
            <a href="../../../index.html#lessons">All lessons</a>
            <a rel="next" href="../../${next ? next.folder : "51-Projects"}/index.html">Next: ${next ? next.title : "Projects"} →</a>
        </nav>`;
    write(`${current}/index.html`, shell({
        title: checkpoint.title, about: checkpoint.about, up: "../../", id: checkpoint.id, kind: "checkpoint", before: `${pager("top")}\n`,
        main: `        <p class="meta">After lesson ${Number(checkpoint.after.number)} · ${checkpoint.part}</p>
        <h1>${checkpoint.title}</h1>
        <p class="lead">${checkpoint.tasks} mixed tasks. They don't tell you which function to use, because nobody will at work.</p>
        <p>Every way with the right result counts. Use a hint only when you are stuck: the first one helps you think, and the last one names the function.</p>

${sectionsOf(sections)}`,
        after: `\n    <footer>\n${pager("bottom")}\n    </footer>\n`,
    }));
    write(`${current}/README.md`, `# ${checkpoint.title}\n\n${checkpoint.tasks} mixed tasks. They don't tell you which function to use.\n\n**After lesson:** ${Number(checkpoint.after.number)}. ${checkpoint.after.title}\n\n**Try it:** open [index.html](index.html) in your browser.\n\n## How to use it\n\n1. Solve each task without a hint first.\n2. If you are stuck, open the hints. The last one usually names the function.\n3. The list at the end shows which lesson to read again.\n${footer(checkpoints[checkpoint.number - 2], ["All checkpoints", "../README.md"], checkpoints[checkpoint.number])}`);
}
write("52-Checkpoints/README.md", `# Checkpoints\n\nMixed tasks after each part. They don't tell you which function to use, because nobody will at work.\n\n| | Checkpoint | Tasks | After lesson |\n|---|---|---|---|\n${checkpoints.map(({ number, part, folder, tasks, after }) => `| ${number} | [${part}](${folder.split("/").pop()}/README.md) | ${tasks} | ${Number(after.number)}. ${after.title} |`).join("\n")}\n\n---\n\n[All lessons](../README.md)\n`);
current = "53-Interview-Practice";
const interview = { id: "Interview-Practice", folder: current };
{
    const { sections } = read("interview.md", "../");
    interview.tasks = countTasks(sections);
    const about = `${interview.tasks} common Excel questions for analysts, solved on sheets in the page.`;
    write(`${current}/index.html`, shell({
        title: "Interview practice", about, up: "../", id: interview.id, kind: "practice",
        main: `        <h1>Interview practice</h1>
        <p class="lead">${about}</p>

${contents(sections)}

${sectionsOf(sections)}`,
    }));
    write(`${current}/README.md`, `# Interview practice\n\n${about} Every question has a short answer that you could give aloud.\n\n**Try it:** open [index.html](index.html) in your browser.\n\n## How to use it\n\n1. Read the question and solve it without a hint. Say aloud what you do.\n2. Open "Explain it" and compare.\n3. Repeat the questions you could not explain on another day.\n\n## Topics\n\n${readme(sections.filter(({ html }) => html.includes("<figcaption>Task")).map(({ title }) => plain(title)))}\n\n---\n\n[All lessons](../README.md)\n`);
}

// Projects
for (const [i, project] of projects.entries()) {
    if (!project.ready) continue;
    current = `51-Projects/${project.folder}`;
    const { intro, sections } = read(`projects/${project.number}.md`, "../../");
    const near = [projects[i - 1], projects[i + 1]].map((other) => other?.ready && other);
    const pager = (place) => `        <nav class="pager" aria-label="Previous and next project, ${place}">
${[near[0] && `            <a rel="prev" href="../${near[0].folder}/index.html">← Previous: ${near[0].title}</a>`, `            <a href="../index.html">All projects</a>`, near[1] && `            <a rel="next" href="../${near[1].folder}/index.html">Next: ${near[1].title} →</a>`].filter(Boolean).join("\n")}
        </nav>`;
    write(`${current}/index.html`, shell({
        title: project.title, about: project.about, up: "../../", before: `${pager("top")}\n`,
        main: `        <p class="meta">Project ${Number(project.number)} of ${projects.length} · ${project.level} · After lesson ${project.after}</p>
        <h1>${project.title}</h1>
        <p class="lead">${project.about}</p>
        <p><strong>You will use:</strong> ${project.uses.map(lessonLink("../../")).join(", ")}</p>
${project.needs ? `        <p class="needs"><strong>${project.needs[0]}</strong> ${project.needs[1]}</p>
` : ""}${intro ? tidy(intro) : ""}

${sectionsOf(sections)}`,
        after: `\n    <footer>\n${pager("bottom")}\n    </footer>\n`,
    }));
    write(`${current}/README.md`, `# Project ${Number(project.number)}. ${project.title}

${project.about}

**Level:** ${project.level}, after lesson ${project.after}
${project.needs ? `
**In your Excel:** ${project.needs[1]}
` : ""}
**Read the project:** open [index.html](index.html) in your browser.

## Lessons you will use

${readme(project.uses.map((number) => `[${number}. ${lessons[number].title}](../../${lessons[number].folder}/README.md)`))}

## How to work on it

1. Read the goal on the page, and open the starter workbook.
2. Find your own way. There is often more than one.
3. Enter your results on the page to check them.
4. Compare your workbook with the solution at the end.
${filesOf(current)}${footer(projects[i - 1], ["All projects", "../README.md"], projects[i + 1])}`);
}
current = "51-Projects";
const projectTable = (up) => `| | Project | What you do | Level | After lesson |
|---|---|---|---|---|
${projects.filter((project) => project.ready).map((project) => `| ${Number(project.number)} | [${project.title}](${up}${project.folder}/README.md) | ${project.about} | ${project.level} | ${project.after} |`).join("\n")}`;
write("51-Projects/README.md", `# Projects

Each project is one realistic problem. You get the data, a goal and the results to compare. The way there is yours.

${projectTable("")}

---

[All lessons](../README.md)
`);
if (projects.some((project) => project.ready)) write("51-Projects/index.html", shell({
    title: "Projects", about: "Ten projects that join what you learned.", up: "../", here: "51-Projects/index.html",
    main: `        <h1>Projects</h1>
        <p class="lead">Each project is one realistic problem. You get the data, a goal and the results to compare. The way there is yours.</p>
        <ol class="projects">
${projects.filter((project) => project.ready).map((project) => `            <li>
                <h2><a href="${project.folder}/index.html">${project.title}</a></h2>
                <p>${project.about}</p>
                <p class="meta">${project.level} · After lesson ${project.after}: ${lessons[project.after].title}</p>
            </li>`).join("\n")}
        </ol>
        <section>
            <h2>How to work on a project</h2>
            <ol>
                <li>Read the goal and look at the data before you write a formula.</li>
                <li>Work in the starter workbook, one step at a time.</li>
                <li>Enter your results on the page and check them.</li>
                <li>Open the solution only at the end. Another way with the same results is just as good.</li>
            </ol>
        </section>
        <section>
            <h2>The same steps in other fields</h2>
            <p>The Toy House is only an example. Replace the data, and the method stays the same.</p>
            ${table(["Field", "Typical questions", "Begin with"], ...[
        ["Healthcare", "How long do patients wait? How many appointments are missed, on which day? Are the rooms used well?", "Project 5"],
        ["Education", "Which course needs help? Does attendance go together with marks? How many students finish?", "Project 1"],
        ["Supply chain", "Which supplier delivers late? What runs out next week? What lies in the store for months?", "Project 3"],
        ["Finance", "Where are we over budget? Which invoices are still open? What does the year look like if prices rise?", "Projects 2 and 9"],
        ["Project management", "Which task is late? Did the finished work cost more than planned? Divide the planned cost of the finished work by its real cost: below 1 means too expensive.", "Lesson 33"],
        ["Engineering and IT", "Do two systems hold the same data? Which rows were lost on the way?", "Projects 7 and 9"],
    ])}
        </section>`,
}));

// Cheat sheet, glossary and revision
current = "";
const words = []; // the rows of the glossary and the business terms
for (const [file, title, about] of [["cheat-sheet", "Cheat sheet", "The formulas, keys and steps of the course on one page."], ["glossary", "Glossary", "The words of Excel and data analysis in short sentences."], ["business-terms", "Business terms", "The words that you meet at work: what they mean, how to calculate them, and what they are often mixed up with."]]) {
    if (!fs.existsSync(path.join(content, `${file}.md`))) continue;
    const { intro, sections } = read(`${file}.md`, "");
    if (file === "business-terms") for (const section of sections) section.html = section.html.replace(/<table>(?=(?:(?!<\/tr>).)*(?:Calculation or example|Say instead))/gs, '<table class="terms">');
    // Every word gets an address of its own, so that the search can lead to it.
    if (file !== "cheat-sheet") for (const section of sections) section.html = section.html.replace(/<tr>(\s*<td>(.*?)<\/td>\s*<td>(.*?)<\/td>)/gs, (_, cells, name, meaning) => {
        const row = `term-${slug(name)}`;
        if (words.some((word) => word.file === file && word.id === row)) return `<tr>${cells}`; // the second table with the same word
        words.push({ file, id: row, name: plain(name), meaning: plain(meaning) });
        return `<tr id="${row}">${cells}`;
    });
    write(`${file}.html`, shell({ title, about, up: "", here: `${file}.html`, main: `        <h1>${title}</h1>\n        <p class="lead">${about}</p>\n${tidy(intro)}\n\n${file === "business-terms" ? contents(sections).replace("<details", "<details open") : contents(sections)}\n\n${sectionsOf(sections)}` }));
}
const terms = words.filter(({ file }) => file === "business-terms").map(({ name, meaning, id }) => [name, meaning, id]);

// What the search box can find: kind, title, text and address
const inTerms = new Set(terms.map(([name]) => name.toLowerCase()));
const deeper = (all, word) => { // the heading above the first mention in a part such as "In depth"
    const passage = all.find(({ title, html }) => title === "In depth" && html.search(word) >= 0) ?? all.find(({ html }) => html.search(word) >= 0);
    const heading = [...passage.html.slice(0, passage.html.search(word)).matchAll(/<h3>(.*?)<\/h3>/g)].at(-1);
    return heading ? { ...passage, id: slug(heading[1]) } : passage;
};
const TAUGHT = { PV: 35, XMATCH: 19, VALUE: 15, ROW: 19, ROWS: 19, COUNTBLANK: 7 }; // where counting the mentions finds the wrong lesson
const explained = (name) => { // the lesson that teaches a function first, and its section about it
    const word = new RegExp(`(?<![A-Z.])${name.replaceAll(".", "\\.")}(?![A-Z0-9.])`, "g");
    const count = (text) => text.match(word)?.length ?? 0;
    const first = (all) => { const most = Math.max(...all.map(([points]) => points)); return most ? all.find(([points]) => points >= most * 0.4)[1] : null; };
    const lesson = TAUGHT[name] ? ready[TAUGHT[name]] : first(ready.map((one) => [passages.filter((passage) => passage.lesson === one).reduce((sum, { title, html, own }) => sum + Math.min(count(html), 12) + count(title) * 40 + (/^(What you will learn|Recap)$/.test(title) && count(html) ? 25 : 0), 0), one]));
    return lesson && (first(passages.filter((passage) => passage.lesson === lesson && passage.own).map((passage) => [count(passage.html) + count(passage.title) * 40, passage])) ?? deeper(passages.filter((passage) => passage.lesson === lesson), word));
};
const lessonHref = ({ folder }, id) => `${folder}/index.html${id ? `#${id}` : ""}`;
write("js/search-data.js", `// Made by tools/build.cjs. The search box loads this file.\nglobalThis.SEARCH = ${JSON.stringify([
    ["Page", "Playground", "An empty practice sheet and sample data", "../index.html#playground"],
    ["Page", "All lessons", "The list of lessons, your goal and your progress", "../index.html#lessons"],
    ["Page", "Save my progress", "Back up your progress, or move it to another device", "../index.html#keep"],
    ["Page", "Projects", "Ten projects that join what you learned", "51-Projects/index.html"],
    ["Page", "Cheat sheet", "Formulas, keys and steps on one page", "cheat-sheet.html"],
    ["Page", "Glossary", "The words of Excel and data analysis", "glossary.html"],
    ["Page", "Business terms", "The words that you meet at work", "business-terms.html"],
    ["Page", "Revise", "Test yourself with 10 questions", "revise.html"],
    ...ready.map((lesson) => [`Lesson ${Number(lesson.number)}`, lesson.title, lesson.about, lessonHref(lesson)]),
    ...projects.filter((project) => project.ready).map((project) => ["Project", project.title, project.about, `51-Projects/${project.folder}/index.html`]),
    ...checkpoints.map((checkpoint) => ["Practice", checkpoint.title, checkpoint.about, `${checkpoint.folder}/index.html`]),
    ["Practice", "Interview practice", "Common Excel questions for analysts, solved on the page", `${interview.folder}/index.html`],
    ...Object.entries(Help.FUNCTIONS).flatMap(([name, about]) => {
        const place = explained(name);
        return place ? [["Function", name, `${about}. Lesson ${Number(place.lesson.number)}: ${place.lesson.title}`, lessonHref(place.lesson, place.id)]] : [["Function", name, `${about}. Try it in the playground`, "../index.html#playground"]];
    }),
    ...terms.map(([name, meaning, id]) => ["Business term", name, meaning, `business-terms.html#${id}`]),
    ...words.filter(({ file, name }) => file === "glossary" && !inTerms.has(name.toLowerCase())).map(({ name, meaning, id }) => ["Word", name, meaning, `glossary.html#${id}`]),
    ...topics.flatMap((topic) => topic.sections.map(([title, id]) => ["Section", plain(title), `Lesson ${topic.lesson}: ${topic.title}`, `${topic.href}#${id}`])),
]).replaceAll("],[", "],\n[")};\n`);
write("js/revise-data.js", `// Made by tools/build.cjs from the lessons.\nglobalThis.TOPICS = ${JSON.stringify(topics, null, 1)};\nglobalThis.TERMS = ${JSON.stringify(terms, null, 1)};\n`);
write("revise.html", shell({
    title: "Revise", about: "Find a topic, or test yourself with questions from the lessons.", up: "", here: "revise.html", scripts: ["revise-data", "revise"],
    main: `        <h1>Revise</h1>
        <p class="lead">Find a topic quickly, or test yourself.</p>
        <noscript>
            <p class="needs"><strong>JavaScript is off.</strong> Searching and test questions need it. Without it, you can revise with these pages:</p>
            <ul>
                <li><a href="cheat-sheet.html">Cheat sheet</a>: formulas, keys and steps on one page</li>
                <li><a href="glossary.html">Glossary</a>: the words in short sentences</li>
                <li><a href="business-terms.html">Business terms</a>: rates, profit, customers, stock and other words from work</li>
                <li><a href="../index.html#lessons">Lessons</a>: each one ends with a quiz and a recap</li>
            </ul>
        </noscript>
        <section>
            <h2 id="find">Find a topic</h2>
            <p><label for="search">Search for a function, a word or a task</label></p>
            <p><input type="search" id="search" placeholder="XLOOKUP, dates, churn rate" autocomplete="off"></p>
            <p id="found" class="label" role="status"></p>
            <div id="results"></div>
        </section>
        <section>
            <h2 id="test">Test yourself</h2>
            <p class="run"><label for="part">Questions from</label> <select id="part"></select> <button type="button" id="begin">Start 10 questions</button></p>
            <div id="card" aria-live="polite"></div>
        </section>`,
}));

const stages = course.map((part, i) => `            <details class="stage" open>
                <summary>
                    <h3 id="${slug(part.name)}">${part.name}</h3>
                    <span class="about">${part.about}</span>
                    <span class="count"></span>
                </summary>
                <ol>
${lessons.filter((lesson) => lesson.part === part.name).map((lesson) => (lesson.ready
        ? `                    <li value="${Number(lesson.number)}" data-lesson="${Number(lesson.number)}" data-id="${idOf(lesson)}" data-tasks="${lesson.tasks}">
                        <a href="${lesson.folder}/index.html">${lesson.title}</a>`
        : `                    <li value="${Number(lesson.number)}" class="planned">
                        <strong>${lesson.title}</strong>
                        <small>Planned</small>`) + `
                        <p>${lesson.about}</p>
                    </li>`).join("\n")}
                    <li class="checkpoint" data-id="${checkpoints[i].id}" data-tasks="${checkpoints[i].tasks}">
                        <a href="${checkpoints[i].folder}/index.html">Checkpoint</a>
                        <p>${checkpoints[i].about}</p>
                    </li>
                </ol>
            </details>`).join("\n\n");

current = "";
const count = Object.keys(Engine.parts.FUNCTIONS).length;

// The lists in the main README stand between <!-- build: name --> and <!-- end -->.
{
    const ranges = (numbers) => numbers.reduce((groups, number) => {
        if (groups.at(-1)?.at(-1) === number - 1) groups.at(-1).push(number);
        else groups.push([number]);
        return groups;
    }, []).map((group) => (group.length > 2 ? `${group[0]} to ${group.at(-1)}` : group.join(", "))).join(", ");
    const lists = {
        goals: `| Goal | Choose it if | After lesson 10 | Projects |
|---|---|---|---|
${paths.map(({ name, fits, lessons: numbers, projects: own }) => `| **${name}** | ${fits} | ${ranges(numbers.filter((number) => number > 10))} | ${own.map(Number).join(", ")} |`).join("\n")}`,
        lessons: course.map(({ name, level, lessons: own }) => {
            const inside = lessons.filter((lesson) => lesson.part === name);
            return `### ${name}

<details>
<summary>Lessons ${Number(inside[0].number)} to ${Number(inside.at(-1).number)}, ${level.toLowerCase()}</summary>

| | Lesson | What it covers |
|---|---|---|
${inside.map((lesson) => `| ${Number(lesson.number)} | [${lesson.title}](Excel%20Block/${lesson.folder}/README.md) | ${lesson.about} |`).join("\n")}

</details>`;
        }).join("\n\n"),
        projects: projectTable("Excel%20Block/51-Projects/"),
    };
    const file = path.join(__dirname, "../README.md");
    const text = fs.readFileSync(file, "utf8");
    let filled = 0;
    const next = text.replace(/(<!-- build: (\w+) -->)[^]*?(<!-- end -->)/g, (_, open, name, close) => {
        filled += 1;
        return `${open}\n${lists[name]}\n${close}`;
    });
    if (filled !== 3) throw new Error("README.md must have the lists goals, lessons and projects.");
    if (next !== text) fs.writeFileSync(file, next);
}
write("README.md", `# Learn Excel: the course

${ready.length} short lessons and ${projects.filter((project) => project.ready).length} projects. The [main README](../README.md) has the user guide, and explains how your progress is saved.

## Start here

1. Open the [live site](https://adithyakumar-a4n.github.io/Learn_Excel/), or download the repository and open \`index.html\` in its main folder with your browser.
2. Begin with [Getting Started](${lessons[0].folder}/README.md) and follow the lessons in order.
3. Change the sheets inside each lesson, then solve the tasks.
4. Repeat it in your own Excel with the starter workbook.

GitHub shows HTML files as code. Open them in a browser to read the lessons.

## What is in each folder

- \`index.html\`: the lesson, with live sheets, common mistakes, tasks, a quiz and an "In depth" section for revising.
- \`…-starter.xlsx\` and \`…-solution.xlsx\`: the practice workbook, and the same workbook finished.
- \`README.md\`: a short summary.

${course.map(({ name, level, about, lessons: own }, i) => `## Part ${i + 1}: ${name}

${level}. ${about}

| | Lesson | What it covers |
|---|---|---|
${lessons.filter((lesson) => own.some(([title]) => title === lesson.title)).map((lesson) => `| ${Number(lesson.number)} | [${lesson.title}](${lesson.folder}/README.md) | ${lesson.about} |`).join("\n")}`).join("\n\n")}

## Projects

${projectTable("51-Projects/")}

## Test yourself

${checkpoints.map(({ title, folder, tasks, after }) => `- [${title}](${folder}/README.md): ${tasks} mixed tasks after lesson ${Number(after.number)}`).join("\n")}
- [Interview practice](${interview.folder}/README.md): ${interview.tasks} common questions for analysts

## Look something up

- [Cheat sheet](cheat-sheet.html): formulas, keys and steps on one page
- [Glossary](glossary.html): the words in short sentences
- [Business terms](business-terms.html): the words that you meet at work, and how to keep them apart
- [Revise](revise.html): find a topic, or test yourself
- [Curriculum](CURRICULUM.md): every topic, and where it is taught
`);
require("./dark.cjs")(); // dark mode
const quotes = fs.readFileSync(path.join(content, "quotes.txt"), "utf8").split(/\r?\n/).filter((line) => line && !line.startsWith("#")).map((line) => line.split("|").map((part) => part.trim()));
for (const quote of quotes) if (quote.length !== 3 || !quote[0] || !quote[1]) throw new Error(`tools/content/quotes.txt: ${quote.join(" | ")}`);
fs.writeFileSync(path.join(out, "js/quotes.js"), `// Built by tools/build.cjs from tools/content/quotes.txt. Change that file, not this one.\nconst QUOTES = [\n${quotes.map((quote) => `    ${JSON.stringify(quote)},`).join("\n")}\n];\n`);
const parts = course.map((part) => ({ title: part.name, id: slug(part.name), lessons: lessons.filter((lesson) => lesson.ready && lesson.part === part.name), count: lessons.filter((lesson) => lesson.ready && lesson.part === part.name).length }));
const home = require("./home.cjs")({ xl, stages, parts, ready, lessons, indent, paths, projects, count, interview });
// home.cjs names the files as seen from "Excel Block". The page itself is one folder higher.
// The version changes with each stylesheet, so browsers never show the new page with styles they saved earlier.
const version = (file) => require("node:crypto").createHash("sha256").update(fs.readFileSync(path.join(out, file), "utf8").replaceAll("\r", "")).digest("hex").slice(0, 8);
fs.writeFileSync(path.join(out, "../index.html"), home.replace(/(href=")(css\/[\w-]+\.css)"/g, (_, start, file) => `${start}${file}?v=${version(file)}"`).replace(/((?:href|src)=")(?!https?:|#|index\.html)/g, "$1Excel%20Block/").replaceAll("Excel%20Block/../", ""));
fs.writeFileSync(path.join(output, "workbooks.json"), JSON.stringify(books));

// Every state of every practice sheet with its results: at the start, after each button, and with the answer of the task
const checks = states.map(({ page: from, title, names, arrays = [], sheets, sets, sheet: shown }) => ({
    title: `${from}: ${title}`, names,
    states: sets.map((set) => {
        const book = new Engine.Workbook();
        for (const { name, rows } of sheets) {
            book.addSheet(name, rows.length + 30, rows[0].length + 12);
            rows.forEach((row, r) => row.forEach((input, c) => book.set(name, r + 1, c + 1, input)));
        }
        for (const [name, target] of Object.entries(names)) book.setName(name, target);
        for (const { sheet, range, formula } of arrays) book.setArray(sheet, range, formula);
        const { answer, ...inputs } = set;
        const first = answer?.[2] ?? shown ?? sheets[0].name;
        for (const [key, input] of Object.entries(inputs)) {
            const [place, name = first] = key.split("!").reverse();
            const classic = /^\{(=.*)\}$/.exec(input);
            if (classic) {
                book.setArray(name, place, classic[1]);
                continue;
            }
            const { r, c } = Engine.fromA1(place);
            if (!book.arrayAt(name, r, c)?.range.includes(":")) book.set(name, r, c, input); // Excel refuses to change a part of an array
        }
        if (answer) {
            const cells = Engine.cellsOf(answer[0]);
            for (const { r, c } of cells) book.set(answer[2] ?? sheets[0].name, r, c, Engine.shift(answer[1], r - cells[0].r, c - cells[0].c));
        }
        book.recalculate();
        return sheets.map(({ name }) => {
            const all = [...book.sheets.get(name).cells];
            const classic = [...new Set(all.map(([, { array }]) => array).filter(Boolean))].map((array) => [array.range, all.find(([, cell]) => cell.array === array)[1].input]);
            const members = all.filter(([, { array }]) => array).map(([key]) => key.split(",").map(Number)).map(([r, c]) => [r, c, book.get(name, r, c)?.err ?? book.get(name, r, c)]);
            const cells = all.filter(([, { array }]) => !array).map(([key, { input }]) => [...key.split(",").map(Number), input]);
            const changing = cells.some(([, , input]) => /\b(TODAY|NOW|RAND|RANDBETWEEN|RANDARRAY)\(/.test(input));
            const results = changing ? [] : cells.filter(([, , input]) => /^=./.test(input)).map(([r, c]) => [r, c, book.get(name, r, c)?.err ?? book.get(name, r, c)]);
            // The cells into which a formula spills
            if (!changing) for (const [place, value] of book.spills) {
                const at = place.lastIndexOf("!");
                if (place.slice(0, at) === name) results.push([...place.slice(at + 1).split(",").map(Number), value?.err ?? value]);
            }
            if (!changing) results.push(...members);
            return { name, cells, results, ...(classic.length ? { arrays: classic } : {}) };
        });
    }),
}));
fs.writeFileSync(path.join(output, "measures.json"), JSON.stringify({ ...data.years, dates: data.dates.rows.map(([date, year, quarter, month]) => [date, String(year), `${quarter} ${year}`, `${month} ${year}`]), sets: [...measures.values()] }));
fs.writeFileSync(path.join(output, "codes.json"), JSON.stringify(codes));
fs.writeFileSync(path.join(output, "queries.json"), JSON.stringify(queries));
fs.writeFileSync(path.join(output, "sheets.json"), JSON.stringify(checks.filter(({ states: all }) => all.some((state) => state.some(({ results }) => results.length)))));
console.log(`Built the home page and ${ready.length} of ${lessons.length} lessons.`);
