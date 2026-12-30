// Turns the tables in a lesson into practice sheets with a formula bar, explanations and checked tasks.
// Without JavaScript, each table still shows its values. The calculations are in engine.js.
//
// <figure class="xl" data-tools="copy steps search formulas" data-start="C2">
//     <figcaption>Title</figcaption>
//     <table data-name="Sheet1" data-rows="8" data-cols="5"> … <td data-input="=A2*2" data-format="₹#,##0">40</td>
//     <script type="application/json">{ "names": {}, "actions": [], "task": {} }</script>
// </figure>
(() => {
    "use strict";
    const E = globalThis.Engine;
    const COLOURS = ["#1a5fb4", "#a3192b", "#7a3fa0", "#1c6b3a", "#8a4b00", "#00697a"].map((colour, i) => `var(--ref${i + 1}, ${colour})`);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");

    function make(tag, props = {}, ...children) {
        const element = document.createElement(tag);
        for (const [key, value] of Object.entries(props)) {
            if (key in element) element[key] = value;
            else element.setAttribute(key, value);
        }
        element.append(...children);
        return element;
    }
    const button = (label, run) => {
        const element = make("button", { type: "button", textContent: label });
        element.addEventListener("click", run);
        return element;
    };

    const PART = "You can't change part of an array.";

    class Sheet {
        constructor(figure) {
            this.figure = figure;
            this.options = JSON.parse(figure.querySelector("script[type='application/json']")?.textContent ?? "{}");
            this.tools = new Set((figure.dataset.tools ?? "").split(" ").filter(Boolean));
            this.tables = [...figure.querySelectorAll("table")];
            this.load(this.tables.map((table) => ({
                name: table.dataset.name ?? "Sheet1",
                rows: Number(table.dataset.rows ?? table.rows.length),
                cols: Number(table.dataset.cols ?? table.rows[0].cells.length),
                cells: [...table.rows].flatMap((row, r) => [...row.cells].map((cell, c) => ({
                    r: r + 1,
                    c: c + 1,
                    input: cell.dataset.input ?? cell.textContent.trim(),
                    format: cell.dataset.format ?? "",
                    bold: cell.tagName === "TH",
                }))),
            })), this.options.names, this.options.arrays);
            this.build();
            this.reset();
        }

        // Read the starting values. The playground uses this for its other sets of data too.
        load(sheets, names = {}, arrays = []) {
            this.start = new E.Workbook();
            this.looks = this.startLooks = {};
            for (const { name, rows, cols, cells } of sheets) {
                this.start.addSheet(name, rows, cols);
                this.looks[name] = new Map();
                for (const cell of cells) {
                    this.start.set(name, cell.r, cell.c, cell.input);
                    if (cell.format || cell.bold) this.looks[name].set(`${cell.r},${cell.c}`, { format: cell.format, bold: cell.bold });
                }
            }
            for (const { sheet, range, formula } of arrays) this.start.setArray(sheet, range, formula);
            for (const [name, target] of Object.entries(names)) this.start.setName(name, target);
        }

        build() {
            const title = this.figure.querySelector("figcaption")?.textContent ?? "Practice sheet";
            this.nameBox = make("input", { type: "text", className: "xl-name", spellcheck: false, autocomplete: "off", title: "Name Box: type a cell and press Enter" });
            this.nameBox.setAttribute("aria-label", "Name Box: the selected cell");
            this.bar = make("textarea", { rows: 1, className: "xl-editor", spellcheck: false, autocomplete: "off", enterKeyHint: "done" }); // several lines in full screen, otherwise one
            this.bar.setAttribute("autocapitalize", "off");
            this.bar.setAttribute("aria-label", `Formula bar: ${title}`);
            this.ink = make("div", { className: "xl-ink", ariaHidden: "true" });
            this.cancelButton = button("✕", () => this.cancel());
            this.enterButton = button("✓", () => { if (this.commit(true)) this.select(this.active.r, this.active.c); });
            for (const [part, label] of [[this.cancelButton, "Cancel (Esc)"], [this.enterButton, "Enter"]]) {
                part.title = label;
                part.setAttribute("aria-label", label);
                part.className = "xl-key";
                part.tabIndex = -1;
                part.addEventListener("pointerdown", (event) => event.preventDefault()); // the cursor stays in the formula bar
            }
            this.hint = make("p", { className: "xl-hint" });
            // Signs that are hard to find on the keyboard of a phone. They appear in full screen, while you type.
            this.signs = make("div", { className: "xl-signs" }, ...["=", "(", ")", ":", ",", "$", '"', "+", "-", "*", "/", "&", "<", ">"].map((sign) => {
                const key = button(sign, () => this.typeSign(sign));
                key.tabIndex = -1;
                for (const type of ["pointerdown", "mousedown"]) key.addEventListener(type, (event) => event.preventDefault());
                return key;
            }));
            this.grid = make("table", { className: "xl-grid" });
            this.grid.setAttribute("role", "grid");
            this.grid.setAttribute("aria-label", title);
            this.layer = make("div", { className: "xl-layer", ariaHidden: "true" });
            this.scroller = make("div", { className: "xl-scroll" }, make("div", { className: "xl-area" }, this.grid, this.layer));
            this.status = make("p", { className: "xl-status" });
            this.tabs = make("div", { className: "xl-tabs" });
            this.buttons = make("div", { className: "run" });
            this.panel = make("div", { className: "xl-panel", hidden: true });
            this.message = make("p", { className: "xl-message" });
            this.message.setAttribute("role", "status");
            this.walk = make("div", { className: "xl-walk", hidden: true });

            const box = make("div", { className: "xl-box" },
                make("div", { className: "xl-bar" }, this.nameBox, this.cancelButton, this.enterButton, make("span", { className: "xl-fx", textContent: "fx", ariaHidden: "true" }), make("div", { className: "xl-field" }, this.bar, this.ink)),
                this.hint, this.signs, this.scroller, this.tabs, this.status);
            (this.tables[0].closest(".scroll") ?? this.tables[0]).before(box);
            for (const table of this.tables) (table.closest(".scroll") ?? table).remove();
            this.tray = make("div", { className: "xl-tray" }, this.buttons, this.panel, this.message, this.walk);
            box.after(this.tray);
            if (this.options.chart) {
                this.chart = make("div", { className: "xl-chart" });
                box.after(this.chart);
            }

            if (this.options.task) {
                // A task about formats has its own check: “Check my format” in extras.js.
                if (!this.options.formatTask) this.buttons.append(button("Check my answer", () => this.check()));
                this.buttons.append(button("Hint", () => this.giveHint()));
            }
            if (this.tools.has("copy")) {
                this.buttons.append(button("Copy down", () => this.copyOn(1, 0)));
                if (this.options.copyRight) this.buttons.append(button("Copy right", () => this.copyOn(0, 1)));
            }
            if (this.tools.has("array")) {
                const keys = button("Ctrl + Shift + Enter", () => {
                    if (this.editing) this.enterArray();
                    else this.say("Select the cells for the result, type the formula, and then press this instead of Enter.");
                });
                keys.addEventListener("pointerdown", (event) => event.preventDefault());
                this.buttons.append(keys);
            }
            if (this.tools.has("steps")) this.buttons.append(button("Show the steps", () => this.showSteps()));
            if (this.tools.has("search")) this.buttons.append(button("Show the search", () => this.showSearch()));
            if (this.tools.has("formulas")) {
                this.formulaButton = button("Show formulas", () => {
                    this.showFormulas = !this.showFormulas;
                    this.render();
                });
                this.formulaButton.setAttribute("aria-pressed", "false");
                this.buttons.append(this.formulaButton);
            }
            this.undoButton = button("Undo", () => this.undo());
            this.buttons.append(this.undoButton, button("Reset", () => {
                this.reset();
                this.say("The sheet is back at the start.");
            }));

            for (const add of Object.values(Sheet.extras)) add(this);

            if (this.options.actions) {
                const actions = make("div", { className: "run xl-actions" }, make("span", { textContent: "Try this:" }));
                for (const action of this.options.actions) actions.append(button(action.label, () => this.act(action)));
                this.buttons.before(actions);
            }
            this.addFullScreen(title);
            this.help = new globalThis.FunctionHelp.Helper(this);
            this.listen();
        }

        // ---------- Full screen ----------

        // The sheet covers the page by itself, because an iPhone allows real full screen only for videos.
        addFullScreen(title) {
            const caption = this.figure.querySelector("figcaption");
            this.growButton = button("Full screen", () => this.openFull(title));
            this.growButton.classList.add("xl-grow");
            this.closeButton = button("Close", () => history.back());
            this.closeButton.classList.add("xl-close");
            if (this.figure.closest(".playground")) this.buttons.append(this.growButton); // its title is hidden
            else caption.after(this.growButton);
            caption.after(this.closeButton);

            const view = globalThis.visualViewport;
            const fit = () => {
                if (!this.full || !view || view.scale > 1.05) return;
                // The keyboard of a phone lies over the page, so the sheet ends above it.
                Object.assign(this.figure.style, { top: `${view.offsetTop}px`, height: `${view.height}px` });
                this.figure.classList.toggle("xl-short", view.height < innerHeight * 0.75);
                // The buttons share one row, which slides, only if the sheet needs their space.
                this.figure.classList.remove("xl-tight");
                this.figure.classList.toggle("xl-tight", this.scroller.scrollHeight > this.scroller.clientHeight + 1);
                this.reveal();
            };
            this.fit = fit;
            for (const type of ["resize", "scroll"]) view?.addEventListener(type, fit);
            addEventListener("resize", fit);
            addEventListener("popstate", () => { if (this.full) this.leaveFull(); }); // the back button of a phone closes it too
            let wasEditing = false;
            this.figure.addEventListener("keydown", () => { wasEditing = this.editing; }, true);
            this.figure.addEventListener("keydown", (event) => {
                if (event.key === "Escape" && this.full && !wasEditing && event.target !== this.nameBox) history.back();
            });
        }
        openFull(title) {
            if (this.full) return;
            this.full = true;
            const { figure } = this;
            this.gap = make("div");
            this.gap.style.height = `${figure.offsetHeight}px`;
            figure.before(this.gap); // the page below keeps its place
            figure.classList.add("xl-full");
            figure.setAttribute("role", "dialog");
            figure.setAttribute("aria-modal", "true");
            figure.setAttribute("aria-label", title);
            document.documentElement.style.overflow = "hidden";
            this.asleep = [];
            for (let part = figure; part !== document.body; part = part.parentElement) {
                for (const other of part.parentElement.children) if (other !== part && !other.inert) this.asleep.push(other);
            }
            for (const other of this.asleep) other.inert = true;
            history.pushState({ sheet: true }, "");
            this.render();
            this.fit();
            this.cells.get(`${this.active.r},${this.active.c}`).focus({ preventScroll: true });
        }
        leaveFull() {
            if (this.editing && !this.commit()) this.cancel();
            this.full = false;
            const { figure } = this;
            for (const other of this.asleep) other.inert = false;
            this.gap.remove();
            figure.classList.remove("xl-full", "xl-short", "xl-tight");
            for (const name of ["role", "aria-modal", "aria-label"]) figure.removeAttribute(name);
            figure.style.top = figure.style.height = this.bar.style.height = "";
            document.documentElement.style.overflow = "";
            this.render();
            this.growButton.focus({ preventScroll: true });
        }
        reveal() {
            this.cells.get(`${this.active.r},${this.active.c}`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
        typeSign(sign) {
            if (!this.editing) this.bar.focus();
            const changed = sign === "$" && E.cycleRef(this.bar.value, this.bar.selectionStart); // like F4
            if (changed) {
                this.bar.value = changed.formula;
                this.bar.setSelectionRange(changed.caret, changed.caret);
            } else this.bar.setRangeText(sign, this.bar.selectionStart, this.bar.selectionEnd, "end");
            this.pointing = null;
            this.quick = false;
            this.help.open = false;
            this.render();
        }

        reset() {
            this.stopEditing();
            this.closeWalk();
            this.book = this.start.clone();
            this.looks = Object.fromEntries(Object.entries(this.startLooks).map(([name, looks]) => [name, new Map(looks)]));
            this.rules = structuredClone(this.options.rules ?? []);
            this.filters = {};
            this.panel.hidden = true; // its boxes belong to the old filters
            this.past = [];
            this.resetForm?.();
            this.sheet = this.options.sheet ?? [...this.book.sheets.keys()][0];
            const start = E.fromA1(this.figure.dataset.start ?? "A1");
            this.active = start;
            this.end = start;
            this.answered = 0;
            this.say("");
            this.refresh();
        }

        // ---------- Drawing ----------

        refresh() {
            this.book.recalculate();
            this.drawGrid();
            this.render();
            if (this.chart) globalThis.Charts.fromSheet(this);
            this.figure.dispatchEvent(new CustomEvent("sheetchange"));
        }

        drawGrid() {
            const { rows, cols } = this.book.sheets.get(this.sheet);
            const key = [this.sheet, rows, cols, ...this.book.sheets.keys()].join("\n"); // a macro can add a sheet
            if (key === this.drawn) return;
            this.drawn = key;
            const head = make("tr", {}, make("td", { className: "xl-corner", title: "Select all" }));
            this.heads = { r: new Map(), c: new Map() };
            for (let c = 1; c <= cols; c++) {
                const label = make("th", { scope: "col", textContent: E.colName(c) });
                this.heads.c.set(c, label);
                head.append(label);
            }
            const body = make("tbody");
            this.cells = new Map();
            for (let r = 1; r <= rows; r++) {
                const label = make("th", { scope: "row", textContent: r });
                this.heads.r.set(r, label);
                const row = make("tr", {}, label);
                for (let c = 1; c <= cols; c++) {
                    const cell = make("td", { tabIndex: -1 });
                    cell.setAttribute("role", "gridcell");
                    cell.dataset.at = `${r},${c}`;
                    this.cells.set(`${r},${c}`, cell);
                    row.append(cell);
                }
                body.append(row);
            }
            this.grid.replaceChildren(make("thead", {}, head), body);

            this.tabs.hidden = this.book.sheets.size < 2;
            this.tabs.replaceChildren(...[...this.book.sheets.keys()].map((name) => {
                const tab = button(name, () => this.openSheet(name));
                tab.setAttribute("aria-pressed", String(name === this.sheet));
                return tab;
            }));
        }

        openSheet(name) {
            if (this.editing && !this.commit()) return;
            this.closeWalk();
            this.sheet = name;
            this.active = this.end = { r: 1, c: 1 };
            this.drawGrid();
            this.render();
        }

        get area() {
            return {
                r1: Math.min(this.active.r, this.end.r), r2: Math.max(this.active.r, this.end.r),
                c1: Math.min(this.active.c, this.end.c), c2: Math.max(this.active.c, this.end.c),
            };
        }

        render() {
            const { r1, r2, c1, c2 } = this.area;
            const looks = this.looks[this.sheet];
            const input = this.book.input(this.sheet, this.active.r, this.active.c);
            const formula = this.editing ? this.bar.value : input;
            const refs = this.references(formula);
            const spill = this.book.spillAt(this.sheet, this.active.r, this.active.c);
            const array = this.book.arrayAt(this.sheet, this.active.r, this.active.c);
            for (const [r, label] of this.heads.r) label.classList.toggle("on", r >= r1 && r <= r2);
            for (const [c, label] of this.heads.c) label.classList.toggle("on", c >= c1 && c <= c2);

            const painted = Sheet.paint ? Sheet.paint(this) : new Map();
            const hidden = this.book.hidden[this.sheet];
            for (const [key, cell] of this.cells) {
                const [r, c] = key.split(",").map(Number);
                if (c === 1) cell.parentElement.hidden = Boolean(hidden?.has(r));
                const paint = painted.get(key);
                const value = this.book.get(this.sheet, r, c);
                const look = looks.get(key);
                const own = this.book.input(this.sheet, r, c);
                const here = r === this.active.r && c === this.active.c;
                const shown = here && this.editing ? this.bar.value
                    : this.showFormulas && own.startsWith("=") ? (this.book.arrayAt(this.sheet, r, c) ? `{${own}}` : own) : this.show(r, c);
                const ref = refs.find((item) => item.sheet === this.sheet && r >= item.r1 && r <= item.r2 && c >= item.c1 && c <= item.c2);
                const walk = this.frame?.cells.findLast((item) => item.sheet === this.sheet && item.r === r && item.c === c);

                // While you type, the text may be wider than its column, as in Excel.
                cell.replaceChildren(here && this.editing ? make("span", { className: "xl-typing" }, make("span", {}, ...this.coloured(shown, refs))) : shown);
                cell.className = [
                    typeof value === "number" && !this.showFormulas ? "number" : "",
                    typeof value === "boolean" || E.isErr(value) ? "centre" : "",
                    E.isErr(value) || (typeof value === "string" && !own.startsWith("=") && /^\s*[-+]?\d+([.,]\d+)*\s*$/.test(value)) ? "flag" : "",
                    E.isErr(value) ? "error" : "",
                    look?.bold ? "bold" : "",
                    look?.italic ? "italic" : "",
                    look?.wrap ? "wrap" : "",
                    look?.align ? `to-${look.align}` : "",
                    look?.border ? "border" : "",
                    look?.fill ? `fill-${look.fill}` : "",
                    paint?.look ? `paint-${paint.look}` : "",
                    r >= r1 && r <= r2 && c >= c1 && c <= c2 ? "selected" : "",
                    here ? "active" : "",
                    this.targets?.has(`${this.sheet}!${key}`) ? "target" : "",
                    ref && !this.frame ? "ref" : "",
                    walk ? `walk-${walk.kind}` : "",
                ].filter(Boolean).join(" ");
                cell.style.setProperty("--ref", ref ? ref.colour : "");
                cell.style.backgroundColor = paint?.back ?? look?.back ?? "";
                cell.style.backgroundImage = paint?.bar ?? "";
                cell.style.color = typeof value === "number" && look?.format ? E.formatCode(value, look.format).colour ?? look.ink ?? "" : look?.ink ?? "";
                if (paint?.icon) cell.prepend(make("span", { className: "xl-icon", textContent: paint.icon }));
                if (here && !this.editing) Sheet.pick?.(this, cell);
                cell.tabIndex = here ? 0 : -1;
                cell.setAttribute("aria-selected", String(r >= r1 && r <= r2 && c >= c1 && c <= c2));
            }
            if (!this.editing) {
                const corner = this.cells.get(`${r2},${c2}`);
                const handle = make("span", { className: "xl-handle", ariaHidden: "true", title: "Drag to copy" });
                corner?.append(handle);
            }

            const many = r1 !== r2 || c1 !== c2;
            if (document.activeElement !== this.nameBox) this.nameBox.value = many && this.dragging ? `${r2 - r1 + 1}R x ${c2 - c1 + 1}C` : E.toA1(this.active.r, this.active.c);
            // A spilled cell shows the formula of the first cell in grey. A classic array shows curly brackets.
            const ghost = !this.editing && !input && spill;
            if (!this.editing) this.bar.value = array ? `{${input}}` : ghost ? this.book.input(this.sheet, spill.r1, spill.c1) : input;
            this.bar.classList.toggle("ghost", Boolean(ghost));
            this.bar.classList.toggle("inked", Boolean(this.editing) && formula.startsWith("="));
            this.ink.replaceChildren(...(this.editing && formula.startsWith("=") ? this.coloured(formula, refs) : []));
            if (this.full) { // the formula bar grows with the formula
                this.bar.style.height = "auto";
                this.bar.style.height = `${this.bar.scrollHeight}px`;
            }
            this.ink.scrollLeft = this.bar.scrollLeft;
            this.ink.scrollTop = this.bar.scrollTop;
            this.cancelButton.disabled = this.enterButton.disabled = !this.editing;
            this.boxes = [
                ...(spill ? [{ ...spill, kind: spill.blocked ? "spill blocked" : "spill" }] : []),
                ...(this.frame ? [] : refs.filter((ref) => ref.sheet === this.sheet).map((ref) => ({ ...ref, kind: this.editing ? "reference edit" : "reference" }))),
                { r1, r2, c1, c2, kind: "selection" },
            ];
            this.placeBoxes();
            this.renderStatus();
            this.undoButton.disabled = this.past.length === 0;
            if (this.formulaButton) {
                this.formulaButton.textContent = this.showFormulas ? "Show results" : "Show formulas";
                this.formulaButton.setAttribute("aria-pressed", String(Boolean(this.showFormulas)));
            }
            this.renderHint(formula, refs);
            Sheet.afterRender?.(this);
        }

        // The frames around cells: the selection, the cells that a formula uses, and the result of a dynamic array.
        placeBoxes() {
            const { rows, cols } = this.limits();
            const hidden = this.book.hidden[this.sheet];
            this.layer.replaceChildren(...this.boxes.flatMap(({ r1, r2, c1, c2, kind, colour }) => {
                [r2, c2] = [Math.min(r2, rows), Math.min(c2, cols)];
                while (r1 < r2 && hidden?.has(r1)) r1 += 1;
                while (r2 > r1 && hidden?.has(r2)) r2 -= 1;
                const [first, last] = [this.cells.get(`${r1},${c1}`), this.cells.get(`${r2},${c2}`)];
                if (!first || !last || !last.offsetWidth) return [];
                const box = make("div", { className: `xl-frame ${kind}` });
                box.style.left = `${first.offsetLeft - 1}px`;
                box.style.top = `${first.offsetTop - 1}px`;
                box.style.width = `${last.offsetLeft + last.offsetWidth - first.offsetLeft + 1}px`;
                box.style.height = `${last.offsetTop + last.offsetHeight - first.offsetTop + 1}px`;
                if (colour) box.style.setProperty("--ref", colour);
                return [box];
            }));
        }

        // The line below the sheet: what Excel is doing, and quick facts about the selected cells.
        renderStatus() {
            const { r1, r2, c1, c2 } = this.area;
            const mode = !this.editing ? "Ready" : this.pointing ? "Point" : this.quick ? "Enter" : "Edit";
            const values = [];
            let look = "";
            for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) {
                const value = this.book.hidden[this.sheet]?.has(r) ? null : this.book.get(this.sheet, r, c);
                if (value === null) continue;
                values.push(value);
                if (typeof value === "number") look ||= this.codeOf(r, c);
            }
            const numbers = values.filter((value) => typeof value === "number");
            const sum = numbers.reduce((total, value) => total + value, 0);
            const facts = values.length < 2 ? [] : [`Count: ${values.length}`];
            if (facts.length && numbers.length && !values.some(E.isErr)) {
                facts.unshift(`Average: ${E.format(sum / numbers.length, look)}`);
                facts.push(`Sum: ${E.format(sum, look)}`);
            }
            this.status.replaceChildren(make("span", { textContent: mode }), ...facts.map((text) => make("span", { textContent: text })));
        }

        // A formula with its references in the colours of their frames
        coloured(formula, refs) {
            if (!formula.startsWith("=")) return [formula];
            const parts = [];
            let at = 0;
            for (const token of E.tokenize(formula, true)) {
                if (token.type !== "ref") continue;
                const name = E.refText(E.refNode(token)).replaceAll("$", "");
                const ref = refs.find((item) => item.name.replaceAll("$", "") === name);
                const part = make("span", { textContent: token.raw });
                part.style.color = ref?.colour ?? "";
                parts.push(formula.slice(at, token.start), part);
                at = token.end;
            }
            return [...parts, formula.slice(at)];
        }

        // The format of a cell: the chosen one, or the one that Excel takes over from other cells.
        codeOf(r, c, sheet = this.sheet) {
            const look = (name, row, col) => this.looks[name]?.get(`${row},${col}`)?.format;
            return look(sheet, r, c) || E.autoFormat(this.book, sheet, r, c, look);
        }

        // The text that a cell shows, with the format of the cell.
        show(r, c, sheet = this.sheet) {
            return E.format(this.book.get(sheet, r, c), this.codeOf(r, c, sheet));
        }

        // The references of a formula, each with a colour, as in Excel.
        references(formula) {
            if (!formula.startsWith("=")) return [];
            const found = [];
            for (const token of E.tokenize(formula, true)) {
                if (token.type !== "ref") continue;
                const node = E.refNode(token);
                const sheet = node.sheet ? this.book.findSheet(node.sheet) : this.sheet;
                let end = node.b ?? node.a;
                if (node.spill && sheet) {
                    const whole = this.book.arrayAt(sheet, node.a.r, node.a.c) ?? this.book.spillAt(sheet, node.a.r, node.a.c);
                    if (whole && whole.r1 === node.a.r && whole.c1 === node.a.c) end = { r: whole.r2, c: whole.c2 };
                }
                const name = E.refText(node);
                const known = found.find((item) => item.name.replaceAll("$", "") === name.replaceAll("$", ""));
                if (known) continue;
                found.push({
                    name, sheet, colour: COLOURS[found.length % COLOURS.length],
                    r1: Math.min(node.a.r, end.r), r2: Math.max(node.a.r, end.r),
                    c1: Math.min(node.a.c, end.c), c2: Math.max(node.a.c, end.c),
                });
            }
            return found;
        }

        // Below the formula bar: help.js explains the function you type. Otherwise, the cells that the formula uses.
        renderHint(formula, refs) {
            if (this.help.show()) return;
            if (refs.length) {
                this.hint.replaceChildren(...refs.map((ref) => {
                    const single = ref.r1 === ref.r2 && ref.c1 === ref.c2;
                    const known = ref.sheet && ref.c1 <= this.book.sheets.get(ref.sheet).cols;
                    const value = single && known ? this.book.get(ref.sheet, ref.r1, ref.c1) : null;
                    const says = !single ? "" : value === null ? " is empty" : ` is ${this.show(ref.r1, ref.c1, ref.sheet)}`;
                    const chip = make("span", { className: "xl-chip", textContent: ref.name + says });
                    chip.style.setProperty("--ref", ref.colour);
                    return chip;
                }));
                const array = !this.editing && this.book.arrayAt(this.sheet, this.active.r, this.active.c);
                if (array) this.hint.append(array.r1 === array.r2 && array.c1 === array.c2 ? "A classic array formula" : `One classic formula for ${array.range}`);
            } else {
                const value = this.book.get(this.sheet, this.active.r, this.active.c);
                const own = this.book.input(this.sheet, this.active.r, this.active.c);
                const spill = this.book.spillAt(this.sheet, this.active.r, this.active.c);
                this.hint.textContent = this.editing ? "Press Enter to finish, or Esc to cancel."
                    : !own && spill ? `This value spills from ${E.toA1(spill.r1, spill.c1)}. Change the formula there.`
                        : own ? "Select a cell, then type to change it." : "This cell is empty. Type a value, or a formula that begins with =.";
            }
        }

        say(text, kind = "") {
            this.message.textContent = text;
            this.message.className = `xl-message ${kind}`;
        }

        // ---------- Selecting ----------

        limits() {
            return this.book.sheets.get(this.sheet);
        }
        select(r, c, extend = false, focus = true) {
            const { rows, cols } = this.limits();
            const place = { r: Math.min(Math.max(r, 1), rows), c: Math.min(Math.max(c, 1), cols) };
            if (this.frame) this.closeWalk();
            this.end = place;
            if (!extend) this.active = place;
            this.render();
            const cell = this.cells.get(`${this.active.r},${this.active.c}`);
            if (focus) cell.focus({ preventScroll: extend });
        }

        // ---------- Editing ----------

        edit(text = null) {
            if (this.frame) this.closeWalk();
            this.editing = true;
            this.quick = text !== null; // after typing straight into a cell, the arrow keys finish the entry
            this.bar.focus();
            this.bar.value = text ?? this.book.input(this.sheet, this.active.r, this.active.c);
            this.bar.setSelectionRange(this.bar.value.length, this.bar.value.length);
            this.render();
        }
        stopEditing() {
            this.editing = false;
            this.pointing = null;
        }
        cancel() {
            this.stopEditing();
            this.say("");
            this.select(this.active.r, this.active.c);
        }
        // Store what is in the formula bar. The result is false when Excel would refuse it.
        commit(entered = false) {
            let input = this.bar.value.trim();
            const { r, c } = this.active;
            const array = this.book.arrayAt(this.sheet, r, c);
            const alone = array && array.r1 === array.r2 && array.c1 === array.c2;
            // Enter turns a classic formula in one cell into a normal one, as in Excel.
            if (input === this.book.input(this.sheet, r, c) && !(alone && entered)) {
                this.stopEditing();
                this.render();
                return true;
            }
            if (input.startsWith("=") && input.length > 1) {
                try {
                    input = E.complete(input);
                } catch (problem) {
                    this.say(`Excel cannot read this formula yet. ${problem.message}`, "wrong");
                    this.bar.focus();
                    return false;
                }
            }
            const refused = Sheet.validate?.(this, r, c, input);
            if (refused) {
                this.say(refused, "wrong");
                this.bar.focus();
                this.bar.select();
                return false;
            }
            if (this.partOfArray([{ r, c }])) {
                this.say(`${PART} To change the formula, press Ctrl + Shift + Enter. Esc cancels.`, "wrong");
                this.bar.focus();
                return false;
            }
            this.stopEditing();
            this.change([{ r, c, input }]);
            return true;
        }

        // Ctrl + Shift + Enter: one classic formula for all selected cells
        enterArray() {
            let input = this.bar.value.trim();
            if (!input.startsWith("=") || input.length < 2) {
                if (this.commit()) this.select(this.active.r, this.active.c);
                return;
            }
            try {
                input = E.complete(input);
            } catch (problem) {
                this.say(`Excel cannot read this formula yet. ${problem.message}`, "wrong");
                return this.bar.focus();
            }
            const { r1, c1, r2, c2 } = this.book.arrayAt(this.sheet, this.active.r, this.active.c) ?? this.area;
            const range = r1 === r2 && c1 === c2 ? E.toA1(r1, c1) : `${E.toA1(r1, c1)}:${E.toA1(r2, c2)}`;
            this.stopEditing();
            this.active = { r: r1, c: c1 };
            this.end = { r: r2, c: c2 };
            this.change([{ r: r1, c: c1, range, input }]);
            this.cells.get(`${r1},${c1}`).focus({ preventScroll: true });
        }

        // Is only a part of a classic array among these cells?
        partOfArray(cells) {
            const keys = new Set(cells.flatMap(({ sheet = this.sheet, r, c, range }) => (range ? E.cellsOf(range) : [{ r, c }]).map((cell) => `${sheet}!${cell.r},${cell.c}`)));
            for (const [name, sheet] of this.book.sheets) for (const [key, { array }] of sheet.cells) {
                if (array && keys.has(`${name}!${key}`) && E.cellsOf(array.range).some(({ r, c }) => !keys.has(`${name}!${r},${c}`))) return true;
            }
            return false;
        }

        // Change cells of the open sheet, and keep the old workbook for Undo.
        change(cells, message = null) {
            if (this.partOfArray(cells)) return this.say(`${PART} Select all its cells first: Ctrl + / does that.`, "wrong");
            this.remember();
            const { rows, cols } = this.limits();
            const before = new Set(this.book.blocked);
            for (const { sheet = this.sheet, r, c, range, input } of cells) {
                if (range) this.book.setArray(sheet, range, input);
                else if (sheet !== this.sheet || (r <= rows && c <= cols)) this.book.set(sheet, r, c, input);
            }
            this.refresh();
            const { r, c, range } = cells[0] ?? this.active;
            const stopped = [...this.book.blocked].find((place) => !before.has(place) && place !== `${this.sheet}!${r},${c}`);
            if (message === null && stopped && cells.length === 1) message = `${E.toA1(...stopped.split("!").at(-1).split(",").map(Number))} now shows #SPILL!, because ${E.toA1(r, c)} is in its way. Empty the cell, or press Undo.`;
            if (message === null && range) message = this.describe(r, c) || `${range} ${range.includes(":") ? "share" : "contains"} one classic array formula. Excel shows it in curly brackets.`;
            this.say(message ?? this.describe(r, c));
        }
        remember() {
            this.past.push({
                book: this.book.clone(),
                looks: Object.fromEntries(Object.entries(this.looks).map(([name, looks]) => [name, new Map(looks)])),
                filters: Object.fromEntries(Object.entries(this.filters).map(([column, off]) => [column, new Set(off)])),
            });
            if (this.past.length > 50) this.past.shift();
        }
        // Explain an error in plain words.
        describe(r, c) {
            const value = this.book.get(this.sheet, r, c);
            if (this.book.circular.size) return "This formula uses its own cell. Excel calls this a circular reference and shows a warning.";
            if (!E.isErr(value)) return "";
            return `${E.toA1(r, c)} shows ${value.err}. ${value.detail ?? E.ERRORS[value.err] ?? ""}`;
        }
        undo() {
            if (!this.past.length) return;
            this.stopEditing();
            this.closeWalk();
            this.code?.stop(); // a macro that waits for its next line belongs to the newer workbook
            ({ book: this.book, looks: this.looks, filters: this.filters } = this.past.pop());
            this.panel.hidden = true;
            if (!this.book.sheets.has(this.sheet)) { // the open sheet came from a macro
                this.sheet = [...this.book.sheets.keys()][0];
                this.active = this.end = { r: 1, c: 1 };
            }
            this.refresh();
            this.say("Undone.");
        }

        // While a formula waits for a cell, a click on a cell writes its reference.
        wantsReference() {
            return this.editing && this.bar.value.startsWith("=")
                && (this.pointing || /[=(,+\-*/^&<>:]\s*$/.test(this.bar.value.slice(0, this.bar.selectionStart)));
        }
        point(r, c, extend) {
            const { value } = this.bar;
            if (!extend) {
                const from = this.pointing?.from ?? this.bar.selectionStart;
                const to = this.pointing?.to ?? this.bar.selectionEnd;
                this.pointing = { r, c, from, to };
            }
            const { pointing } = this;
            const [a, b] = [pointing, { r, c }];
            const first = E.toA1(Math.min(a.r, b.r), Math.min(a.c, b.c));
            const last = E.toA1(Math.max(a.r, b.r), Math.max(a.c, b.c));
            // The whole result of a dynamic array gets the short form with #. A classic array does not.
            const spill = this.book.spillAt(this.sheet, Math.min(a.r, b.r), Math.min(a.c, b.c));
            const whole = spill && !spill.blocked && first === E.toA1(spill.r1, spill.c1) && last === E.toA1(spill.r2, spill.c2);
            const reference = whole ? `${first}#` : first === last ? first : `${first}:${last}`;
            this.bar.value = value.slice(0, pointing.from) + reference + value.slice(pointing.to);
            pointing.to = pointing.from + reference.length;
            pointing.cursor = { r, c };
            this.bar.setSelectionRange(pointing.to, pointing.to);
            this.quick = false;
            this.render();
        }

        // ---------- Copying ----------

        // Copy the cells of one area over another one, as the fill handle does.
        fill(from, to) {
            const cells = [];
            const copied = [];
            const [height, width] = [from.r2 - from.r1 + 1, from.c2 - from.c1 + 1];
            const modulo = (number, size) => ((number % size) + size) % size;
            for (let r = to.r1; r <= to.r2; r++) for (let c = to.c1; c <= to.c2; c++) {
                if (r >= from.r1 && r <= from.r2 && c >= from.c1 && c <= from.c2) continue;
                const [r0, c0] = [from.r1 + modulo(r - from.r1, height), from.c1 + modulo(c - from.c1, width)];
                const array = this.book.arrayAt(this.sheet, r0, c0);
                if (array?.range.includes(":")) return this.say(`${array.range} already share one formula, so there is nothing to copy. Select more cells and enter the formula again.`);
                cells.push({ r, c, input: E.shift(this.book.input(this.sheet, r0, c0), r - r0, c - c0), ...(array ? { range: E.toA1(r, c) } : {}) });
                const look = this.looks[this.sheet].get(`${r0},${c0}`);
                if (look?.format) copied.push([`${r},${c}`, look.format]);
            }
            if (!cells.length) return;
            const formula = this.book.input(this.sheet, from.r1, from.c1).startsWith("=");
            this.active = { r: from.r1, c: from.c1 };
            this.end = { r: to.r2, c: to.c2 };
            const last = cells.at(-1);
            this.change(cells, formula ? `Copied to ${cells.length} ${cells.length === 1 ? "cell" : "cells"}. The formula in ${E.toA1(last.r, last.c)} is ${last.input}` : `Copied to ${cells.length} cells.`);
            for (const [key, format] of copied) this.looks[this.sheet].set(key, { ...this.looks[this.sheet].get(key), format });
            this.render();
        }
        // The buttons copy as far as the data beside the cell goes, like a double-click on the fill handle.
        copyOn(down, right) {
            if (this.editing && !this.commit()) return;
            const area = this.area;
            const { rows, cols } = this.limits();
            const { r1, c1 } = area;
            if (this.book.input(this.sheet, r1, c1) === "") return this.say("Select a cell with a value or a formula first.");
            let { r2, c2 } = area;
            const filled = (r, c) => r >= 1 && c >= 1 && this.book.get(this.sheet, r, c) !== null;
            if (down && area.r1 === area.r2) {
                const beside = c1 > 1 && filled(r2 + 1, c1 - 1) ? c1 - 1 : c2 + 1;
                while (r2 < rows && filled(r2 + 1, beside)) r2 += 1;
            }
            if (right && area.c1 === area.c2) {
                const above = r1 > 1 && filled(r1 - 1, c2 + 1) ? r1 - 1 : area.r2 + 1;
                while (c2 < cols && filled(above, c2 + 1)) c2 += 1;
            }
            const from = down ? { ...area, r2: r1 } : { ...area, c2: c1 };
            if (r2 === from.r2 && c2 === from.c2) return this.say(down ? "There is no data beside this cell to copy along." : "There is no data above this cell to copy along.");
            this.fill(from, { r1, c1, r2, c2 });
        }

        // ---------- Mouse, touch and keyboard ----------

        listen() {
            const at = (event) => {
                const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-at]");
                if (!cell || !this.grid.contains(cell)) return null;
                const [r, c] = cell.dataset.at.split(",").map(Number);
                return { r, c };
            };
            let drag = null;

            this.grid.addEventListener("pointerdown", (event) => {
                const place = at(event);
                if (!place || event.button !== 0 || event.target.closest("select, button")) return;
                if (event.target.closest(".xl-handle")) {
                    event.preventDefault();
                    drag = { kind: "fill", from: this.area };
                    this.grid.setPointerCapture(event.pointerId);
                    return;
                }
                if (this.wantsReference()) {
                    event.preventDefault();
                    this.point(place.r, place.c, false);
                    drag = { kind: "point" };
                } else {
                    if (this.editing && !this.commit()) return event.preventDefault();
                    if (event.pointerType !== "touch") event.preventDefault();
                    this.dragging = true;
                    this.select(place.r, place.c, event.shiftKey);
                    drag = { kind: "select" };
                }
                if (event.pointerType === "touch") this.dragging = drag = null; // a finger scrolls the sheet
            });
            // A click must not take the cursor out of the formula bar.
            this.grid.addEventListener("mousedown", (event) => {
                if (event.target.closest("[data-at]") && !event.target.closest("select, button")) event.preventDefault();
            });
            this.grid.addEventListener("pointermove", (event) => {
                const place = drag && at(event);
                if (!place) return;
                if (drag.kind === "point") return this.point(place.r, place.c, true);
                if (drag.kind === "select") return this.select(place.r, place.c, true);
                // Copy in one direction, the one with the longer way.
                const { from } = drag;
                const down = Math.max(place.r - from.r2, from.r1 - place.r, 0);
                const across = Math.max(place.c - from.c2, from.c1 - place.c, 0);
                drag.to = down >= across
                    ? { ...from, r1: Math.min(from.r1, place.r), r2: Math.max(from.r2, place.r) }
                    : { ...from, c1: Math.min(from.c1, place.c), c2: Math.max(from.c2, place.c) };
                for (const [key, cell] of this.cells) {
                    const [r, c] = key.split(",").map(Number);
                    cell.classList.toggle("filling", r >= drag.to.r1 && r <= drag.to.r2 && c >= drag.to.c1 && c <= drag.to.c2);
                }
            });
            const finish = () => {
                if (drag?.kind === "fill") {
                    if (drag.to) this.fill(drag.from, drag.to);
                    this.render();
                }
                if (drag?.kind === "point") this.bar.focus();
                if (this.dragging) {
                    this.dragging = false;
                    this.render();
                }
                drag = null;
            };
            this.grid.addEventListener("pointerup", finish);
            this.grid.addEventListener("pointercancel", finish);
            addEventListener("pointerup", () => { if (drag && drag.kind !== "fill") finish(); });
            this.grid.addEventListener("dblclick", (event) => {
                if (event.target.closest(".xl-handle")) this.copyOn(1, 0);
                else if (at(event) && !this.pointing) this.edit();
            });

            // The letters and numbers at the edge select a whole column or row, and the corner selects everything.
            this.grid.addEventListener("click", (event) => {
                const label = event.target.closest("th[scope], .xl-corner");
                if (!label || this.editing) return;
                const { rows, cols } = this.limits();
                const find = (heads) => [...heads].find(([, head]) => head === label)?.[0];
                const [r, c] = [find(this.heads.r), find(this.heads.c)];
                this.select(r ?? 1, c ?? 1);
                this.end = { r: r ?? rows, c: c ?? cols };
                this.render();
            });
            this.nameBox.addEventListener("focus", () => this.nameBox.select());
            this.nameBox.addEventListener("blur", () => this.render());
            this.nameBox.addEventListener("keydown", (event) => {
                if (event.key === "Escape") return this.select(this.active.r, this.active.c);
                if (event.key !== "Enter") return;
                event.preventDefault();
                const text = this.nameBox.value.trim().replaceAll("$", "");
                const target = this.book.names[text.toUpperCase()]?.slice(1).replaceAll("$", "") ?? text;
                const [range, sheet] = target.split("!").reverse();
                const name = sheet ? this.book.findSheet(sheet.replaceAll("'", "")) : this.sheet;
                if (!name || !/^[A-Z]{1,2}\d+(:[A-Z]{1,2}\d+)?$/i.test(range)) return this.say("Type a cell such as B5, or a range such as B2:B5.", "wrong");
                if (name !== this.sheet) this.openSheet(name);
                const cells = E.cellsOf(range.toUpperCase());
                this.say("");
                this.select(cells[0].r, cells[0].c);
                if (cells.length > 1) this.select(cells.at(-1).r, cells.at(-1).c, true);
            });
            this.bar.addEventListener("scroll", () => {
                this.ink.scrollLeft = this.bar.scrollLeft;
                this.ink.scrollTop = this.bar.scrollTop;
            });
            // The frames follow when the width of the page changes.
            new ResizeObserver(() => this.placeBoxes()).observe(this.grid);

            this.grid.addEventListener("keydown", (event) => this.gridKey(event));
            this.bar.addEventListener("keydown", (event) => this.barKey(event));
            this.bar.addEventListener("focus", () => {
                if (this.editing) return;
                if (this.frame) this.closeWalk();
                this.editing = true;
                this.quick = false;
                this.bar.value = this.book.input(this.sheet, this.active.r, this.active.c);
                this.render();
            });
            this.bar.addEventListener("input", (event) => {
                if (event.inputType === "insertLineBreak") { // Enter on some phone keyboards
                    this.bar.value = this.bar.value.replaceAll("\n", "");
                    this.commit();
                    return;
                }
                if (this.bar.value.includes("\n")) this.bar.setRangeText(this.bar.value.replace(/\s*\n\s*/g, " "), 0, this.bar.value.length, "end"); // from pasted text
                this.pointing = null;
                this.help.typed();
                this.render();
            });
            this.bar.addEventListener("click", () => {
                this.pointing = null;
                this.help.open = false;
                this.quick = false;
                this.render();
            });
            // Leaving the sheet keeps the entry, but never forces the visitor to stay.
            this.bar.addEventListener("blur", (event) => {
                if (!this.editing || this.figure.contains(event.relatedTarget)) return;
                setTimeout(() => {
                    if (!this.editing || document.activeElement === this.bar || !document.hasFocus()) return;
                    try {
                        if (this.bar.value.length > 1 && this.bar.value.startsWith("=")) E.complete(this.bar.value.trim());
                        this.commit();
                    } catch {
                        this.stopEditing();
                        this.say("The unfinished formula was not kept.");
                        this.render();
                    }
                });
            });

            this.grid.addEventListener("copy", (event) => {
                const { r1, r2, c1, c2 } = this.area;
                const rows = [];
                for (let r = r1; r <= r2; r++) {
                    const row = [];
                    for (let c = c1; c <= c2; c++) row.push(this.show(r, c));
                    rows.push(row.join("\t"));
                }
                const text = rows.join("\n");
                event.clipboardData.setData("text/plain", text);
                event.preventDefault();
                Sheet.copied = {
                    text,
                    r: r1,
                    c: c1,
                    classic: rows.map((_, dr) => Array.from({ length: c2 - c1 + 1 }, (_, dc) => Boolean(this.book.arrayAt(this.sheet, r1 + dr, c1 + dc)))),
                    inputs: rows.map((_, dr) => Array.from({ length: c2 - c1 + 1 }, (_, dc) => this.book.input(this.sheet, r1 + dr, c1 + dc))),
                };
                this.say("Copied. Select another cell and press Ctrl + V.");
            });
            this.grid.addEventListener("paste", (event) => {
                event.preventDefault();
                const text = event.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n$/, "");
                const { r1, r2, c1, c2 } = this.area;
                const own = Sheet.copied?.text === text ? Sheet.copied : null;
                const inputs = own ? own.inputs : text.split("\n").map((row) => row.split("\t"));
                const cells = [];
                const height = Math.max(inputs.length, r2 - r1 + 1);
                const width = Math.max(inputs[0].length, c2 - c1 + 1);
                for (let dr = 0; dr < height; dr++) for (let dc = 0; dc < width; dc++) {
                    const [sr, sc] = [dr % inputs.length, dc % inputs[0].length];
                    const input = inputs[sr][sc] ?? "";
                    cells.push({ r: r1 + dr, c: c1 + dc, input: own ? E.shift(input, r1 + dr - own.r - sr, c1 + dc - own.c - sc) : input, ...(own?.classic[sr][sc] ? { range: E.toA1(r1 + dr, c1 + dc) } : {}) });
                }
                try {
                    this.change(cells);
                } catch {
                    this.undo();
                    this.say("This text cannot go into the sheet.");
                }
            });
        }

        gridKey(event) {
            if (event.target.closest("select, button")) return;
            const { r, c } = this.active;
            const command = event.ctrlKey || event.metaKey;
            const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
            const use = () => event.preventDefault();
            if (arrows[event.key]) {
                use();
                const [dr, dc] = arrows[event.key];
                const from = event.shiftKey ? this.end : this.active;
                let [nr, nc] = [from.r + dr, from.c + dc];
                if (command) {
                    // Ctrl + arrow jumps to the end of the data.
                    const { rows, cols } = this.limits();
                    const inside = () => nr >= 1 && nc >= 1 && nr <= rows && nc <= cols;
                    const has = (row, col) => this.book.get(this.sheet, row, col) !== null;
                    if (inside()) {
                        const block = has(from.r, from.c) && has(nr, nc);
                        while (inside() && has(nr, nc) === block) [nr, nc] = [nr + dr, nc + dc];
                        if (block || !inside()) [nr, nc] = [nr - dr, nc - dc];
                    }
                }
                this.select(nr, nc, event.shiftKey);
            } else if (event.key === "Enter") {
                use();
                this.select(r + (event.shiftKey ? -1 : 1), c);
            } else if (event.key === "Home") {
                use();
                this.select(command ? 1 : r, 1, event.shiftKey);
            } else if (event.key === "F2") {
                use();
                this.edit();
            } else if (event.key === "Delete" || event.key === "Backspace") {
                use();
                const { r1, r2, c1, c2 } = this.area;
                const spill = this.book.spillAt(this.sheet, r, c);
                if (spill && r1 === r2 && c1 === c2 && !this.book.input(this.sheet, r, c)) return this.say(`This value comes from the formula in ${E.toA1(spill.r1, spill.c1)}. Delete the formula there.`);
                this.change(E.cellsOf(`${E.toA1(r1, c1)}:${E.toA1(r2, c2)}`).map((cell) => ({ ...cell, input: "" })));
            } else if (command && event.key.toLowerCase() === "z") {
                use();
                this.undo();
            } else if (command && event.key.toLowerCase() === "d") {
                use();
                const area = this.area;
                if (area.r1 < area.r2) this.fill({ ...area, r2: area.r1 }, area);
                else this.say("Select the formula and the cells below it first, then press Ctrl + D.");
            } else if (command && event.key.toLowerCase() === "r") {
                const area = this.area;
                if (area.c1 < area.c2) {
                    use();
                    this.fill({ ...area, c2: area.c1 }, area);
                }
            } else if (command && event.key === "/") {
                use();
                const whole = this.book.arrayAt(this.sheet, r, c) ?? this.book.spillAt(this.sheet, r, c);
                if (!whole) return this.say("This cell is not part of an array.");
                this.active = { r: whole.r1, c: whole.c1 };
                this.end = { r: whole.r2, c: whole.c2 };
                this.render();
                this.cells.get(`${whole.r1},${whole.c1}`).focus({ preventScroll: true });
            } else if (command && event.key.toLowerCase() === "a") {
                use();
                const { rows, cols } = this.limits();
                this.active = { r: 1, c: 1 };
                this.end = { r: rows, c: cols };
                this.render();
            } else if (event.key.length === 1 && !command && !event.altKey) {
                use();
                this.edit(event.key);
            }
        }

        barKey(event) {
            if (this.help.key(event)) return;
            const { r, c } = this.active;
            const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
            const finish = (dr, dc) => {
                event.preventDefault();
                if (!this.editing || this.commit(event.key === "Enter")) this.select(r + dr, c + dc);
            };
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && this.editing) {
                event.preventDefault();
                if (event.shiftKey) return this.enterArray();
                // Ctrl + Enter writes the entry into all selected cells.
                const { r1, r2, c1, c2 } = this.area;
                if (!this.commit(true) || (r1 === r2 && c1 === c2)) return;
                this.fill({ r1: r, r2: r, c1: c, c2: c }, { r1, r2, c1, c2 });
                this.cells.get(`${r},${c}`).focus({ preventScroll: true });
            } else if (event.key === "Enter") finish(event.shiftKey ? -1 : 1, 0);
            else if (event.key === "Tab" && this.editing && this.bar.value !== this.book.input(this.sheet, r, c)) finish(0, event.shiftKey ? -1 : 1);
            else if (event.key === "Escape") {
                event.preventDefault();
                this.cancel();
            } else if (event.key === "F4") {
                event.preventDefault();
                const changed = E.cycleRef(this.bar.value, this.bar.selectionStart);
                if (!changed) return this.say("Put the cursor on a reference first, then press F4.");
                this.bar.value = changed.formula;
                this.bar.setSelectionRange(changed.caret, changed.caret);
                this.pointing = null;
                this.render();
            } else if (arrows[event.key] && this.quick && !this.bar.value.startsWith("=")) {
                finish(...arrows[event.key]);
            } else if (arrows[event.key] && (this.pointing || (this.quick && this.wantsReference()))) {
                // While a formula waits for a cell, the arrow keys choose it.
                event.preventDefault();
                const from = this.pointing?.cursor ?? this.active;
                const { rows, cols } = this.limits();
                const [dr, dc] = arrows[event.key];
                this.point(Math.min(Math.max(from.r + dr, 1), rows), Math.min(Math.max(from.c + dc, 1), cols), event.shiftKey && Boolean(this.pointing));
            } else if (arrows[event.key]) {
                this.pointing = null;
                setTimeout(() => this.render()); // the hint follows the cursor
            }
        }

        // ---------- "Try this" buttons ----------

        // The cells of a button belong to the sheet that is open at the start, not to the tab somebody chose.
        act({ set = {}, select, note = "", sheet = this.options.sheet ?? [...this.start.sheets.keys()][0] }) {
            if (this.editing) this.stopEditing();
            this.closeWalk();
            if (sheet !== this.sheet) this.openSheet(sheet);
            const cells = Object.entries(set).map(([key, input]) => {
                const [place, name] = key.split("!").reverse();
                const classic = /^\{(=.*)\}$/.exec(input); // "D2:D5={=…}" stands for Ctrl + Shift + Enter
                if (classic) return { ...E.cellsOf(place)[0], range: place, input: classic[1], ...(name ? { sheet: name } : {}) };
                return { ...E.fromA1(place), input: String(input), ...(name ? { sheet: name } : {}) };
            });
            if (cells.length) this.change(cells, note);
            if (select) {
                const place = E.fromA1(select);
                this.active = this.end = place;
                this.render();
                // On a narrow screen, the cell may be outside the visible part of the sheet.
                const cell = this.cells.get(`${place.r},${place.c}`);
                const [left, right] = [cell.offsetLeft - this.heads.r.get(1).offsetWidth, cell.offsetLeft + cell.offsetWidth + 12];
                if (left < this.scroller.scrollLeft) this.scroller.scrollLeft = left;
                else if (right > this.scroller.scrollLeft + this.scroller.clientWidth) this.scroller.scrollLeft = right - this.scroller.clientWidth;
            }
            this.say(note);
        }

        // ---------- Step by step ----------

        // Show frames one after the other. Each one has a text and cells to mark.
        openWalk(title, frames) {
            this.closeWalk();
            this.frames = frames;
            this.at = 0;
            const back = button("Back", () => this.move(-1));
            const next = button("Next step", () => this.move(1));
            const play = button("Play", () => {
                if (this.timer) return this.pause();
                if (this.at === frames.length - 1) this.at = 0;
                play.textContent = "Pause";
                this.timer = setInterval(() => (this.at < frames.length - 1 ? this.move(1, true) : this.pause()), 1100);
                this.move(0, true);
            });
            const close = button("Close", () => this.closeWalk());
            this.walkParts = { back, next, play, list: make("ol", { className: "xl-steps" }), count: make("span") };
            this.walk.replaceChildren(
                make("p", { className: "label", textContent: title }),
                this.walkParts.list,
                make("div", { className: "run" }, next, back, ...(calm.matches ? [] : [play]), close, this.walkParts.count),
            );
            this.walkParts.list.setAttribute("aria-live", "polite");
            this.walk.hidden = false;
            this.move(0);
        }
        pause() {
            clearInterval(this.timer);
            this.timer = null;
            if (this.walkParts) this.walkParts.play.textContent = "Play";
        }
        move(by, playing = false) {
            if (!playing) this.pause();
            const { back, next, list, count } = this.walkParts;
            this.at = Math.min(Math.max(this.at + by, 0), this.frames.length - 1);
            this.frame = this.frames[this.at];
            while (list.children.length > this.at + 1) list.lastElementChild.remove();
            while (list.children.length < this.at + 1) list.append(this.frames[list.children.length].line());
            [...list.children].forEach((item, i) => item.classList.toggle("now", i === this.at));
            list.scrollTop = list.scrollHeight;
            back.disabled = this.at === 0;
            next.disabled = this.at === this.frames.length - 1;
            count.textContent = `${this.at + 1} of ${this.frames.length}`;
            const first = this.frame.cells.find((cell) => cell.kind === "now" || cell.kind === "answer");
            if (first && first.sheet !== this.sheet && this.book.sheets.has(first.sheet)) {
                this.sheet = first.sheet;
                this.walkFrom ??= { sheet: this.homeSheet };
                this.drawGrid();
            }
            this.render();
        }
        closeWalk() {
            this.pause();
            this.walk.hidden = true;
            if (!this.frame) return;
            this.frame = null;
            this.walkParts = null;
            if (this.walkFrom) {
                this.sheet = this.walkFrom.sheet;
                this.walkFrom = null;
                this.drawGrid();
            }
            this.render();
        }

        formulaCell() {
            if (this.editing && !this.commit()) return null;
            const { r, c } = this.active;
            if (this.book.input(this.sheet, r, c).startsWith("=")) return { r, c };
            this.say("Select a cell with a formula first.");
            return null;
        }

        showSteps() {
            const cell = this.formulaCell();
            if (!cell) return;
            const steps = E.steps(this.book, this.sheet, cell.r, cell.c);
            this.say("");
            this.homeSheet = this.sheet;
            this.openWalk(`How ${E.toA1(cell.r, cell.c)} is calculated`, steps.map(({ before, middle, after, note }, i) => ({
                cells: this.references(middle).flatMap((ref) => this.cellsIn(ref, "now")),
                line: () => make("li", {},
                    make("code", {}, i === steps.length - 1 ? "" : "=", before, make("mark", { textContent: middle }), after),
                    make("span", { textContent: note })),
            })));
        }
        cellsIn({ sheet, r1, r2, c1, c2 }, kind) {
            const cells = [];
            for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) cells.push({ sheet, r, c, kind });
            return cells;
        }

        showSearch() {
            const cell = this.formulaCell();
            if (!cell) return;
            const search = E.search(this.book, this.sheet, cell.r, cell.c);
            if (!search) return this.say("There is no lookup in this cell that can be shown. Select a cell with XLOOKUP, VLOOKUP or MATCH.");
            this.say("");
            this.homeSheet = this.sheet;
            const { wanted, cells, found, answer, sorted, inOrder, nearest, mode } = search;
            const frames = [];
            const add = (text, marks) => frames.push({ cells: marks, line: () => make("li", {}, make("span", { textContent: text })) });
            const seen = (count) => cells.slice(0, count).map((item) => ({ ...item, kind: "seen" }));
            const name = E.show(wanted);
            const start = { sheet: this.sheet, ...cell, kind: "now" };

            add(`${search.name} looks for ${name}.`, [start]);
            if (sorted && !inOrder) {
                add("This kind of search needs a sorted list, but the list is not sorted. The result can be wrong.", []);
            }
            cells.forEach((item, i) => {
                const here = { ...item, kind: "now" };
                const label = `${E.toA1(item.r, item.c)} is ${item.value === null ? "empty" : E.show(item.value)}.`;
                const match = found && item.r === found.r && item.c === found.c;
                const larger = typeof item.value === typeof wanted && item.value !== null && (typeof wanted === "number" ? item.value > wanted : String(item.value).toLowerCase() > String(wanted).toLowerCase());
                let text;
                if (sorted) {
                    const past = mode > 0 ? larger : !larger && item.value !== wanted;
                    text = past ? `${label} That is too far, so the search stops.` : `${label} That is not too far, so remember it and go on.`;
                } else if (match && !nearest) text = `${label} This is a match.`;
                else if (nearest) {
                    const fits = mode < 0 ? !larger : larger || item.value === wanted;
                    text = `${label} ${item.value === wanted ? "This is a match." : fits ? `It is ${mode < 0 ? "smaller" : "larger"}, so it is possible.` : `It is too ${mode < 0 ? "large" : "small"}.`}`;
                } else {
                    const almost = item.value !== null && typeof item.value !== typeof wanted && String(item.value) === String(wanted);
                    text = almost ? `${label} It looks the same, but one is text and the other is a number. No match.` : `${label} No match, so go on.`;
                }
                add(text, [...seen(i), match && !sorted && !nearest ? { ...item, kind: "found" } : here]);
            });
            const last = seen(cells.length);
            if (!found) {
                const result = E.isErr(search.result) ? search.result.err : E.show(search.result);
                add(`Nothing fits. The result is ${result}.`, last);
            } else {
                if (sorted || nearest) add(`${E.toA1(found.r, found.c)} fits best.`, [...last, { ...found, kind: "found" }]);
                if (answer) {
                    const range = { sheet: answer.sheet, r1: answer.r1, r2: answer.r2, c1: answer.c1, c2: answer.c2 };
                    const place = answer.single ? E.toA1(answer.r1, answer.c1) : `${E.toA1(answer.r1, answer.c1)}:${E.toA1(answer.r2, answer.c2)}`;
                    const across = answer.r1 === found.r;
                    add(`Now take the value in the same ${across ? "row" : "column"}: ${place}${answer.single ? ` is ${E.show(search.result)}` : ""}.`, [...last, { ...found, kind: "found" }, ...this.cellsIn(range, "answer")]);
                } else add(`It is number ${found.position} in the list, so the result is ${E.show(search.result)}.`, [...last, { ...found, kind: "found" }]);
            }
            this.openWalk(`How ${E.toA1(cell.r, cell.c)} searches`, frames);
        }

        // ---------- Tasks ----------

        giveHint() {
            const { hints, answer, target } = this.options.task;
            this.hintAt = (this.hintAt ?? -1) + 1;
            if (this.hintAt < hints.length) return this.say(hints[this.hintAt]);
            const first = target.split(":")[0];
            if (!answer) {
                this.hintAt = -1;
                return this.giveHint();
            }
            this.say(`One answer for ${first} is ${answer}`);
        }

        // Try the visitor's formulas with the original data and with other data, so that a typed result does not pass.
        check() {
            if (this.editing && !this.commit()) return;
            this.closeWalk();
            const { task } = this.options;
            if (task.enter || task.shown) return this.checkData(task);
            const sheet = task.sheet ?? [...this.start.sheets.keys()][0];
            const targets = E.cellsOf(task.target);
            const area = E.cellsOf(task.area ?? task.target);
            const [first] = targets;
            const mine = targets.map(({ r, c }) => this.book.input(sheet, r, c));
            const wrong = (text) => this.say(text, "wrong");

            const empty = targets.find((_, i) => mine[i] === "");
            if (empty) {
                const some = mine.some(Boolean);
                return wrong(some ? `${E.toA1(empty.r, empty.c)} is still empty. Copy your formula to it.` : `Write a formula in ${E.toA1(empty.r, empty.c)} first.`);
            }
            const typed = targets.find((_, i) => !mine[i].startsWith("="));
            if (typed) return wrong(`${E.toA1(typed.r, typed.c)} contains a typed value. Write a formula that begins with =, so that it can calculate again.`);

            const copies = (formula) => targets.map(({ r, c }) => E.shift(formula, r - first.r, c - first.c));
            // The visitor's extra cells stay, but the given data goes back to its start.
            const prepare = (inputs, set) => {
                const book = this.book.clone();
                if (inputs !== mine) for (const { r, c } of area) book.set(sheet, r, c, "");
                for (const [name, { cells }] of this.start.sheets) {
                    for (const [key, cell] of cells) book.sheets.get(name).cells.set(key, cell);
                }
                targets.forEach(({ r, c }, i) => {
                    const { array } = this.book.sheets.get(sheet).cells.get(`${r},${c}`) ?? {};
                    if (inputs === mine && array) book.sheets.get(sheet).cells.set(`${r},${c}`, this.book.sheets.get(sheet).cells.get(`${r},${c}`));
                    else book.set(sheet, r, c, inputs[i]);
                });
                for (const [key, input] of Object.entries(set)) {
                    const [place, name = sheet] = key.split("!").reverse();
                    const { r, c } = E.fromA1(place);
                    book.set(name, r, c, String(input));
                }
                book.recalculate();
                return area.map(({ r, c }) => book.get(sheet, r, c));
            };
            const same = (a, b) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a))
                : E.isErr(a) || E.isErr(b) ? a?.err === b?.err : typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : a === b);
            const model = copies(task.answer);
            const firstWrong = (inputs, set = {}) => {
                const wanted = prepare(model, set);
                const found = prepare(inputs, set);
                const i = found.findIndex((value, n) => !same(value, wanted[n]));
                return i < 0 ? null : { cell: area[i], i, value: found[i], wanted: wanted[i] };
            };
            const passes = (inputs) => [{}, ...task.tests].every((set) => !firstWrong(inputs, set));

            const problem = firstWrong(mine);
            if (problem) {
                const place = E.toA1(problem.cell.r, problem.cell.c);
                // Is only a $ missing? Then say which reference moved.
                if (targets.length > 1 && copies(mine[0]).every((formula, i) => formula === mine[i])) {
                    const better = this.withLocks(mine[0]).find((formula) => passes(copies(formula)));
                    if (better) {
                        const [old, fresh] = [this.references(mine[0]), this.references(better)];
                        const i = old.findIndex((ref, n) => ref.name !== fresh[n]?.name);
                        const moved = this.references(mine[problem.i])[i]?.name;
                        const start = problem.i ? `Your formula is right in ${E.toA1(first.r, first.c)}, but not in ${place}. ` : "";
                        return wrong(`${start}${old[i].name} became ${moved ?? "another cell"} when you copied it. Which part of it needs a $?`);
                    }
                }
                if (E.isErr(problem.value)) return wrong(`${place} shows ${problem.value.err}. ${problem.value.detail ?? E.ERRORS[problem.value.err] ?? ""}`);
                return wrong(`${place} gives ${E.format(problem.value, this.looks[sheet].get(`${problem.cell.r},${problem.cell.c}`)?.format)}, which is not right yet. ${task.miss ?? "Look at which cells your formula uses."}`);
            }
            const set = task.tests.find((test) => firstWrong(mine, test));
            if (set) {
                const parts = Object.entries(set).map(([key, input]) => `${key.replace("!", " cell ")} ${input === "" ? "is empty" : `is ${input}`}`).join(" and ");
                return wrong(`The result is right for this data, but it goes wrong when ${parts}. Use the cells themselves, not typed values.`);
            }
            const missing = (task.uses ?? []).find((name) => !mine.some((formula) => formula.toUpperCase().includes(name)));
            if (missing) return wrong(`The result is right. Now try it with ${missing}.`);
            this.say(`Correct. ${task.done ?? "It also works with other data."}`, "right");
            Progress.solve(this.figure);
        }

        // Tasks about data: the right values in the right cells, or the right rows after a filter.
        checkData(task) {
            const sheet = task.sheet ?? [...this.start.sheets.keys()][0];
            const wrong = (text) => this.say(text, "wrong");
            for (const [key, input] of Object.entries(task.enter ?? {})) {
                const { r, c } = E.fromA1(key);
                const book = this.start.clone();
                book.set(sheet, r, c, input);
                book.recalculate();
                const [wanted, found] = [book.get(sheet, r, c), this.book.get(sheet, r, c)];
                if (wanted === found) continue;
                if (found === null) return wrong(`${key} is still empty.${task.miss ? ` ${task.miss}` : ""}`);
                if (typeof wanted === "number" && typeof found === "string") return wrong(`${key} contains text, not a number. Look at the side of the cell where it stands.`);
                return wrong(`${key} is not right yet. ${task.miss ?? "Compare it with the task."}`);
            }
            if (task.shown) {
                const hidden = this.book.hidden[sheet] ?? new Set();
                const rows = Array.from({ length: E.cellsOf(this.options.table).at(-1).r - 1 }, (_, i) => i + 2).filter((r) => !hidden.has(r));
                if (rows.join() !== task.shown.join()) return wrong(hidden.size ? "These are not the right rows yet. Look at each filter again." : "All rows are still visible. Use the small arrow in a heading.");
            }
            this.say(`Correct. ${task.done ?? ""}`, "right");
            Progress.solve(this.figure);
        }

        // The same formula with every possible use of $, starting with the smallest change.
        withLocks(formula) {
            const nodes = [];
            E.mapRefs(formula, (node, token) => {
                nodes.push(E.lockForm(node));
                return token.raw;
            });
            if (nodes.length > 4) return [];
            let choices = [[]];
            for (const _ of nodes) choices = choices.flatMap((choice) => [0, 1, 2, 3].map((form) => [...choice, form]));
            const changes = (choice) => choice.filter((form, i) => form !== nodes[i]).length;
            return choices.sort((a, b) => changes(a) - changes(b)).map((choice) => {
                let i = 0;
                return E.mapRefs(formula, (node) => E.lock(node, choice[i++]));
            });
        }
    }

    // Other files add tools here before the sheets are built: charts.js and extras.js.
    Sheet.extras = {};
    Sheet.make = make;
    Sheet.button = button;
    globalThis.Sheet = Sheet;
    document.addEventListener("DOMContentLoaded", () => {
        for (const figure of document.querySelectorAll("figure.xl")) {
            const sheet = new Sheet(figure);
            figure.sheet = sheet;
            const { task } = sheet.options;
            if (!task || task.shown) continue;
            const name = task.sheet ?? sheet.sheet;
            sheet.targets = new Set(E.cellsOf(task.target).map(({ r, c }) => `${name}!${r},${c}`));
            sheet.render();
        }
    });
})();
