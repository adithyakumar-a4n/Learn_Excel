// A small PivotTable. It also calculates the DAX measures of the data model lessons, and shows which rows each result uses.
(() => {
    "use strict";
    const E = globalThis.Engine ?? require("./engine.js");
    const DATES = { Month: "mmm yyyy", Quarter: "", Year: "yyyy" };

    // The value of a field in one row, with a text to show and a number or text to sort by
    function read(data, row, field) {
        const at = data.fields.indexOf(field);
        if (at >= 0) {
            const value = row[at];
            return field === "Date" ? { text: E.format(value, "d mmm yyyy"), order: value } : { text: String(value), order: value };
        }
        const serial = row[data.fields.indexOf("Date")];
        const [year, month] = E.format(serial, "yyyy-mm").split("-").map(Number);
        if (field === "Month") return { text: E.format(serial, DATES.Month), order: year * 12 + month };
        if (field === "Quarter") return { text: `Q${Math.ceil(month / 3)} ${year}`, order: year * 4 + Math.ceil(month / 3) };
        return { text: String(year), order: year };
    }
    const isDate = (field) => field === "Date" || field in DATES;

    const HOW = {
        Sum: (list) => list.reduce((a, b) => a + b, 0),
        Count: (list) => list.length,
        Average: (list) => (list.length ? HOW.Sum(list) / list.length : null),
        Max: (list) => (list.length ? Math.max(...list) : null),
        Min: (list) => (list.length ? Math.min(...list) : null),
    };

    // A context says which values are allowed, for example { City: ["Delhi"] }. "between" limits the dates.
    function rowsIn(data, context) {
        return data.rows.filter((row) => Object.entries(context).every(([field, allowed]) => {
            if (field === "between") {
                const date = row[data.fields.indexOf("Date")];
                return date >= allowed[0] && date <= allowed[1];
            }
            return allowed.includes(read(data, row, field).text);
        }));
    }

    // Measures: "sum Amount", "divide [A] [B]", "all City : [A]", "filter City=Delhi : [A]", "ytd : [A]", "lastyear : [A]"
    function measure(data, measures, spec, context, used) {
        const [head, inner] = spec.split(" : ");
        const [name, ...parts] = head.split(/\s+(?![^[]*\])/);
        const again = (text, next = context) => {
            const label = /^\[(.*)\]$/.exec(text)?.[1];
            return measure(data, measures, label ? measures.find((item) => item.name === label).spec : text, next, used);
        };
        const list = (field) => {
            const rows = rowsIn(data, context);
            rows.forEach((row) => used.add(row));
            return field ? rows.map((row) => row[data.fields.indexOf(field)]) : rows;
        };
        const without = (test) => Object.fromEntries(Object.entries(context).filter(([field]) => !test(field)));
        const span = () => {
            const dates = rowsIn(data, Object.fromEntries(Object.entries(context).filter(([field]) => isDate(field) || field === "between"))).map((row) => row[data.fields.indexOf("Date")]);
            return dates.length ? [Math.min(...dates), Math.max(...dates)] : null;
        };
        const start = (serial, format) => E.readDate(E.format(serial, format)).value;
        switch (name) {
            case "sum": case "average": case "max": case "min": {
                const values = list(parts[0]);
                return values.length ? HOW[name[0].toUpperCase() + name.slice(1)](values) : null;
            }
            case "count": return list().length || null;
            case "distinct": return new Set(list(parts[0])).size || null;
            case "sumx": {
                const rows = list();
                return rows.length ? HOW.Sum(rows.map((row) => parts.reduce((product, field) => product * row[data.fields.indexOf(field)], 1))) : null;
            }
            case "divide": {
                const [a, b] = parts.map((part) => again(part));
                return a === null || !b ? null : a / b;
            }
            case "minus": {
                const [a, b] = parts.map((part) => again(part));
                return a === null && b === null ? null : (a ?? 0) - (b ?? 0);
            }
            case "all": return again(inner, parts.length ? without((field) => parts.includes(field)) : {});
            case "allexcept": return again(inner, without((field) => !parts.includes(field)));
            case "filter": {
                const [field, value] = parts.join(" ").split("=");
                return again(inner, { ...context, [field]: value.split("|") });
            }
            case "ytd": case "running": {
                const dates = span();
                if (!dates) return null;
                return again(inner, { ...without((field) => isDate(field) || field === "between"), between: [name === "ytd" ? start(dates[1], "yyyy-01-01") : 0, dates[1]] });
            }
            case "lastyear": {
                const dates = span();
                if (!dates) return null;
                const from = E.parts.FUNCTIONS.EDATE.run(start(dates[0], "yyyy-mm-01"), -12);
                const to = E.parts.FUNCTIONS.EOMONTH.run(dates[1], -12);
                return again(inner, { ...without((field) => isDate(field) || field === "between"), between: [from, to] });
            }
        }
        throw new Error(`Unknown measure: ${spec}`);
    }

    // The whole table: the headings, the results, and the context of every cell
    function compute({ data, measures = [] }, { rows = [], cols = [], values, sort }, slicers = {}) {
        const base = Object.fromEntries(Object.entries(slicers).filter(([, list]) => list.length));
        const visible = rowsIn(data, base);
        const keys = (fields) => {
            const found = new Map();
            for (const row of visible) {
                const parts = fields.map((field) => read(data, row, field));
                found.set(parts.map(({ text }) => text).join("\n"), parts);
            }
            return [...found.values()].sort((a, b) => {
                for (let i = 0; i < a.length; i++) {
                    const [x, y] = [a[i].order, b[i].order];
                    if (x !== y) return typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
                }
                return 0;
            });
        };
        const context = (fields, key) => Object.fromEntries(fields.map((field, i) => [field, [key[i].text]]));
        const total = { total: true, context: {} };
        let down = rows.length ? keys(rows).map((key) => ({ key: key.map(({ text }) => text), context: context(rows, key) })) : [];
        const across = cols.length ? keys(cols).map((key) => ({ key: key.map(({ text }) => text), context: context(cols, key) })) : [];

        const value = (item, ...parts) => {
            const all = { ...base };
            for (const part of parts) for (const [field, list] of Object.entries(part.context)) all[field] = all[field] ? all[field].filter((text) => list.includes(text)) : list;
            const used = new Set();
            let result;
            if (item.measure) result = measure(data, measures, measures.find(({ name }) => name === item.measure).spec, all, used);
            else {
                const list = rowsIn(data, all);
                list.forEach((row) => used.add(row));
                result = list.length ? HOW[item.how ?? "Sum"](list.map((row) => row[data.fields.indexOf(item.field)])) : null;
            }
            return { result, used: [...used], context: all };
        };
        if (sort) down = down.map((row) => ({ row, by: value(values[0], row, total).result ?? 0 })).sort((a, b) => (sort === "down" ? b.by - a.by : a.by - b.by)).map(({ row }) => row);

        const columns = [...across, total];
        const lines = [...down, total];
        const grid = lines.map((row) => columns.flatMap((col) => values.map((item) => ({ ...value(item, row, col), item }))));
        // Show Values As
        const width = values.length;
        grid.forEach((line, r) => line.forEach((cell, c) => {
            const { show } = cell.item;
            cell.shown = cell.result;
            if (!show || cell.result === null) return;
            const last = grid.at(-1);
            const own = line.at(c % width - width);
            const before = grid[r - 1]?.[c];
            const share = (whole) => (whole ? cell.result / whole : null);
            if (show === "grand") cell.shown = share(last.at(c % width - width).result);
            if (show === "column") cell.shown = share(last[c].result);
            if (show === "row") cell.shown = share(own.result);
            if (show === "running") cell.shown = lines[r].total ? null : HOW.Sum(grid.slice(0, r + 1).map((other) => other[c].result ?? 0));
            if (show === "difference") cell.shown = lines[r].total || !before ? null : cell.result - (before.result ?? 0);
            if (show === "change") cell.shown = lines[r].total || !before?.result ? null : cell.result / before.result - 1;
            if (show === "rank") cell.shown = lines[r].total ? null : grid.slice(0, -1).filter((other) => (other[c].result ?? 0) > cell.result).length + 1;
        }));
        return { lines, columns, grid };
    }

    const SHOWS = { "": "Normal value", grand: "% of grand total", column: "% of column total", row: "% of row total", running: "Running total", difference: "Difference from the row above", change: "% change from the row above", rank: "Rank" };
    const PERCENT = new Set(["grand", "column", "row", "change"]);
    function showValue({ shown, item }, measures = []) {
        if (shown === null || shown === undefined) return "";
        const own = item.measure && measures.find(({ name }) => name === item.measure).format;
        if (own) return E.format(shown, own);
        if (PERCENT.has(item.show)) return E.format(shown, "0.0%");
        return E.format(shown, item.how === "Average" ? "#,##0.0" : "#,##0");
    }
    const titleOf = (item) => item.measure ?? (item.show ? SHOWS[item.show] : `${item.how ?? "Sum"} of ${item.field}`);

    // The table as plain HTML. The build script uses it too, so that the page works without JavaScript.
    function toHtml(config, setup, slicers) {
        const { lines, columns, grid } = compute(config, setup, slicers);
        const clean = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");
        const { rows = [], cols = [], values } = setup;
        const heads = columns.flatMap((col) => values.map((item) => {
            const name = col.total ? (cols.length ? "Total" : "") : col.key.join(" ");
            return `<th scope="col">${clean([name, values.length > 1 || !name ? titleOf(item) : ""].filter(Boolean).join(": "))}</th>`;
        }));
        const first = rows.length ? rows.map((field) => `<th scope="col">${clean(field)}</th>`) : ["<th></th>"];
        const body = lines.map((line, r) => {
            const width = Math.max(rows.length, 1);
            const label = line.total ? `<th scope="row" colspan="${width}">Grand Total</th>`
                : line.key.map((text, i) => `<th scope="row">${i < line.key.length - 1 && r && lines[r - 1].key?.slice(0, i + 1).join() === line.key.slice(0, i + 1).join() ? "" : clean(text)}</th>`).join("");
            return `<tr${line.total ? ' class="total"' : ""}>${label}${grid[r].map((cell, c) => `<td data-cell="${r},${c}">${showValue(cell, config.measures)}</td>`).join("")}</tr>`;
        });
        return `<table class="pivot-table"><thead><tr>${first.join("")}${heads.join("")}</tr></thead><tbody>${body.join("")}</tbody></table>`;
    }

    if (typeof module !== "undefined") {
        module.exports = { compute, toHtml, read, showValue };
        return;
    }

    // ---------- On the page ----------

    const { make, button } = globalThis.Sheet;
    const { short } = globalThis.Charts;

    function build(box) {
        const config = JSON.parse(box.querySelector("script").textContent);
        const { data, task, chart, measures = [] } = config;
        const result = box.querySelector(".pivot-result");
        const slicers = {};
        let setup = structuredClone(config.setup);
        let chosen = null;
        const controls = make("div", { className: "xl-panel xl-form" });
        const details = make("div", { className: "pivot-details" });
        const message = make("p", { className: "xl-message" });
        message.setAttribute("role", "status");

        const numeric = data.fields.filter((_, i) => typeof data.rows[0][i] === "number" && data.fields[i] !== "Date" && data.fields[i] !== "Order");
        const groups = [...data.fields.filter((field) => !numeric.includes(field) && field !== "Order"), ...(data.fields.includes("Date") ? Object.keys(DATES) : [])];
        const select = (label, options, value, change) => {
            const list = make("select");
            for (const [key, name] of Object.entries(options)) list.append(new Option(name, key, false, key === value));
            list.addEventListener("change", () => {
                change(list.value);
                chosen = null;
                render();
            });
            return make("label", {}, `${label} `, list);
        };
        const fields = Object.fromEntries([["", "(none)"], ...groups.map((field) => [field, field])]);

        function drawControls() {
            controls.replaceChildren();
            if (config.free) {
                const put = (area, place) => (field) => {
                    const list = [...(setup[area] ?? [])];
                    list[place] = field;
                    setup[area] = [...new Set(list.filter(Boolean))];
                };
                controls.append(select("Rows", fields, setup.rows?.[0] ?? "", put("rows", 0)));
                if (config.free > 1) controls.append(select("then", fields, setup.rows?.[1] ?? "", put("rows", 1)));
                controls.append(select("Columns", fields, setup.cols?.[0] ?? "", put("cols", 0)));
                if (measures.length) {
                    controls.append(select("Measure", Object.fromEntries(measures.map(({ name }) => [name, name])), setup.values[0].measure, (name) => { setup.values = [{ measure: name }]; }));
                } else {
                    controls.append(
                        select("Values", Object.fromEntries(numeric.map((field) => [field, field])), setup.values[0].field, (field) => { setup.values[0].field = field; }),
                        select("Summarise by", Object.fromEntries(Object.keys(HOW).map((how) => [how, how])), setup.values[0].how ?? "Sum", (how) => { setup.values[0].how = how; }),
                        select("Show as", SHOWS, setup.values[0].show ?? "", (show) => { setup.values[0].show = show; }),
                        select("Sort", { "": "by name", down: "largest first", up: "smallest first" }, setup.sort ?? "", (sort) => { setup.sort = sort; }));
                }
                controls.append(button("Reset", () => {
                    setup = structuredClone(config.setup);
                    for (const field of Object.keys(slicers)) delete slicers[field];
                    chosen = null;
                    message.textContent = "";
                    render();
                }));
            }
            for (const field of config.slicers ?? []) {
                const group = make("div", { className: "run slicer" }, make("strong", { textContent: field }));
                const names = new Map(data.rows.map((row) => read(data, row, field)).map((item) => [item.text, item.order]));
                for (const name of [...names].sort((a, b) => (a[1] > b[1] ? 1 : -1)).map(([text]) => text)) {
                    const own = slicers[field] ??= [];
                    const toggle = button(name, () => {
                        if (own.includes(name)) own.splice(own.indexOf(name), 1);
                        else own.push(name);
                        chosen = null;
                        render();
                    });
                    toggle.setAttribute("aria-pressed", String(own.includes(name)));
                    group.append(toggle);
                }
                controls.append(group);
            }
            controls.hidden = !controls.children.length;
        }

        function render() {
            // The controls are made again, so give the focus back to the one that somebody uses.
            const parts = () => [...controls.querySelectorAll("select, button")];
            const used = parts().indexOf(document.activeElement);
            drawControls();
            parts()[used]?.focus({ preventScroll: true });
            result.innerHTML = toHtml(config, setup, slicers);
            const { grid, lines, columns } = compute(config, setup, slicers);
            for (const cell of result.querySelectorAll("[data-cell]")) {
                if (!cell.textContent) continue;
                const open = button(cell.textContent, () => {
                    chosen = cell.dataset.cell;
                    render();
                    result.querySelector(`[data-cell="${chosen}"] button`)?.focus();
                });
                open.setAttribute("aria-pressed", String(cell.dataset.cell === chosen));
                cell.replaceChildren(open);
            }
            details.replaceChildren();
            if (chosen) {
                const [r, c] = chosen.split(",").map(Number);
                const { used, context, item } = grid[r][c];
                const filters = Object.entries(context).map(([field, list]) => `${field} is ${list.join(" or ")}`).join(", and ");
                const own = measures.find(({ name }) => name === item.measure);
                if (own) details.append(make("p", {}, "Filter context: ", make("strong", { textContent: filters || "nothing is filtered" }), "."), ...(own.dax ? [make("pre", {}, make("code", { textContent: `${own.name} := ${own.dax}` }))] : []), ...(own.note ? [make("p", { textContent: own.note })] : []));
                const rows = [...used].slice(0, 8);
                details.append(make("p", { textContent: `${used.length} of ${data.rows.length} rows are used${own ? "" : filters ? ` where ${filters}` : ""}${used.length > rows.length ? `. The first ${rows.length}:` : ":"}` }));
                const table = make("table", {}, make("thead", {}, make("tr", {}, ...data.fields.map((field) => make("th", { textContent: field })))),
                    make("tbody", {}, ...rows.map((row) => make("tr", {}, ...data.fields.map((field) => make("td", { textContent: read(data, row, field).text }))))));
                details.append(make("div", { className: "scroll" }, table));
            } else details.append(make("p", { className: "label", textContent: "Click a number to see the rows behind it." }));
            if (chart) {
                const parts = setup.cols?.length ? columns.filter((col) => !col.total) : columns;
                const inner = lines.filter((line) => !line.total);
                const at = (r, c) => grid[r][(setup.cols?.length ? c : columns.length - 1) * setup.values.length].shown;
                if (inner.length) globalThis.Charts.draw(chartBox, {
                    type: parts.length > 1 && chart === "column" ? "stacked" : chart, title: titleOf(setup.values[0]), format: PERCENT.has(setup.values[0].show) ? (value) => `${Math.round(value * 100)}%` : short,
                    labels: inner.map((line) => line.key.join(" ")),
                    series: parts.slice(0, 8).map((col, c) => ({ name: col.total ? titleOf(setup.values[0]) : col.key.join(" "), values: inner.map((_, r) => at(r, c)) })),
                });
                else chartBox.replaceChildren("Choose a field for the rows.");
            }
        }

        const chartBox = make("div", { className: "chart" });
        result.before(controls);
        result.after(...(chart ? [chartBox] : []), details, message);
        if (task) message.before(make("div", { className: "run" }, button("Check my table", () => {
            const same = (a = [], b = []) => a.join("|") === b.join("|");
            const [mine, wanted] = [setup.values[0], task.setup.values[0]];
            // Rows and columns may change places. Then “part of the row” has to become “part of the column”.
            const turned = !same(setup.rows, task.setup.rows);
            const show = turned ? { row: "column", column: "row" }[wanted.show] ?? wanted.show : wanted.show;
            const problem = !same(setup.rows, task.setup.rows) && !same(setup.rows, task.setup.cols) ? "Look at the field for the rows again. The question says what each line should be."
                : !same(setup.cols, task.setup.cols) && !same(setup.cols, task.setup.rows) ? "Look at the field for the columns again."
                    : mine.measure !== wanted.measure ? "The layout is right. Choose another measure."
                        : mine.field !== wanted.field ? "The layout is right. Is this the right number to summarise?"
                            : (mine.how ?? "Sum") !== (wanted.how ?? "Sum") ? "Look at how the values are summarised."
                                : (mine.show || "") !== (show || "") ? "The numbers are right. Now change how they are shown." : null;
            message.textContent = problem ?? `Correct. ${task.done ?? ""}`;
            message.className = `xl-message ${problem ? "wrong" : "right"}`;
            if (!problem) Progress.solve(box);
        })));
        render();
    }
    globalThis.Pivot = { compute, toHtml };
    document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("figure.pivot").forEach(build));
})();
