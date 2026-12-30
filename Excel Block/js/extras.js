// Tools for some practice sheets: sorting and filtering, colours that follow the data, rules for entries,
// a format bar and Goal Seek. A sheet asks for them in its options.
(() => {
    "use strict";
    const E = globalThis.Engine;
    const Sheet = globalThis.Sheet;
    const { make, button, extras } = Sheet;
    const inside = (range, r, c) => {
        const cells = E.cellsOf(range);
        const [a, b] = [cells[0], cells.at(-1)];
        return r >= a.r && r <= b.r && c >= a.c && c <= b.c;
    };
    const labelled = (label, control) => make("label", {}, `${label} `, control);
    const choose = (options, value) => {
        const select = make("select");
        for (const [key, label] of Object.entries(options)) select.append(new Option(label, key, key === value, key === value));
        return select;
    };

    // ---------- Sort and filter ----------

    // options.table is the range with headings, for example "A1:E9".
    extras.table = (sheet) => {
        if (!sheet.options.table) return;
        sheet.openFilter = (column) => {
            const cells = E.cellsOf(sheet.options.table);
            const [top, end] = [cells[0], cells.at(-1)];
            const values = new Map();
            for (let r = top.r + 1; r <= end.r; r++) values.set(sheet.show(r, column), sheet.book.get(sheet.sheet, r, column));
            const off = sheet.filters[column] ?? new Set();
            const boxes = [...values.keys()].map((text) => {
                const box = make("input", { type: "checkbox", checked: !off.has(text) });
                box.addEventListener("change", () => {
                    if (box.checked) off.delete(text);
                    else off.add(text);
                    sheet.filters[column] = off;
                    filter(sheet);
                });
                return make("label", {}, box, ` ${text || "(Blanks)"}`);
            });
            const numbers = [...values.values()].every((value) => typeof value === "number");
            sheet.panel.replaceChildren(
                make("p", {}, make("strong", { textContent: sheet.show(top.r, column) })),
                make("div", { className: "run" },
                    button(numbers ? "Sort smallest to largest" : "Sort A to Z", () => sort(sheet, column, 1)),
                    button(numbers ? "Sort largest to smallest" : "Sort Z to A", () => sort(sheet, column, -1)),
                    button("Clear filter", () => {
                        delete sheet.filters[column];
                        filter(sheet);
                        sheet.openFilter(column);
                    }),
                    button("Close", () => { sheet.panel.hidden = true; })),
                make("div", { className: "xl-choices" }, ...boxes),
            );
            sheet.panel.hidden = false;
        };
    };
    function filter(sheet) {
        const cells = E.cellsOf(sheet.options.table);
        const [top, end] = [cells[0], cells.at(-1)];
        const hidden = new Set();
        for (let r = top.r + 1; r <= end.r; r++) {
            if (Object.entries(sheet.filters).some(([c, off]) => off.has(sheet.show(r, Number(c))))) hidden.add(r);
        }
        sheet.book.hidden[sheet.sheet] = hidden;
        sheet.refresh();
        const total = end.r - top.r;
        sheet.say(hidden.size ? `${total - hidden.size} of ${total} rows are shown. The others are hidden, not deleted.` : "All rows are shown.");
    }
    function sort(sheet, column, direction) {
        const cells = E.cellsOf(sheet.options.table);
        const [top, end] = [cells[0], cells.at(-1)];
        const { compare } = E.parts;
        const rows = [];
        for (let r = top.r + 1; r <= end.r; r++) rows.push({ r, value: sheet.book.get(sheet.sheet, r, column) });
        rows.sort((a, b) => ((a.value === null) - (b.value === null)) || (a.value === null ? 0 : compare(a.value, b.value) * direction));
        const changes = rows.flatMap(({ r: from }, i) => {
            const r = top.r + 1 + i;
            return Array.from({ length: end.c - top.c + 1 }, (_, k) => ({ r, c: top.c + k, input: E.shift(sheet.book.input(sheet.sheet, from, top.c + k), r - from, 0) }));
        });
        sheet.change(changes, `Sorted by ${sheet.show(top.r, column)}. Whole rows moved together.`);
        filterAgain(sheet);
    }
    const filterAgain = (sheet) => { if (Object.keys(sheet.filters).length) filter(sheet); };

    // Small buttons in the headings, and the arrow of a dropdown list in a cell
    Sheet.pick = (sheet, cell) => {
        const rule = ruleAt(sheet, sheet.active.r, sheet.active.c);
        if (rule?.kind !== "list") return;
        const list = listOf(sheet, rule, sheet.active.r, sheet.active.c);
        const select = make("select", { className: "xl-pick", title: "Choose from the list" });
        select.setAttribute("aria-label", "Choose from the list");
        select.append(new Option("", "", true, true), ...list.map((item) => new Option(item, item)));
        select.addEventListener("change", () => {
            const { r, c } = sheet.active;
            sheet.change([{ r, c, input: select.value }]);
            sheet.select(r, c);
        });
        cell.append(select);
    };
    Sheet.afterRender = (sheet) => {
        sheet.showFormat?.();
        if (!sheet.options.table || !sheet.cells) return;
        const cells = E.cellsOf(sheet.options.table);
        for (let c = cells[0].c; c <= cells.at(-1).c; c++) {
            const cell = sheet.cells.get(`${cells[0].r},${c}`);
            const open = button(sheet.filters[c]?.size ? "▼" : "▾", () => sheet.openFilter(c));
            open.className = "xl-open";
            open.setAttribute("aria-label", `Sort or filter ${sheet.show(cells[0].r, c)}`);
            open.tabIndex = -1;
            cell?.append(open);
        }
    };

    // ---------- Data validation ----------

    // options.validation: [{ range, kind: whole | decimal | date | length | list | formula, a, b, list, message }]
    const ruleAt = (sheet, r, c) => sheet.options.validation?.find((rule) => (rule.sheet ?? sheet.sheet) === sheet.sheet && inside(rule.range, r, c));
    function listOf(sheet, rule, r, c) {
        if (!rule.list.startsWith("=")) return rule.list.split(",").map((item) => item.trim());
        const first = E.cellsOf(rule.range)[0];
        const value = E.calculate(sheet.book, sheet.sheet, r, c, E.shift(rule.list, r - first.r, c - first.c));
        if (E.isErr(value)) return [];
        return (Array.isArray(value) ? value.flat() : [value]).filter((item) => item !== null).map(String);
    }
    Sheet.validate = (sheet, r, c, input) => {
        const rule = ruleAt(sheet, r, c);
        if (!rule || input === "") return null;
        const book = sheet.book.clone();
        book.set(sheet.sheet, r, c, input);
        book.recalculate();
        const value = book.get(sheet.sheet, r, c);
        const between = (number) => number >= limit(rule.a, -Infinity) && number <= limit(rule.b, Infinity);
        const limit = (text, other) => (text === undefined || text === "" ? other : E.readDate(String(text))?.value ?? Number(text));
        const first = E.cellsOf(rule.range)[0];
        const good = {
            whole: () => Number.isInteger(value) && between(value),
            decimal: () => typeof value === "number" && between(value),
            date: () => typeof value === "number" && between(value),
            length: () => between(String(value).length),
            list: () => listOf(sheet, rule, r, c).some((item) => item.toLowerCase() === String(value).toLowerCase()),
            formula: () => E.calculate(book, sheet.sheet, r, c, E.shift(rule.a, r - first.r, c - first.c)) === true,
        }[rule.kind]();
        return good ? null : `${rule.message ?? "This value does not fit the rule of this cell."} Press Esc to cancel.`;
    };

    // ---------- Conditional formatting ----------

    const KINDS = { above: "greater than", below: "less than", equals: "equal to", text: "containing", top: "in the top", duplicates: "duplicates", formula: "where this formula is TRUE" };
    // options.rules: [{ range, kind, value, look: red | green | yellow | blue }], also scale, bars and icons
    Sheet.paint = (sheet) => {
        const painted = new Map();
        for (const rule of sheet.rules) {
            if ((rule.sheet ?? sheet.sheet) !== sheet.sheet) continue;
            const cells = E.cellsOf(rule.range).map(({ r, c }) => ({ r, c, value: sheet.book.get(sheet.sheet, r, c) }));
            const numbers = cells.map((cell) => cell.value).filter((value) => typeof value === "number").sort((a, b) => a - b);
            const [low, high] = [numbers[0], numbers.at(-1)];
            const target = String(rule.value ?? "").startsWith("=") && rule.kind !== "formula"
                ? E.calculate(sheet.book, sheet.sheet, 1, 1, rule.value) : E.parts.readNumber(String(rule.value ?? "")) ?? String(rule.value ?? "");
            const share = (value) => (high > low ? (value - low) / (high - low) : 1);
            for (const { r, c, value } of cells) {
                const key = `${r},${c}`;
                if (painted.has(key) && !["bars", "icons", "scale"].includes(rule.kind)) continue;
                const number = typeof value === "number";
                if (rule.kind === "scale") {
                    if (number) painted.set(key, { back: `color-mix(in srgb, #107c41 ${Math.round(share(value) * 55)}%, #fff)` });
                } else if (rule.kind === "bars") {
                    const part = Math.round((Math.max(value, 0) / high) * 100);
                    if (number) painted.set(key, { bar: `linear-gradient(90deg, var(--bar, #b9dcc7) ${part}%, transparent ${part}%)` });
                } else if (rule.kind === "icons") {
                    if (number) painted.set(key, { icon: share(value) >= 0.67 ? "▲" : share(value) >= 0.33 ? "▬" : "▼" });
                } else {
                    const first = E.cellsOf(rule.range)[0];
                    const fits = {
                        above: () => number && value > target,
                        below: () => number && value < target,
                        equals: () => value !== null && (number ? value === target : String(value).toLowerCase() === String(target).toLowerCase()),
                        text: () => String(value ?? "").toLowerCase().includes(String(target).toLowerCase()),
                        top: () => number && numbers.at(-Number(target)) !== undefined && value >= numbers.at(-Number(target)),
                        duplicates: () => value !== null && cells.filter((other) => other.value === value).length > 1,
                        formula: () => {
                            try {
                                const result = E.calculate(sheet.book, sheet.sheet, r, c, E.shift(rule.value, r - first.r, c - first.c));
                                return result === true || (typeof result === "number" && result !== 0);
                            } catch {
                                return false;
                            }
                        },
                    }[rule.kind]();
                    if (fits) painted.set(key, { look: rule.look ?? "green" });
                }
            }
        }
        return painted;
    };
    extras.rules = (sheet) => {
        if (!sheet.tools.has("rules")) return;
        const [rule] = sheet.options.rules;
        const kind = choose(KINDS, rule.kind);
        const value = make("input", { type: "text", value: rule.value ?? "", size: 14, spellcheck: false });
        const look = choose({ green: "green", red: "red", yellow: "yellow", blue: "blue" }, rule.look);
        const apply = () => {
            sheet.rules[0] = { ...rule, kind: kind.value, value: value.value.trim(), look: look.value };
            value.hidden = kind.value === "duplicates";
            if (kind.value === "formula") {
                try {
                    E.parse(value.value);
                } catch (problem) {
                    sheet.say(`Excel cannot read this formula yet. ${problem.message}`, "wrong");
                    return;
                }
            }
            sheet.say("");
            sheet.render();
        };
        value.setAttribute("aria-label", "Value or formula");
        for (const control of [kind, value, look]) control.addEventListener("change", apply);
        value.addEventListener("keydown", (event) => { if (event.key === "Enter") apply(); });
        const form = make("div", { className: "xl-panel xl-form" }, labelled(`In ${rule.range}, mark cells`, kind), value, labelled("in", look), button("Apply", apply));
        const { ruleTask } = sheet.options;
        if (ruleTask) form.append(button("Check my rule", () => {
            apply();
            const paint = (rules, book) => {
                const [oldRules, oldBook] = [sheet.rules, sheet.book];
                [sheet.rules, sheet.book] = [rules, book];
                const keys = [...Sheet.paint(sheet).keys()].sort().join(" ");
                [sheet.rules, sheet.book] = [oldRules, oldBook];
                return keys;
            };
            const model = [{ ...rule, ...ruleTask, look: "green" }];
            const good = [{}, ...(ruleTask.tests ?? [])].every((set) => {
                const book = sheet.start.clone();
                for (const [key, input] of Object.entries(set)) {
                    const { r, c } = E.fromA1(key);
                    book.set(sheet.sheet, r, c, String(input));
                }
                book.recalculate();
                return paint(sheet.rules, book) === paint(model, book);
            });
            sheet.say(good ? "Correct. It also works with other data." : ruleTask.hint, good ? "right" : "wrong");
            if (good) Progress.solve(sheet.figure);
        }));
        sheet.buttons.before(form);
        sheet.resetForm = () => {
            [kind.value, value.value, look.value] = [rule.kind, rule.value ?? "", rule.look ?? "green"];
        };
    };

    // ---------- Format bar ----------

    const FORMATS = { "": "General", "0.00": "Number", "₹#,##0.00": "Currency", "0%": "Percentage", "d mmm yyyy": "Date", "h:mm": "Time", "# ?/?": "Fraction" };
    extras.format = (sheet) => {
        if (!sheet.tools.has("format")) return;
        const each = (change) => {
            sheet.remember();
            const { r1, r2, c1, c2 } = sheet.area;
            const looks = sheet.looks[sheet.sheet];
            const first = looks.get(`${sheet.active.r},${sheet.active.c}`) ?? {};
            for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) looks.set(`${r},${c}`, { ...looks.get(`${r},${c}`), ...change(first) });
            sheet.render();
        };
        const code = make("input", { type: "text", size: 16, spellcheck: false, placeholder: "₹#,##0" });
        code.setAttribute("aria-label", "Format code");
        const list = choose(FORMATS, "");
        const setCode = (format) => {
            each(() => ({ format: format || "General" }));
            const { r, c } = sheet.active;
            const value = sheet.book.get(sheet.sheet, r, c);
            sheet.say(`${E.toA1(r, c)} still contains ${value === null ? "nothing" : E.format(value)}. It shows ${sheet.show(r, c) || "nothing"}.`);
        };
        list.addEventListener("change", () => {
            code.value = list.value;
            setCode(list.value);
        });
        const custom = button("Use code", () => setCode(code.value));
        code.addEventListener("keydown", (event) => { if (event.key === "Enter") setCode(code.value); });
        const bar = make("div", { className: "xl-panel xl-form" });
        const lists = { format: list };
        if (!sheet.tools.has("codes")) {
            const fill = choose({ "": "No fill", green: "Green", yellow: "Yellow", blue: "Blue", grey: "Grey", dark: "Dark green" }, "");
            fill.addEventListener("change", () => each(() => ({ fill: fill.value })));
            const align = choose({ "": "Normal", left: "Left", center: "Centre", right: "Right" }, "");
            align.addEventListener("change", () => each(() => ({ align: align.value })));
            Object.assign(lists, { fill, align });
            bar.append(
                button("Bold", () => each((look) => ({ bold: !look.bold }))),
                button("Italic", () => each((look) => ({ italic: !look.italic }))),
                button("Border", () => each((look) => ({ border: !look.border }))),
                button("Wrap text", () => each((look) => ({ wrap: !look.wrap }))),
                labelled("Fill", fill), labelled("Align", align));
        }
        bar.append(labelled("Number format", list), code, custom);
        // The lists show the look of the selected cells, and nothing if the cells differ or have another format.
        // Otherwise, a list that already says Currency could not give Currency to the next cell.
        sheet.showFormat = () => {
            const { r1, r2, c1, c2 } = sheet.area;
            const looks = sheet.looks[sheet.sheet];
            for (const [part, control] of Object.entries(lists)) {
                const found = new Set();
                for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) found.add(looks.get(`${r},${c}`)?.[part] || "");
                const [own] = found;
                control.value = found.size > 1 ? null : own === "General" ? "" : own;
            }
        };
        const old = sheet.resetForm;
        sheet.resetForm = () => {
            old?.();
            code.value = "";
        };
        const { formatTask } = sheet.options;
        if (formatTask) sheet.buttons.prepend(button("Check my format", () => {
            const wrong = E.cellsOf(formatTask.range).find(({ r, c }) => {
                const mine = sheet.looks[sheet.sheet].get(`${r},${c}`)?.format ?? "";
                const value = sheet.book.get(sheet.sheet, r, c);
                return [value, ...(formatTask.tests ?? [])].some((test) => E.format(test, mine) !== E.format(test, formatTask.code));
            });
            if (wrong) {
                const value = sheet.book.get(sheet.sheet, wrong.r, wrong.c);
                sheet.say(`${E.toA1(wrong.r, wrong.c)} should show ${E.format(value, formatTask.code)}. ${formatTask.hint ?? ""}`, "wrong");
            } else {
                sheet.say("Correct. The values did not change, only their look.", "right");
                Progress.solve(sheet.figure);
            }
        }));
        sheet.buttons.before(bar);
    };

    // ---------- Goal Seek ----------

    extras.goal = (sheet) => {
        const { goal } = sheet.options;
        if (!goal) return;
        const input = (value, label) => {
            const box = make("input", { type: "text", value, size: 7, spellcheck: false });
            box.setAttribute("aria-label", label);
            return box;
        };
        const [set, to, by] = [input(goal.set, "Set cell"), input(goal.to, "To value"), input(goal.by, "By changing cell")];
        const seek = () => {
            const good = (box) => /^\$?[A-Z]{1,2}\$?\d+$/i.test(box.value.trim());
            const target = E.parts.readNumber(to.value);
            if (!good(set) || !good(by) || target === null) return sheet.say("Write a cell such as B5, a number, and another cell.", "wrong");
            const [a, b] = [E.fromA1(set.value.trim()), E.fromA1(by.value.trim())];
            if (!sheet.book.input(sheet.sheet, a.r, a.c).startsWith("=")) return sheet.say("The first cell must contain a formula.", "wrong");
            if (sheet.book.input(sheet.sheet, b.r, b.c).startsWith("=")) return sheet.say("The cell to change must contain a value, not a formula.", "wrong");
            const book = sheet.book.clone();
            const run = (x) => {
                book.set(sheet.sheet, b.r, b.c, String(x));
                book.recalculate();
                const value = book.get(sheet.sheet, a.r, a.c);
                return typeof value === "number" ? value - target : NaN;
            };
            let x = Number(sheet.book.get(sheet.sheet, b.r, b.c)) || 0;
            let tries = 0;
            for (; tries < 100; tries++) {
                const y = run(x);
                if (Math.abs(y) < 1e-7) break;
                const h = Math.max(Math.abs(x) * 1e-4, 1e-6);
                const step = y / ((run(x + h) - y) / h);
                if (!Number.isFinite(step)) break;
                x -= step;
            }
            if (!(Math.abs(run(x)) < 1e-4)) return sheet.say("Goal Seek found no solution. Does the first cell depend on the second one?", "wrong");
            x = Number(x.toPrecision(10));
            sheet.change([{ r: b.r, c: b.c, input: String(x) }], `Found after ${tries + 1} tries: ${by.value.toUpperCase()} must be ${E.format(x)}.`);
        };
        sheet.buttons.before(make("div", { className: "xl-panel xl-form" }, labelled("Set cell", set), labelled("to value", to), labelled("by changing", by), button("Goal Seek", seek)));
    };
})();
