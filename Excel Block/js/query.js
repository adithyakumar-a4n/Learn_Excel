// A small Power Query: a list of steps, the table after each step, and the M code. It never changes the source.
(() => {
    "use strict";
    const inBrowser = typeof document !== "undefined";
    const Engine = inBrowser ? globalThis.Engine : require("./engine.js");
    const ERROR = { error: true };
    const isError = (value) => value === ERROR || value?.error === true;
    const quote = (value) => (value === null ? "null" : typeof value === "number" ? String(value) : `"${String(value).replace(/"/g, '""')}"`);
    const list = (names) => `{${names.map(quote).join(", ")}}`;
    const id = (name) => (/^[A-Za-z_]\w*$/.test(name) ? name : `#"${name}"`);
    const fieldOf = (name) => (/^[A-Za-z_][\w. ]*$/.test(name) ? `[${name}]` : `[#"${name}"]`);
    const copy = (table, change = {}) => ({ columns: table.columns.map((column) => ({ ...column })), rows: table.rows.map((row) => [...row]), ...change });
    const place = (table, name) => {
        const at = table.columns.findIndex((column) => column.name === name);
        if (at < 0) throw Error(`There is no column “${name}” at this step.`);
        return at;
    };

    function toDate(text) {
        const a = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(text);
        const b = /^(\d\d?)[./](\d\d?)[./](\d{4})$/.exec(text);
        if (!a && !b) return ERROR;
        const [y, m, d] = a ? a.slice(1) : [b[3], b[2], b[1]];
        const value = Engine.readDate(`${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`)?.value;
        return typeof value === "number" ? value : ERROR;
    }
    function convert(value, kind) {
        if (value === null || isError(value)) return value;
        if (kind === "text") return String(value);
        if (typeof value === "number") return value;
        const text = value.trim();
        if (text === "") return kind === "text" ? "" : null;
        if (kind === "date") return toDate(text);
        return /^-?[\d,]*\.?\d+$/.test(text) ? Number(text.replace(/,/g, "")) : ERROR;
    }

    // The small part of the M language that custom columns use: [Column], numbers, "text", + - * / &, comparisons and if … then … else
    function formula(text) {
        const tokens = text.match(/\[[^\]]+\]|"(?:[^"]|"")*"|\d+(?:\.\d+)?|<>|<=|>=|[-+*/&()<>=]|[a-z]+/gi) ?? [];
        let at = 0;
        const next = (wanted) => {
            if (wanted && tokens[at] !== wanted) throw Error(`The formula needs “${wanted}” here.`);
            return tokens[at++];
        };
        const calculate = (sign, a, b) => {
            if (sign === "=") return a === b;
            if (sign === "<>") return a !== b;
            if (a === null || b === null) return null;
            if (sign === "&") return typeof a === "string" && typeof b === "string" ? a + b : ERROR;
            if ("<>=".includes(sign[0])) return sign === "<" ? a < b : sign === ">" ? a > b : sign === "<=" ? a <= b : a >= b;
            if (typeof a !== "number" || typeof b !== "number") return ERROR;
            return sign === "+" ? a + b : sign === "-" ? a - b : sign === "*" ? a * b : a / b;
        };
        const level = (signs, inner) => () => {
            let left = inner();
            while (signs.includes(tokens[at])) {
                const [sign, before] = [next(), left];
                const right = inner();
                left = (row) => {
                    const [a, b] = [before(row), right(row)];
                    return isError(a) || isError(b) ? ERROR : calculate(sign, a, b);
                };
            }
            return left;
        };
        const atom = () => {
            const token = next();
            if (token === undefined) throw Error("The formula is not complete.");
            if (token === "(") {
                const inner = whole();
                next(")");
                return inner;
            }
            if (token === "if") {
                const test = whole();
                next("then");
                const yes = whole();
                next("else");
                const no = whole();
                return (row) => (isError(test(row)) ? ERROR : test(row) ? yes(row) : no(row));
            }
            if (token === "null") return () => null;
            if (token[0] === "[") return (row) => row(token.slice(1, -1).replace(/^#"|"$/g, ""));
            if (token[0] === '"') return () => token.slice(1, -1).replace(/""/g, '"');
            if (/^\d/.test(token)) return () => Number(token);
            throw Error(`“${token}” is unknown here. Write columns in square brackets, such as [Price].`);
        };
        const whole = level(["=", "<>", "<", ">", "<=", ">="], level(["+", "-", "&"], level(["*", "/"], atom)));
        const result = whole();
        if (at < tokens.length) throw Error(`The formula does not continue with “${tokens[at]}”.`);
        return result;
    }

    const HOW = {
        sum: ["Sum", (values) => values.reduce((a, b) => a + b, 0), "List.Sum"],
        average: ["Average", (values) => values.reduce((a, b) => a + b, 0) / values.length, "List.Average"],
        max: ["Largest", (values) => Math.max(...values), "List.Max"],
        min: ["Smallest", (values) => Math.min(...values), "List.Min"],
        count: ["Count rows", null, "Table.RowCount"],
    };
    const JOINS = { left: ["All of the first, matches of the second", "LeftOuter"], inner: ["Only matching rows", "Inner"], anti: ["Only rows without a match", "LeftAnti"], full: ["All rows of both", "FullOuter"] };
    const TYPES = { text: "type text", number: "type number", date: "type date" };
    const SIGNS = { "=": "equals", "<>": "does not equal", ">": "is greater than", "<": "is less than" };
    const mapColumn = (table, name, change, kind) => {
        const [result, at] = [copy(table), place(table, name)];
        for (const row of result.rows) row[at] = row[at] === null || isError(row[at]) ? row[at] : change(row[at]);
        if (kind) result.columns[at].type = kind;
        return result;
    };
    const key = (values) => JSON.stringify(values);
    // An empty box means null in a column of numbers or dates.
    const typed = (table, name, value) => {
        const { type } = table.columns[place(table, name)];
        if (value === "null" || value === null || (value === "" && ["number", "date"].includes(type))) return null;
        return type === "number" ? Number(value) : type === "date" ? toDate(value) : String(value);
    };
    const literal = (table, name, value) => {
        if (table.columns[place(table, name)].type === "date" && typed(table, name, value) !== null) return `#date(${value.split(/[-./]/).map(Number).join(", ")})`;
        return quote(typed(table, name, value));
    };

    // Each operation: the name in the list of steps, the label in the menu, its inputs, what it does, and its M code
    const STEPS = {
        skip: ["Removed Top Rows", "Remove top rows", ["number"], (t, n) => copy(t, { rows: t.rows.slice(n) }), (p, t, n) => `Table.Skip(${p}, ${n})`],
        headers: ["Promoted Headers", "Use first row as headers", [], (t) => copy(t, { rows: t.rows.slice(1), columns: t.rows[0].map((name, i) => ({ name: String(name ?? "") || `Column${i + 1}`, type: "any" })) }), (p) => `Table.PromoteHeaders(${p}, [PromoteAllScalars=true])`],
        type: ["Changed Type", "Change type", ["col", "kind"], (t, name, kind) => {
            const [result, at] = [copy(t), place(t, name)];
            for (const row of result.rows) row[at] = convert(row[at], kind);
            result.columns[at].type = kind;
            return result;
        }, (p, t, name, kind) => `Table.TransformColumnTypes(${p}, {{${quote(name)}, ${TYPES[kind]}}}${kind === "date" ? ', "en-GB"' : ""})`],
        trim: ["Trimmed Text", "Trim spaces", ["col"], (t, name) => mapColumn(t, name, (v) => String(v).trim(), "text"), (p, t, name) => `Table.TransformColumns(${p}, {{${quote(name)}, Text.Trim, type text}})`],
        proper: ["Capitalized Each Word", "Capitalize each word", ["col"], (t, name) => mapColumn(t, name, (v) => String(v).toLowerCase().replace(/(^|[^a-z])([a-z])/g, (_, a, b) => a + b.toUpperCase()), "text"), (p, t, name) => `Table.TransformColumns(${p}, {{${quote(name)}, Text.Proper, type text}})`],
        replace: ["Replaced Value", "Replace whole values", ["col", "find", "with"], (t, name, from, to) => {
            const [result, at] = [copy(t), place(t, name)];
            const [old, fresh] = [typed(t, name, from), typed(t, name, to)];
            for (const row of result.rows) if (row[at] === old) row[at] = fresh;
            return result;
        }, (p, t, name, from, to) => `Table.ReplaceValue(${p}, ${literal(t, name, from)}, ${literal(t, name, to)}, Replacer.ReplaceValue, {${quote(name)}})`],
        replacePart: ["Replaced Value", "Replace a part of the text", ["col", "find", "with"], (t, name, from, to) => mapColumn(t, name, (v) => String(v).replaceAll(from, to)), (p, t, name, from, to) => `Table.ReplaceValue(${p}, ${quote(from)}, ${quote(to)}, Replacer.ReplaceText, {${quote(name)}})`],
        extract: ["Extracted Text Before Delimiter", "Keep the text before…", ["col", "sign"], (t, name, sign) => mapColumn(t, name, (v) => String(v).split(sign)[0], "text"), (p, t, name, sign) => `Table.TransformColumns(${p}, {{${quote(name)}, each Text.BeforeDelimiter(_, ${quote(sign)}), type text}})`],
        split: ["Split Column by Delimiter", "Split column", ["col", "sign"], (t, name, sign) => {
            const at = place(t, name);
            const parts = t.rows.map((row) => (row[at] === null ? [null] : String(row[at]).split(sign)));
            const count = Math.max(...parts.map((part) => part.length));
            return {
                columns: [...t.columns.slice(0, at), ...Array.from({ length: count }, (_, i) => ({ name: `${name}.${i + 1}`, type: "text" })), ...t.columns.slice(at + 1)],
                rows: t.rows.map((row, r) => [...row.slice(0, at), ...Array.from({ length: count }, (_, i) => parts[r][i] ?? null), ...row.slice(at + 1)]),
            };
        }, (p, t, name, sign) => {
            const count = Math.max(...t.rows.map((row) => String(row[place(t, name)] ?? "").split(sign).length));
            return `Table.SplitColumn(${p}, ${quote(name)}, Splitter.SplitTextByDelimiter(${quote(sign)}, QuoteStyle.Csv), ${list(Array.from({ length: count }, (_, i) => `${name}.${i + 1}`))})`;
        }],
        distinct: ["Removed Duplicates", "Remove duplicates", [], (t) => {
            const seen = new Set();
            return copy(t, { rows: t.rows.filter((row) => !seen.has(key(row)) && seen.add(key(row))) });
        }, (p) => `Table.Distinct(${p})`],
        filter: ["Filtered Rows", "Filter rows", ["col", "is", "value"], (t, name, sign, value) => {
            const [at, wanted] = [place(t, name), typed(t, name, value)];
            return copy(t, { rows: t.rows.filter((row) => {
                const own = row[at];
                if (sign === "=") return own === wanted;
                if (sign === "<>") return own !== wanted;
                return own !== null && !isError(own) && (sign === ">" ? own > wanted : own < wanted);
            }) });
        }, (p, t, name, sign, value) => `Table.SelectRows(${p}, each ${fieldOf(name)} ${sign} ${literal(t, name, value)})`],
        removeErrors: ["Removed Errors", "Remove rows with errors", ["col"], (t, name) => copy(t, { rows: t.rows.filter((row) => !isError(row[place(t, name)])) }), (p, t, name) => `Table.RemoveRowsWithErrors(${p}, {${quote(name)}})`],
        replaceErrors: ["Replaced Errors", "Replace errors with null", ["col"], (t, name) => {
            const [result, at] = [copy(t), place(t, name)];
            for (const row of result.rows) if (isError(row[at])) row[at] = null;
            return result;
        }, (p, t, name) => `Table.ReplaceErrorValues(${p}, {{${quote(name)}, null}})`],
        fill: ["Filled Down", "Fill down", ["col"], (t, name) => {
            const [result, at] = [copy(t), place(t, name)];
            result.rows.forEach((row, r) => { if (row[at] === null && r) row[at] = result.rows[r - 1][at]; });
            return result;
        }, (p, t, name) => `Table.FillDown(${p}, {${quote(name)}})`],
        remove: ["Removed Columns", "Remove a column", ["col"], (t, name) => {
            const at = place(t, name);
            return { columns: t.columns.filter((_, i) => i !== at), rows: t.rows.map((row) => row.filter((_, i) => i !== at)) };
        }, (p, t, name) => `Table.RemoveColumns(${p}, {${quote(name)}})`],
        rename: ["Renamed Columns", "Rename a column", ["col", "name"], (t, name, fresh) => {
            const result = copy(t);
            result.columns[place(t, name)].name = fresh;
            return result;
        }, (p, t, name, fresh) => `Table.RenameColumns(${p}, {{${quote(name)}, ${quote(fresh)}}})`],
        custom: ["Added Custom", "Add a custom column", ["name", "formula"], (t, name, text) => {
            const run = formula(text);
            const values = t.rows.map((row) => run((column) => row[place(t, column)]));
            const kind = values.some((value) => typeof value === "string") ? "text" : "number";
            return { columns: [...t.columns, { name, type: kind }], rows: t.rows.map((row, r) => [...row, values[r]]) };
        }, (p, t, name, text) => `Table.AddColumn(${p}, ${quote(name)}, each ${text}, ${STEPS.custom[3](t, name, text).columns.at(-1).type === "text" ? "type text" : "type number"})`],
        index: ["Added Index", "Add an index column", [], (t) => ({ columns: [...t.columns, { name: "Index", type: "number" }], rows: t.rows.map((row, r) => [...row, r + 1]) }), (p) => `Table.AddIndexColumn(${p}, "Index", 1, 1, Int64.Type)`],
        sort: ["Sorted Rows", "Sort", ["col", "order"], (t, name, order) => {
            const at = place(t, name);
            const compare = (a, b) => (a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1);
            return copy(t, { rows: [...t.rows].sort((a, b) => compare(a[at], b[at]) * (order === "down" ? -1 : 1)) });
        }, (p, t, name, order) => `Table.Sort(${p}, {{${quote(name)}, Order.${order === "down" ? "Descending" : "Ascending"}}})`],
        group: ["Grouped Rows", "Group by", ["col", "how", "col2", "name"], (t, name, how, value, fresh) => {
            const at = place(t, name);
            const groups = new Map();
            for (const row of t.rows) {
                if (!groups.has(row[at])) groups.set(row[at], []);
                groups.get(row[at]).push(row);
            }
            return {
                columns: [{ ...t.columns[at] }, { name: fresh, type: "number" }],
                rows: [...groups].map(([label, rows]) => {
                    if (how === "count") return [label, rows.length];
                    const values = rows.map((row) => row[place(t, value)]).filter((item) => item !== null);
                    return [label, values.some((item) => typeof item !== "number") ? ERROR : values.length ? HOW[how][1](values) : null];
                }),
            };
        }, (p, t, name, how, value, fresh) => `Table.Group(${p}, {${quote(name)}}, {{${quote(fresh)}, each ${how === "count" ? "Table.RowCount(_)" : `${HOW[how][2]}(${fieldOf(value)})`}, type nullable number}})`],
        unpivot: ["Unpivoted Other Columns", "Unpivot the other columns", ["col"], (t, name) => {
            const at = place(t, name);
            return {
                columns: [{ ...t.columns[at] }, { name: "Attribute", type: "text" }, { name: "Value", type: t.columns.find((_, i) => i !== at).type }],
                rows: t.rows.flatMap((row) => t.columns.flatMap((column, i) => (i === at || row[i] === null ? [] : [[row[at], column.name, row[i]]]))),
            };
        }, (p, t, name) => `Table.UnpivotOtherColumns(${p}, {${quote(name)}}, "Attribute", "Value")`],
        pivot: ["Pivoted Column", "Pivot a column", ["col", "col2"], (t, name, value) => {
            const [a, b] = [place(t, name), place(t, value)];
            const names = [...new Set(t.rows.map((row) => row[a]))];
            const rest = t.columns.map((_, i) => i).filter((i) => i !== a && i !== b);
            const groups = new Map();
            for (const row of t.rows) {
                const own = key(rest.map((i) => row[i]));
                if (!groups.has(own)) groups.set(own, { labels: rest.map((i) => row[i]), sums: names.map(() => null) });
                const at = names.indexOf(row[a]);
                groups.get(own).sums[at] = (groups.get(own).sums[at] ?? 0) + row[b];
            }
            return { columns: [...rest.map((i) => ({ ...t.columns[i] })), ...names.map((text) => ({ name: String(text), type: "number" }))], rows: [...groups.values()].map(({ labels, sums }) => [...labels, ...sums]) };
        }, (p, t, name, value) => `Table.Pivot(${p}, List.Distinct(${p}${fieldOf(name)}), ${quote(name)}, ${quote(value)}, List.Sum)`],
        append: ["Appended Query", "Append a query", ["query"], (t, name, others) => {
            const other = others[name];
            const columns = [...t.columns.map((column) => ({ ...column })), ...other.columns.filter((column) => !t.columns.some((own) => own.name === column.name))];
            const fit = (table) => table.rows.map((row) => columns.map((column) => row[table.columns.findIndex((own) => own.name === column.name)] ?? null));
            return { columns, rows: [...fit(t), ...fit(other)] };
        }, (p, t, name) => `Table.Combine({${p}, ${id(name)}})`],
        merge: ["Merged Queries", "Merge with a query", ["query", "col", "join"], (t, name, own, join, others) => {
            const other = others[name];
            const [a, b] = [place(t, own), place(other, own)];
            const extra = other.columns.map((_, i) => i).filter((i) => join === "full" || i !== b);
            const label = (i) => (t.columns.some((column) => column.name === other.columns[i].name) ? `${name}.${other.columns[i].name}` : other.columns[i].name);
            if (join === "anti") return copy(t, { rows: t.rows.filter((row) => !other.rows.some((item) => item[b] === row[a])) });
            const rows = t.rows.flatMap((row) => {
                const found = other.rows.filter((item) => item[b] === row[a]);
                return found.length ? found.map((item) => [...row, ...extra.map((i) => item[i])]) : join === "inner" ? [] : [[...row, ...extra.map(() => null)]];
            });
            if (join === "full") rows.push(...other.rows.filter((item) => !t.rows.some((row) => row[a] === item[b])).map((item) => [...t.columns.map(() => null), ...extra.map((i) => item[i])]));
            return { columns: [...t.columns.map((column) => ({ ...column })), ...extra.map((i) => ({ ...other.columns[i], name: label(i) }))], rows };
        }, (p, t, name, own, join, others) => {
            const other = others[name];
            const nested = `Table.NestedJoin(${p}, {${quote(own)}}, ${id(name)}, {${quote(own)}}, ${quote(`${name} table`)}, JoinKind.${JOINS[join][1]})`;
            if (join === "anti") return `Table.RemoveColumns(${nested}, {${quote(`${name} table`)}})`;
            const extra = other.columns.filter((column) => join === "full" || column.name !== own).map((column) => column.name);
            return `Table.ExpandTableColumn(${nested}, ${quote(`${name} table`)}, ${list(extra)}, ${list(extra.map((text) => (t.columns.some((column) => column.name === text) ? `${name}.${text}` : text)))})`;
        }],
    };
    const argumentsOf = ([kind, ...values]) => (["append", "merge"].includes(kind) ? values : values);

    // The table after each step. A step that fails stops the rest.
    function run({ source, others = {} }, steps) {
        const states = [{ name: "Source", table: source, code: null }];
        const used = {};
        for (const step of steps) {
            const [kind] = step;
            const before = states.at(-1);
            const [base, , , change, code] = STEPS[kind];
            used[base] = (used[base] ?? 0) + 1;
            const name = used[base] === 1 ? base : `${base}${used[base] - 1}`;
            if (before.failed) {
                states.push({ name, table: before.table, failed: "An earlier step does not work.", code: "" });
                continue;
            }
            try {
                const table = change(before.table, ...argumentsOf(step), others);
                states.push({ name, table, code: code(id(before.name), before.table, ...argumentsOf(step), others) });
            } catch (problem) {
                states.push({ name, table: before.table, failed: problem.message, code: "" });
            }
        }
        return states;
    }
    const program = (states, first = "…") => `let\n${states.map(({ name, code }) => `    ${id(name)} = ${code ?? first}`).join(",\n")}\nin\n    ${id(states.at(-1).name)}`;

    const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const showCell = (value, type) => (value === null ? "<i>null</i>" : isError(value) ? '<b class="bad">Error</b>' : type === "date" ? Engine.format(value, "yyyy-mm-dd") : typeof value === "number" ? String(Number(value.toFixed(4))) : escape(value).replace(/^ | $/g, "␣") || "&nbsp;");
    const SIGN = { any: "ABC/123", text: "ABC", number: "123", date: "Date" };
    function toHtml({ columns, rows }, most = 10) {
        const count = (at, test) => rows.filter((row) => test(row[at])).length;
        const head = columns.map(({ name, type }, i) => {
            const notes = [[count(i, isError), "errors"], [count(i, (value) => value === null || value === ""), "empty"]].filter(([n]) => n).map(([n, text]) => `${n} ${n === 1 && text === "errors" ? "error" : text}`).join(", ");
            return `<th><small>${SIGN[type]}</small> ${escape(name)}${notes ? `<small class="bad"> ${notes}</small>` : ""}</th>`;
        }).join("");
        const body = rows.slice(0, most).map((row) => `<tr>${row.map((value, i) => `<td${columns[i].type === "number" ? ' class="number"' : ""}>${showCell(value, columns[i].type)}</td>`).join("")}</tr>`).join("\n");
        return `<table><thead><tr>${head}</tr></thead>\n<tbody>\n${body}\n</tbody></table>\n<p class="label">${rows.length} rows, ${columns.length} columns${rows.length > most ? `. You see the first ${most}.` : "."}</p>`;
    }

    // What is still different between two tables, in words. null means that they are equal.
    function difference(mine, wanted) {
        const names = (table) => table.columns.map(({ name }) => name);
        const [a, b] = [names(mine), names(wanted)];
        const missing = b.filter((name) => !a.includes(name));
        const extra = a.filter((name) => !b.includes(name));
        if (missing.length) return `A column is still missing: ${missing.join(", ")}.`;
        if (extra.length) return `This column does not belong in the result: ${extra.join(", ")}.`;
        for (const name of b) {
            const kinds = [mine, wanted].map((table) => table.columns.find((column) => column.name === name).type);
            if (kinds[0] !== kinds[1] && kinds.some((kind) => kind === "number" || kind === "date")) return `The column ${name} has the wrong type. It should be ${kinds[1] === "any" ? "text" : kinds[1]}.`;
        }
        if (mine.rows.length !== wanted.rows.length) return `Your table has ${mine.rows.length} rows, but the result needs ${wanted.rows.length}.`;
        const lines = (table) => table.rows.map((row) => key(b.map((name) => {
            const value = row[table.columns.findIndex((column) => column.name === name)];
            return typeof value === "number" ? Number(value.toFixed(6)) : value;
        }))).sort();
        const [x, y] = [lines(mine), lines(wanted)];
        const at = x.findIndex((line, i) => line !== y[i]);
        if (at < 0) return null;
        const rest = x.filter((line) => !y.includes(line));
        return `The size is right, but some values are not. One of your rows: ${JSON.parse(rest[0] ?? x[at]).map((value) => (value === null ? "null" : isError(value) ? "Error" : value === "" ? "(empty)" : `“${value}”`)).join(", ")}.`;
    }

    if (!inBrowser) {
        module.exports = { run, program, toHtml, difference, STEPS, quote, id, isError };
        return;
    }

    const make = (tag, properties = {}, ...children) => {
        const element = Object.assign(document.createElement(tag), properties);
        element.append(...children);
        return element;
    };
    const button = (text, act) => {
        const element = make("button", { type: "button", textContent: text });
        element.addEventListener("click", act);
        return element;
    };

    function build(box) {
        const config = JSON.parse(box.querySelector("script").textContent);
        const { task } = config;
        const view = box.querySelector(".query-table");
        let steps = structuredClone(config.steps);
        let chosen = steps.length;
        const bar = make("code", { className: "query-code" });
        const applied = make("ol", { className: "query-steps" });
        const form = make("div", { className: "xl-panel xl-form" });
        const all = make("pre", { hidden: true });
        const message = make("p", { className: "xl-message" });
        message.setAttribute("role", "status");
        const states = () => run(config, steps);
        const say = (text, look = "") => {
            message.textContent = text;
            message.className = `xl-message ${look}`;
        };

        function render() {
            const list = states();
            chosen = Math.min(chosen, list.length - 1);
            applied.replaceChildren(...list.map(({ name, failed }, i) => {
                const open = button(name, () => {
                    chosen = i;
                    say("");
                    render();
                    applied.querySelectorAll("li > button:first-child")[i].focus();
                });
                open.setAttribute("aria-pressed", String(i === chosen));
                const item = make("li", { className: failed ? "failed" : "" }, open);
                if (config.add && i) {
                    const away = button("✕", () => {
                        steps.splice(i - 1, 1);
                        chosen = Math.max(0, i - 1);
                        say(`The step “${name}” is gone. The source was never changed.`);
                        render();
                    });
                    away.setAttribute("aria-label", `Delete the step ${name}`);
                    item.append(away);
                }
                return item;
            }));
            const now = list[chosen];
            bar.textContent = now.code === null ? "= Source" : now.failed ? `This step does not work. ${now.failed}` : `= ${now.code}`;
            view.innerHTML = toHtml(now.table);
            all.textContent = program(list);
            if (config.add) drawForm(now.table);
        }

        const kinds = Object.keys(STEPS).filter((kind) => config.add === "all" ? !["append", "merge"].includes(kind) || Object.keys(config.others ?? {}).length : (config.add ?? "").split(/[ ,]+/).includes(kind));
        let kind = kinds[0];
        function drawForm(table) {
            const choice = (label, options, value) => {
                const field = make("select");
                for (const [own, text] of options) field.append(new Option(text, own, false, own === value));
                field.setAttribute("aria-label", label);
                return field;
            };
            const text = (label, width = 9) => {
                const field = make("input", { type: "text", size: width, autocomplete: "off", spellcheck: false });
                field.setAttribute("aria-label", label);
                return field;
            };
            const names = table.columns.map(({ name }) => [name, name]);
            const kindField = choice("New step", kinds.map((own) => [own, STEPS[own][1]]), kind);
            kindField.addEventListener("change", () => {
                kind = kindField.value;
                drawForm(table);
                form.querySelector("select").focus();
            });
            const inputs = STEPS[kind][2].map((part) => ({
                col: () => ["Column", choice("Column", names)],
                col2: () => ["Values from", choice("Values from", names, table.columns.findLast(({ type }) => type === "number")?.name)],
                kind: () => ["Type", choice("Type", [["text", "Text"], ["number", "Number"], ["date", "Date"]])],
                number: () => ["How many", text("How many", 3)],
                find: () => ["Find", text("Find")],
                with: () => ["Replace with", text("Replace with")],
                sign: () => ["Separator", text("Separator", 3)],
                is: () => ["Condition", choice("Condition", Object.entries(SIGNS))],
                value: () => ["Value", text("Value")],
                name: () => ["New name", text("New name")],
                formula: () => ["Formula =", text("Formula", 24)],
                order: () => ["Order", choice("Order", [["up", "Smallest first"], ["down", "Largest first"]])],
                how: () => ["Operation", choice("Operation", Object.entries(HOW).map(([own, [label]]) => [own, label]))],
                query: () => ["Query", choice("Query", Object.keys(config.others ?? {}).map((name) => [name, name]))],
                join: () => ["Keep", choice("Keep", Object.entries(JOINS).map(([own, [label]]) => [own, label]))],
            })[part]());
            form.replaceChildren(make("label", {}, "New step ", kindField), ...inputs.map(([label, field]) => make("label", {}, `${label} `, field)), button("Add step", () => {
                const values = inputs.map(([, field], i) => (STEPS[kind][2][i] === "number" ? Number(field.value) || 0 : field.value));
                if (STEPS[kind][2].some((part, i) => ["name", "formula"].includes(part) && !values[i].trim())) return say("Fill in every field first.", "wrong");
                if (STEPS[kind][2].includes("sign") && !values[1]) return say("Type the separator, for example a space or a comma.", "wrong");
                const fresh = [kind, ...values];
                const tried = run(config, [...steps.slice(0, chosen), fresh]).at(-1);
                if (tried.failed) return say(tried.failed, "wrong");
                steps.splice(chosen, 0, fresh);
                chosen += 1;
                say(chosen < steps.length ? "The step was added in the middle. All later steps ran again." : "");
                render();
            }));
        }

        const code = button("Show all M code", () => {
            all.hidden = !all.hidden;
            code.textContent = all.hidden ? "Show all M code" : "Hide the M code";
        });
        const actions = make("div", { className: "run" });
        if (task) actions.append(button("Check my query", () => {
            const mine = states().at(-1);
            const problem = mine.failed ?? difference(mine.table, run(config, task.steps).at(-1).table);
            say(problem ?? `Correct. ${task.done ?? ""}`, problem ? "wrong" : "right");
            if (!problem) Progress.solve(box);
        }));
        if (task?.hints?.length) {
            let shown = 0;
            actions.append(button("Hint", () => say(task.hints[Math.min(shown++, task.hints.length - 1)])));
        }
        actions.append(code, button("Reset", () => {
            steps = structuredClone(config.steps);
            chosen = steps.length;
            say("");
            render();
        }));
        box.classList.add("ready");
        view.before(make("p", { className: "label", textContent: "Applied steps" }), applied, bar);
        view.after(...(config.add ? [form] : []), actions, all, message);
        box.query = { set: (list) => { steps = list; chosen = list.length; render(); }, task };
        render();
    }
    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("figure.query").forEach(build));
})();
