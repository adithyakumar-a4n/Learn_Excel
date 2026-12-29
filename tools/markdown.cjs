// Turns a lesson file (tools/lessons/NN.md) into HTML. tools/README.md explains the format.
const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const literal = (text) => new Function(`return (${text})`)(); // settings such as { type: "bar", range: "A1:B5" }

// **bold**, *italic*, `code`, {Ctrl+C}, [text](address) and [[18]] for a lesson
function inline(text, link = (number) => number) {
    return text.split(/(`[^`]+`)/).map((part) => {
        if (/^`.+`$/.test(part)) return `<code>${escape(part.slice(1, -1))}</code>`;
        return escape(part)
            .replace(/\{([A-Z][^{}]*)\}/g, (_, keys) => keys.split(/(?<=.)\+/).map((key) => `<kbd>${key}</kbd>`).join(" + "))
            .replace(/\[\[(\d+)\]\]/g, (_, number) => link(number))
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/(^|[\s(])\*([^\s*][^*]*)\*/g, "$1<em>$2</em>");
    }).join("");
}

const splitRow = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
const FORMATS = { "₹": "₹#,##0", "₹2": "₹#,##0.00", "%": "0%", "%1": "0.0%", ",": "#,##0", date: "d mmm yyyy" };

// "key: value" lines, then "--- Name" before each sheet or step
function readBlock(lines) {
    const settings = [];
    const parts = [];
    for (const line of lines) {
        const head = /^---\s*(.*)$/.exec(line);
        if (head) parts.push({ name: head[1], lines: [] });
        else if (parts.length) parts.at(-1).lines.push(line);
        else if (line.trim()) {
            const [, key, value] = /^([\w.]+):\s?(.*)$/.exec(line) ?? (() => { throw new Error(`Not a setting: ${line}`); })();
            settings.push([key, value]);
        }
    }
    const all = (key) => settings.filter(([name]) => name === key).map(([, value]) => value);
    return { settings, parts, all, one: (key) => all(key)[0] };
}

// "C2=5 ; D3==A1*2" gives { C2: "5", D3: "=A1*2" }
function assignments(text) {
    return Object.fromEntries(text.split(" ; ").filter((part) => part.trim()).map((part) => {
        const at = part.indexOf("=");
        return [part.slice(0, at).trim(), part.slice(at + 1).trim()];
    }));
}

function readSheetParts(block) {
    const sheets = {};
    for (const { name, lines } of block.parts) sheets[name || "Sheet1"] = { rows: lines.filter((line) => line.trim()).join("\n"), formats: {}, bold: [] };
    const first = Object.keys(sheets)[0];
    const place = (text) => {
        const [range, sheet = first] = text.split("!").reverse();
        if (!sheets[sheet]) throw new Error(`No sheet ${sheet}`);
        return [sheets[sheet], range];
    };
    for (const text of block.all("format")) for (const item of text.split(" ; ")) {
        const [, target, code] = /^\s*(\S+)\s+(.+?)\s*$/.exec(item);
        const [sheet, range] = place(target);
        sheet.formats[range] = FORMATS[code] ?? code;
    }
    for (const text of block.all("bold")) for (const item of text.split(/[ ,]+/)) {
        const [sheet, range] = place(item);
        sheet.bold.push(range);
    }
    for (const text of block.all("size")) for (const item of text.split(" ; ")) {
        const [target, size] = item.includes(" ") ? item.trim().split(" ") : [first, item];
        sheets[target].size = size.split("x").map(Number);
    }
    const names = Object.fromEntries((block.one("names") ?? "").split(" ; ").filter(Boolean).map((item) => [item.slice(0, item.indexOf("=")).trim(), item.slice(item.indexOf("=") + 1).trim()]));
    return { sheets, names };
}

const blocks = {
    xl(title, lines, tools) {
        const block = readBlock(lines);
        // Code beside the sheet: "--- >vba" or "--- >script", and "--- >answer" with the code that the check uses
        const codes = block.parts.filter(({ name }) => name.startsWith(">"));
        block.parts = block.parts.filter(({ name }) => !name.startsWith(">"));
        const codeOf = (kind) => codes.find(({ name }) => name === `>${kind}`)?.lines.join("\n").trim();
        const { sheets, names } = readSheetParts(block);
        const arrays = block.all("array").map((text) => {
            const [target, formula] = text.split(" | ").map((part) => part.trim());
            const [range, sheet = Object.keys(sheets)[0]] = target.split("!").reverse();
            return { sheet, range, formula };
        });
        const known = new Set(["array", "format", "bold", "size", "names", "tools", "start", "sheet", "copyRight", "try", "task", "test", "uses", "hint", "miss", "done", "area", "taskSheet", "enter", "shown", "codeTest", "codeHint"]);
        const extra = Object.fromEntries(block.settings.filter(([key]) => !known.has(key)).map(([key, value]) => [key, /^[[{]/.test(value) ? literal(value) : value]));
        for (const language of ["vba", "script"]) if (codeOf(language) !== undefined) extra.code = { language, text: codeOf(language) };
        if (codeOf("answer")) Object.assign(extra, { answerCode: codeOf("answer"), codeTests: [{}, ...block.all("codeTest").map(assignments)], codeHints: block.all("codeHint") });
        const actions = block.all("try").map((text) => {
            const [label, set, ...rest] = text.split(" | ").map((part) => part.trim());
            const select = /^select /.test(rest[0] ?? "") ? rest.shift().slice(7) : undefined;
            if (!rest.join("")) throw Error(`The button “${label}” needs a note: Label | A2=5 | select B2 | note`);
            return { label, set: assignments(set), select, note: rest.join(" | ") };
        });
        const target = block.one("task") ?? (block.one("shown") && "A1");
        let task;
        if (target) {
            const [range, answer] = target.split(" | ").map((part) => part.trim());
            task = {
                target: range, answer, sheet: block.one("taskSheet"), area: block.one("area"),
                tests: block.all("test").map(assignments), uses: block.one("uses")?.split(/[ ,]+/),
                enter: block.one("enter") && Object.assign({}, ...block.all("enter").map(assignments)), shown: block.one("shown")?.split(",").map(Number),
                hints: block.all("hint"), miss: block.one("miss"), done: block.one("done"),
            };
        }
        return tools.xl({
            title: inline(title), sheets, names, arrays: arrays.length ? arrays : undefined, tools: block.one("tools") ?? "steps", start: block.one("start"), sheet: block.one("sheet"),
            copyRight: block.one("copyRight") === "yes" || undefined, actions: actions.length ? actions : undefined, task, extra,
        });
    },
    book(name, lines, tools, render) {
        const block = readBlock(lines);
        const { sheets, names } = readSheetParts(block);
        const answers = Object.fromEntries(block.all("answer").map((text) => text.split(" | ").map((part) => part.trim())));
        return tools.workbook({
            name, sheets, names, answers,
            checks: block.all("check").map((text) => text.split(" | ").map((part) => part.trim())),
            steps: block.all("step").map(render),
            extra: { start: block.all("start").map(literal), solution: block.all("op").map(literal), wide: block.one("wide") ? literal(block.one("wide")) : {} },
            files: block.all("file").map((text) => text.split(" | ").map((part) => part.trim())),
            compare: block.one("compare") === "yes",
        });
    },
    walk(title, lines, tools, render) {
        const at = lines.findIndex((line) => line.startsWith("---"));
        const code = lines.slice(0, at).filter((line, i, own) => line.trim() || own.slice(i).some((other) => other.trim()));
        const { parts } = readBlock(lines.slice(at));
        const steps = parts.map(({ name, lines: body }) => {
            const [label, marks = ""] = name.split(" | ");
            return `<li${marks ? ` data-lines="${marks.replace("lines ", "").replace("line ", "").trim()}"` : ""}><strong>${render(label)}</strong>\n<div class="walk-state">\n${toHtml(body, tools).html}\n</div></li>`;
        });
        return `<div class="walk">\n<p>${render(title)}</p>\n${code.length ? `<pre class="walk-code">${code.map((line) => `<span>${escape(line) || " "}</span>`).join("")}</pre>\n` : ""}<ol class="walk-steps">\n${steps.join("\n")}\n</ol>\n</div>`;
    },
    choice(title, lines, tools, render) {
        const items = lines.filter((line) => line.trim()).map((line) => {
            const [, mark, text, why] = /^([-*]) (.*?) :: (.*)$/.exec(line);
            return `<li${mark === "*" ? " data-right" : ""}>${render(text)} <span class="why">${mark === "*" ? "(right) " : ""}${render(why)}</span></li>`;
        });
        if (!items.some((item) => item.includes("data-right"))) throw new Error(`No right answer: ${title}`);
        return `<div class="choice">\n<p>${render(title)}</p>\n<ul>\n${items.join("\n")}\n</ul>\n</div>`;
    },
    pivot(title, lines, tools) {
        const block = readBlock(lines);
        const config = Object.fromEntries(block.settings.filter(([key]) => key !== "data").map(([key, value]) => [key, /^[[{\d]/.test(value) ? literal(value) : value]));
        return tools.pivot(inline(title), block.one("data"), config);
    },
    tables(title, lines, tools, render) {
        return `<div class="tables">\n${lines.filter((line) => line.trim()).map((line) => {
            const at = line.indexOf(":");
            return `<div><p><strong>${render(line.slice(0, at))}</strong></p>\n${line.slice(at + 1).split(",").map((field) => `<p>${render(field.trim())}</p>`).join("\n")}</div>`;
        }).join("\n")}\n</div>`;
    },
    query(title, lines, tools) {
        const block = readBlock(lines);
        const value = (key) => block.one(key) && literal(block.one(key));
        const task = value("task");
        return tools.query(inline(title), {
            source: block.one("source"), typed: block.one("typed"), add: block.one("add"), steps: value("steps") ?? [],
            task: task && { ...task, hints: block.all("hint") }, others: assignments(block.one("other") ?? ""),
            tables: block.parts.map(({ name, lines: rows }) => [name, rows.filter((row) => row.trim()).map((row) => row.split("|").map((cell) => cell.trim().replace(/·/g, " ")))]),
        });
    },
    code: (title, lines, tools, render) => `${title ? `<p class="label">${render(title)}</p>\n` : ""}<pre><code>${escape(lines.join("\n"))}</code></pre>`,
    html: (title, lines) => lines.join("\n"),
};

function toHtml(lines, tools) {
    const render = (text) => inline(text, tools.link);
    const sections = [];
    const quiz = [];
    const intro = [];
    let html = intro; // the text before the first section
    const out = (text) => html.push(text);
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const fence = /^~~~(\w+)\s*(.*)$/.exec(line);
        const take = (test) => {
            const taken = [];
            while (i < lines.length && test(lines[i])) taken.push(lines[i++]);
            i--;
            return taken;
        };
        if (!line.trim()) continue;
        if (fence) {
            const end = lines.indexOf("~~~", i + 1);
            if (end < 0) throw new Error(`Not closed: ${line}`);
            try {
                out(blocks[fence[1]](fence[2], lines.slice(i + 1, end), tools, render));
            } catch (problem) {
                problem.message = `${line}: ${problem.message}`;
                throw problem;
            }
            i = end;
        } else if (line.startsWith("## ")) {
            html = [];
            sections.push([render(line.slice(3)), html]);
        } else if (line.startsWith("### ")) out(`<h3>${render(line.slice(4))}</h3>`);
        else if (line.startsWith("- ")) out(`<ul>\n${take((text) => text.startsWith("- ")).map((text) => `<li>${render(text.slice(2))}</li>`).join("\n")}\n</ul>`);
        else if (/^\d+\. /.test(line)) out(`<ol>\n${take((text) => /^\d+\. /.test(text)).map((text) => `<li>${render(text.replace(/^\d+\. /, ""))}</li>`).join("\n")}\n</ol>`);
        else if (line.startsWith("> ")) out(`<blockquote>${take((text) => text.startsWith("> ")).map((text) => `<p>${render(text.slice(2))}</p>`).join("\n")}</blockquote>`);
        else if (line.startsWith("|")) {
            const [head, ...rows] = take((text) => text.startsWith("|")).map(splitRow);
            out(tools.table(head.map(render), ...rows.map((row) => row.map(render))));
        } else if (line.startsWith("? ")) {
            const answer = lines[++i];
            if (!answer?.startsWith("= ")) throw new Error(`No answer: ${line}`);
            quiz.push([line.slice(2), answer.slice(2)]);
            out(`<details class="quiz">\n<summary>${render(line.slice(2))}</summary>\n<p>${render(answer.slice(2))}</p>\n</details>`);
        } else out(`<p>${render(line)}</p>`);
    }
    return { html: intro.join("\n"), sections: sections.map(([title, body]) => [title, body.join("\n")]), quiz };
}

module.exports = { toHtml, inline, escape, literal, readBlock };
