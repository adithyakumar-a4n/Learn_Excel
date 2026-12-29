// Runs small VBA macros and Office Scripts beside a practice sheet. VBA also runs line by line, as with F8 in Excel.
// It knows only the part of both languages that the course teaches.
(() => {
    "use strict";
    const inBrowser = typeof document !== "undefined";
    const E = inBrowser ? globalThis.Engine : require("./engine.js");
    const LAST_ROW = 1048576;
    const LIMIT = 30000;

    // What a macro can do with the workbook: read, write and format cells
    class Host {
        constructor(book, looks, active) {
            Object.assign(this, { book, looks, active, log: [], chosen: null });
            this.dirty = true;
        }
        read(sheet, r, c) {
            if (this.dirty) this.book.recalculate();
            this.dirty = false;
            return this.fits(sheet, r, c) ? this.book.get(sheet, r, c) : null;
        }
        fits(sheet, r, c) {
            const { rows, cols } = this.book.sheets.get(sheet);
            return r <= rows && c <= cols;
        }
        write(sheet, r, c, value) {
            if (r < 1 || c < 1) throw Error("This cell does not exist. Rows and columns begin at 1.");
            if (r > 200 || c > 26) throw Error("This small sheet ends at row 200 and column Z.");
            const size = this.book.sheets.get(sheet);
            Object.assign(size, { rows: Math.max(size.rows, r), cols: Math.max(size.cols, c) });
            const text = value === null || value === undefined ? "" : value === true ? "TRUE" : value === false ? "FALSE" : String(value);
            this.book.set(sheet, r, c, text);
            this.dirty = true;
        }
        look(sheet, r, c, change) {
            const key = `${r},${c}`;
            this.looks[sheet].set(key, { ...this.looks[sheet].get(key), ...change });
        }
        addSheet(name) {
            const wanted = name ?? `Sheet${this.book.sheets.size + 1}`;
            if (this.book.findSheet(wanted)) throw Error(`A sheet with the name ${wanted} exists already.`);
            this.book.addSheet(wanted, 8, 5);
            this.looks[wanted] = new Map();
            this.active = wanted;
            return wanted;
        }
        rename(old, name) {
            this.book.sheets = new Map([...this.book.sheets].map(([key, sheet]) => [key === old ? name : key, sheet]));
            this.looks[name] = this.looks[old];
            delete this.looks[old];
            if (this.active === old) this.active = name;
            this.dirty = true;
        }
        used(sheet) {
            const keys = [...this.book.sheets.get(sheet).cells.keys()].map((key) => key.split(",").map(Number));
            return keys.length ? [Math.max(...keys.map(([r]) => r)), Math.max(...keys.map(([, c]) => c))] : [1, 1];
        }
    }
    const isEmpty = (host, sheet, r, c) => !host.fits(sheet, r, c) || host.read(sheet, r, c) === null || host.read(sheet, r, c) === "";
    const hex = (number) => `#${[number & 255, (number >> 8) & 255, (number >> 16) & 255].map((part) => part.toString(16).padStart(2, "0")).join("")}`;

    // ---------- VBA ----------

    const problem = (text, line) => Object.assign(Error(text), { line });
    const CONSTANTS = { vbyellow: 65535, vbred: 255, vbgreen: 65280, vbblue: 16711680, vbwhite: 16777215, vbblack: 0, vbnewline: "\n", vbcrlf: "\n", vbnullstring: "", xlup: "up", xldown: "down", xltoleft: "left", xltoright: "right", vbinformation: 64, vbexclamation: 48, xlnone: null, true: true, false: false, empty: null, nothing: null };
    const HEX = /^&h([0-9a-f]+)&?/i;

    function lex(text, line) {
        const tokens = [];
        let rest = text;
        while ((rest = rest.trimStart())) {
            if (rest[0] === "'") break;
            let found = HEX.exec(rest);
            if (found) tokens.push({ kind: "number", value: parseInt(found[1], 16) });
            else if ((found = /^\d+(?:\.\d+)?[#&]?|^\.\d+/.exec(rest))) tokens.push({ kind: "number", value: parseFloat(found[0]) });
            else if ((found = /^"(?:[^"]|"")*"/.exec(rest))) tokens.push({ kind: "text", value: found[0].slice(1, -1).replace(/""/g, '"') });
            else if ((found = /^[a-z_]\w*/i.exec(rest))) tokens.push({ kind: "word", value: found[0], low: found[0].toLowerCase() });
            else if ((found = /^(?:<>|<=|>=|:=|[-+*/\\^&=<>(),.:])/.exec(rest))) tokens.push({ kind: "sign", value: found[0], low: found[0], space: tokens.length && rest.length < text.length && /\s$/.test(text.slice(0, text.length - rest.length)) });
            else throw problem(`This character is not expected: ${rest[0]}`, line);
            rest = rest.slice(found[0].length);
        }
        return tokens;
    }

    // Turns the text into procedures. Each statement remembers its line.
    function parse(source) {
        const lines = [];
        const raw = source.split("\n");
        for (let i = 0; i < raw.length; i++) {
            const line = i;
            let text = raw[i];
            while (/\s_\s*$/.test(text) && i + 1 < raw.length) text = text.replace(/_\s*$/, "") + raw[++i];
            const tokens = lex(text, line);
            if (tokens.length) lines.push({ line, tokens });
        }
        let at = 0;
        let explicit = false;
        const procedures = new Map();
        const first = () => lines[at]?.tokens[0]?.low;
        const second = () => lines[at]?.tokens[1]?.low;
        while (at < lines.length) {
            const { tokens, line } = lines[at];
            if (first() === "option") explicit = true;
            else if (["public", "private"].includes(first())) tokens.shift();
            if (["sub", "function"].includes(first())) {
                const kind = first();
                const name = tokens[1]?.value;
                if (!name) throw problem("The macro needs a name.", line);
                const params = [];
                let depth = 0;
                tokens.slice(2).forEach((token, i, all) => {
                    if (token.value === "(") depth++;
                    if (token.value === ")") depth--;
                    if (depth === 1 && token.kind === "word" && !["byval", "byref", "as"].includes(token.low) && all[i - 1]?.low !== "as") params.push(token.low);
                });
                at++;
                const body = block([`end ${kind}`], line);
                at++;
                procedures.set(name.toLowerCase(), { kind, name, params, body, line });
            } else if (first() === "option") at++;
            else throw problem("Write your code between Sub … and End Sub.", line);
        }
        return { procedures, explicit };

        function block(ends, from) {
            const body = [];
            while (at < lines.length) {
                const pair = second() ? `${first()} ${second()}` : first();
                if (ends.includes(first()) || ends.includes(pair)) return body;
                if (["end sub", "end function", "end if", "end with", "end select", "next", "loop", "wend", "else", "elseif"].some((word) => word === first() || word === pair)) throw problem(`“${lines[at].tokens.map(({ value }) => value).slice(0, 2).join(" ")}” is not expected here. Is the end of an If, For, With or Do missing above?`, lines[at].line);
                body.push(statement());
            }
            throw problem(`The end is missing: ${ends[0].replace(/(^| )[a-z]/g, (letter) => letter.toUpperCase())}.`, from);
        }

        function statement() {
            const { tokens, line } = lines[at];
            const p = reader(tokens, line);
            const make = (kind, parts) => ({ kind, line, ...parts });
            const done = (node) => {
                p.end();
                at++;
                return node;
            };
            const word = p.word();
            if (word === "dim" || word === "const" || word === "static") {
                p.next();
                const names = [];
                do {
                    const name = p.name();
                    let size = null;
                    let type = "variant";
                    let value = null;
                    if (p.take("(")) {
                        size = [];
                        if (!p.is(")")) {
                            size.push(p.expression());
                            if (p.take("to")) size.push(p.expression());
                        }
                        p.need(")");
                    }
                    if (p.take("as")) type = p.name();
                    if (word === "const") {
                        p.need("=");
                        value = p.expression();
                    }
                    names.push({ name, size, type, value });
                } while (p.take(","));
                return done(make("dim", { names }));
            }
            if (word === "if") {
                p.next();
                const test = p.expression();
                p.need("then");
                if (!p.over()) {
                    // Everything on one line
                    const inline = (stop) => {
                        const part = [];
                        while (!p.over() && !stop.includes(p.word())) part.push(p.next());
                        return part;
                    };
                    const [yes, no] = [inline(["else"]), p.take("else") ? inline([]) : []];
                    const small = (list) => {
                        if (!list.length) return [];
                        const [saved, savedAt] = [lines[at], at];
                        lines[at] = { line, tokens: list };
                        const node = statement();
                        at = savedAt;
                        lines[at] = saved;
                        return [node];
                    };
                    const node = make("if", { branches: [[test, small(yes)]], other: small(no) });
                    at++;
                    return node;
                }
                at++;
                const branches = [[test, block(["elseif", "else", "end if"], line)]];
                let other = [];
                while (first() === "elseif") {
                    const q = reader(lines[at].tokens, lines[at].line);
                    q.next();
                    const next = q.expression();
                    q.need("then");
                    q.end();
                    const from = lines[at++].line;
                    branches.push([next, block(["elseif", "else", "end if"], from)]);
                }
                if (first() === "else") {
                    at++;
                    other = block(["end if"], line);
                }
                at++;
                return make("if", { branches, other });
            }
            if (word === "for" && second() === "each") {
                p.next();
                p.next();
                const name = p.name();
                p.need("in");
                const list = p.expression();
                p.end();
                at++;
                const body = block(["next"], line);
                const end = lines[at++].line;
                return make("each", { name, list, body, end });
            }
            if (word === "for") {
                p.next();
                const name = p.name();
                p.need("=");
                const from = p.expression();
                p.need("to");
                const to = p.expression();
                const step = p.take("step") ? p.expression() : null;
                p.end();
                at++;
                const body = block(["next"], line);
                const end = lines[at++].line;
                return make("for", { name, from, to, step, body, end });
            }
            if (word === "do") {
                p.next();
                const condition = (q) => (q.take("while") ? [false, q.expression()] : q.take("until") ? [true, q.expression()] : null);
                const before = condition(p);
                p.end();
                at++;
                const body = block(["loop"], line);
                const q = reader(lines[at].tokens, lines[at].line);
                q.next();
                const after = condition(q);
                q.end();
                at++;
                return make("do", { before, after, body });
            }
            if (word === "select") {
                p.next();
                p.need("case");
                const value = p.expression();
                p.end();
                at++;
                const cases = [];
                while (first() === "case") {
                    const q = reader(lines[at].tokens, lines[at].line);
                    q.next();
                    const tests = [];
                    if (!q.take("else")) do {
                        if (q.take("is")) tests.push({ sign: q.next().value, value: q.expression(4) });
                        else {
                            const low = q.expression();
                            tests.push(q.take("to") ? { low, high: q.expression() } : { sign: "=", value: low });
                        }
                    } while (q.take(","));
                    q.end();
                    const from = lines[at++].line;
                    cases.push([tests, block(["case", "end select"], from)]);
                }
                if (first() !== "end") throw problem("After Select Case, the first line must be a Case.", lines[at]?.line ?? line);
                at++;
                return make("select", { value, cases });
            }
            if (word === "with") {
                p.next();
                const object = p.expression();
                p.end();
                at++;
                const body = block(["end with"], line);
                at++;
                return make("with", { object, body });
            }
            if (word === "exit") {
                p.next();
                return done(make("exit", { what: p.next().low }));
            }
            if (word === "on") {
                p.next();
                p.need("error");
                if (p.take("resume")) {
                    p.need("next");
                    return done(make("onerror", { target: "next" }));
                }
                p.need("goto");
                return done(make("onerror", { target: p.next().low ?? "0" }));
            }
            if (tokens.length === 2 && tokens[0].kind === "word" && tokens[1].value === ":") {
                at++;
                return make("label", { name: tokens[0].low });
            }
            if (word === "set" || word === "let") p.next();
            const call = p.take("call");
            const target = p.expression(20);
            if (!call && p.take("=")) {
                const value = p.expression();
                return done(make("assign", { target, value, set: word === "set" }));
            }
            const values = [];
            if (!p.over()) do {
                if (p.is(",")) values.push({ kind: "value", value: null });
                else values.push(p.argument());
            } while (p.take(","));
            return done(make("call", { target, values }));
        }
    }

    const LEVELS = [["or", "xor"], ["and"], ["not"], ["=", "<>", "<", ">", "<=", ">=", "is"], ["&"], ["+", "-"], ["mod"], ["\\"], ["*", "/"]];
    function reader(tokens, line) {
        let at = 0;
        const now = () => tokens[at];
        const p = {
            over: () => at >= tokens.length,
            word: () => now()?.low,
            is: (text) => now()?.low === text,
            next: () => tokens[at++],
            take: (text) => (p.is(text) ? (at++, true) : false),
            need(text) {
                if (!p.take(text)) throw problem(`“${text === "then" ? "Then" : text}” is missing${now() ? ` before “${now().value}”` : " at the end of the line"}.`, line);
            },
            name() {
                if (now()?.kind !== "word") throw problem("A name is missing here.", line);
                return p.next().low;
            },
            end() {
                if (!p.over()) throw problem(`“${now().value}” is not expected here.`, line);
            },
            argument() {
                if (now()?.kind === "word" && tokens[at + 1]?.value === ":=") {
                    const name = p.name();
                    p.next();
                    return { kind: "named", name, value: p.expression() };
                }
                return p.expression();
            },
            expression(level = 0) {
                if (level >= LEVELS.length) return p.power();
                if (level === 2) return p.take("not") ? { kind: "not", value: p.expression(2) } : p.expression(3);
                let left = p.expression(level + 1);
                while (now() && LEVELS[level].includes(now().low)) {
                    const sign = p.next().low;
                    left = { kind: "binary", sign, a: left, b: p.expression(level + 1) };
                }
                return left;
            },
            power() {
                if (p.take("-")) return { kind: "minus", value: p.power() };
                let left = p.atom();
                while (p.take("^")) left = { kind: "binary", sign: "^", a: left, b: p.take("-") ? { kind: "minus", value: p.atom() } : p.atom() };
                return left;
            },
            atom() {
                let node;
                const token = now();
                if (!token) throw problem("Something is missing at the end of this line.", line);
                if (token.kind !== "word" && token.kind !== "sign") {
                    p.next();
                    return { kind: "value", value: token.value };
                }
                if (p.take("(")) {
                    node = { kind: "group", value: p.expression() };
                    p.need(")");
                } else if (token.value === ".") node = { kind: "with" };
                else if (token.kind === "word") node = { kind: "name", name: p.next().low, text: token.value };
                else throw problem(`“${token.value}” is not expected here.`, line);
                while (now()) {
                    if (p.is(".") ) {
                        p.next();
                        const name = now();
                        if (name?.kind !== "word") throw problem("After the dot, a name is missing.", line);
                        p.next();
                        node = { kind: "member", object: node, name: name.low, text: name.value };
                    } else if (p.is("(") && !(now().space && node.kind !== "name" && level0(node))) {
                        p.next();
                        const values = [];
                        if (!p.is(")")) do values.push(p.argument()); while (p.take(","));
                        p.need(")");
                        node = { kind: "index", object: node, values };
                    } else break;
                }
                return node;
            },
        };
        const level0 = () => false;
        return p;
    }

    class Area {
        constructor(host, sheet, r1, c1, r2 = r1, c2 = c1) {
            Object.assign(this, { host, sheet, r1, c1, r2, c2 });
        }
        get cells() {
            const list = [];
            for (let r = this.r1; r <= this.r2; r++) for (let c = this.c1; c <= this.c2; c++) list.push([r, c]);
            return list;
        }
        get address() {
            const [a, b] = [[this.r1, this.c1], [this.r2, this.c2]].map(([r, c]) => E.toA1(r, c));
            return a === b ? a : `${a}:${b}`;
        }
        value() {
            const read = (r, c) => {
                const value = this.host.read(this.sheet, r, c);
                if (E.isErr(value)) throw Error(`The cell ${E.toA1(r, c)} contains ${value.err}, and VBA cannot calculate with it: Type mismatch.`);
                return value;
            };
            if (this.r1 === this.r2 && this.c1 === this.c2) return read(this.r1, this.c1);
            const grid = [];
            for (let r = this.r1; r <= this.r2; r++) grid.push(Array.from({ length: this.c2 - this.c1 + 1 }, (_, i) => read(r, this.c1 + i)));
            return Object.assign(grid, { from: 1, two: true });
        }
    }
    const areaOf = (host, sheet, text) => {
        const [own, name = sheet] = String(text).replace(/\$/g, "").split("!").reverse();
        const found = host.book.names[own.toUpperCase()]?.slice(1);
        if (found) return areaOf(host, sheet, found);
        const column = /^([A-Z]+):([A-Z]+)$/i.exec(own);
        const at = host.book.findSheet(name.replace(/'/g, ""));
        if (!at) throw Error(`There is no sheet ${name}.`);
        if (column) return new Area(host, at, 1, E.fromA1(`${column[1]}1`).c, host.book.sheets.get(at).rows, E.fromA1(`${column[2]}1`).c);
        if (!/^[A-Z]{1,3}\d+(:[A-Z]{1,3}\d+)?$/i.test(own)) throw Error(`“${text}” is not the address of a cell or range.`);
        const cells = E.cellsOf(own.toUpperCase());
        return new Area(host, at, cells[0].r, cells[0].c, cells.at(-1).r, cells.at(-1).c);
    };

    const plain = (value) => (value instanceof Area ? value.value() : value);
    const number = (value) => {
        value = plain(value);
        if (value === null || value === undefined || value === "") {
            if (value === "") throw Error("Type mismatch: an empty text is not a number.");
            return 0;
        }
        if (value === true) return -1;
        if (value === false) return 0;
        const result = Number(value);
        if (Number.isNaN(result)) throw Error(`Type mismatch: “${value}” is not a number.`);
        return result;
    };
    const text = (value) => {
        value = plain(value);
        return value === null || value === undefined ? "" : value === true ? "True" : value === false ? "False" : typeof value === "number" ? String(Number(value.toPrecision(15))) : String(value);
    };
    const bankers = (value, digits = 0) => {
        const big = Number((value * 10 ** digits).toPrecision(15));
        const down = Math.floor(big);
        const result = big - down === 0.5 ? (down % 2 ? down + 1 : down) : Math.round(big);
        return result / 10 ** digits;
    };
    const FUNCTIONS = {
        ucase: (v) => text(v).toUpperCase(), lcase: (v) => text(v).toLowerCase(), trim: (v) => text(v).replace(/^ +| +$/g, ""), len: (v) => text(v).length,
        left: (v, n) => text(v).slice(0, number(n)), right: (v, n) => (number(n) ? text(v).slice(-number(n)) : ""), mid: (v, from, n) => text(v).substr(number(from) - 1, n === undefined ? undefined : number(n)),
        instr: (a, b, c) => (c === undefined ? text(a).indexOf(text(b)) + 1 : text(b).indexOf(text(c), number(a) - 1) + 1), replace: (v, a, b) => text(v).replaceAll(text(a), text(b)),
        val: (v) => parseFloat(text(v)) || 0, cstr: text, clng: (v) => bankers(number(v)), cint: (v) => bankers(number(v)), cdbl: number, int: (v) => Math.floor(number(v)), fix: (v) => Math.trunc(number(v)),
        round: (v, n) => bankers(number(v), n === undefined ? 0 : number(n)), abs: (v) => Math.abs(number(v)), sqr: (v) => Math.sqrt(number(v)),
        isempty: (v) => plain(v) === null, isnumeric: (v) => { const own = plain(v); return own === null || typeof own === "number" || (typeof own === "string" && own.trim() !== "" && !Number.isNaN(Number(own))); },
        rgb: (r, g, b) => number(r) + number(g) * 256 + number(b) * 65536, chr: (v) => String.fromCharCode(number(v)), iif: (test, a, b) => (test ? a : b),
        date: () => E.calculate(new E.Workbook(), null, 1, 1, "=TODAY()"), format: (v, code) => (typeof plain(v) === "string" ? text(v) : E.format(number(v), text(code))),
        ubound: (v, d) => (d === 2 ? v[0].length : v.from + v.length - 1), lbound: (v) => v.from, array: (...values) => Object.assign(values.map(plain), { from: 0 }), split: (v, sign) => Object.assign(text(v).split(text(sign ?? " ")), { from: 0 }), join: (v, sign) => v.map(text).join(text(sign ?? " ")),
        year: (v) => Number(E.format(number(v), "yyyy")), month: (v) => Number(E.format(number(v), "m")), day: (v) => Number(E.format(number(v), "d")),
        typename: (v) => (v instanceof Area ? "Range" : plain(v) === null ? "Empty" : { string: "String", number: "Double", boolean: "Boolean" }[typeof plain(v)] ?? "Object"),
    };
    const START = { long: 0, integer: 0, double: 0, single: 0, currency: 0, date: 0, string: "", boolean: false };
    class Leave {
        constructor(what) {
            this.what = what;
        }
    }

    // Runs one macro. It stops before every line, so that the page can show the line and the variables.
    function* runVba(source, host, start) {
        const { procedures, explicit } = parse(source);
        if (!procedures.size) throw problem("There is no macro. Write Sub Name() … End Sub.", 0);
        const main = start ? procedures.get(start.toLowerCase()) : [...procedures.values()].find(({ kind, params }) => kind === "sub" && !params.length);
        if (!main) throw problem("There is no macro without inputs that can start.", 0);
        let steps = 0;
        let error = { number: 0, description: "" };
        yield* procedure(main, []);

        function* procedure(proc, values) {
            const scope = { vars: new Map(), types: new Map(), withs: [], proc, onError: null };
            proc.params.forEach((name, i) => scope.vars.set(name, values[i] instanceof Area ? values[i] : plain(values[i] ?? null)));
            if (proc.kind === "function") scope.vars.set(proc.name.toLowerCase(), null);
            yield { line: proc.line, vars: scope.vars, depth: values.length };
            let from = 0;
            for (;;) {
                try {
                    const left = yield* body(proc.body.slice(from), scope);
                    if (left && !["sub", "function"].includes(left.what)) throw Error(`Exit ${left.what} is outside of its loop.`);
                    break;
                } catch (problemFound) {
                    const target = scope.onError;
                    if (!target || target === "next" || problemFound.fatal) throw problemFound;
                    error = { number: problemFound.number ?? 13, description: problemFound.message };
                    from = proc.body.findIndex((node) => node.kind === "label" && node.name === target);
                    if (from < 0) throw problem(`There is no label ${target}:`, problemFound.line);
                    scope.onError = null;
                    scope.withs = [];
                }
            }
            return proc.kind === "function" ? scope.vars.get(proc.name.toLowerCase()) : null;
        }
        function call(proc, values) {
            const run = procedure(proc, values);
            let state = run.next();
            while (!state.done) state = run.next();
            return state.value;
        }

        function* body(list, scope) {
            for (const node of list) {
                if (node.kind === "label") continue;
                if (++steps > LIMIT) throw Object.assign(problem("The macro did not end after 30,000 steps, so it was stopped. Does the loop ever reach its end?", node.line), { fatal: true });
                yield { line: node.line, vars: scope.vars };
                try {
                    const left = yield* statement(node, scope);
                    if (left) return left;
                } catch (found) {
                    found.line ??= node.line;
                    if (scope.onError === "next" && !found.fatal) error = { number: found.number ?? 13, description: found.message };
                    else throw found;
                }
            }
            return null;
        }

        function* statement(node, scope) {
            const value = (tree) => evaluate(tree, scope);
            switch (node.kind) {
                case "dim":
                    for (const { name, size, type, value: fixed } of node.names) {
                        let first = fixed ? plain(value(fixed)) : START[type] ?? null;
                        if (size?.length) {
                            const [a, b] = size.length > 1 ? size.map((part) => number(value(part))) : [0, number(value(size[0]))];
                            first = Object.assign(Array(b - a + 1).fill(START[type] ?? null), { from: a });
                        }
                        scope.types.set(name, type);
                        scope.vars.set(name, first);
                    }
                    return null;
                case "assign": {
                    const fresh = value(node.value);
                    assign(node.target, node.set ? fresh : fresh instanceof Area && node.target.kind === "name" ? plain(fresh) : fresh, scope, node.set);
                    return null;
                }
                case "call": {
                    let { target, values } = node;
                    if (target.kind === "index" && !values.length) [target, values] = [target.object, target.values];
                    const own = target.kind === "name" && procedures.get(target.name);
                    if (own) {
                        const list = values.map(value);
                        if (list.length !== own.params.length) throw Error(`${own.name} needs ${own.params.length} values, but you gave ${list.length}.`);
                        const run = procedure(own, list);
                        yield* run;
                        return null;
                    }
                    if (target.kind === "name" && target.name === "msgbox") {
                        host.log.push(text(value(values[0])));
                        return null;
                    }
                    if (target.kind === "name") throw Error(`There is no macro or command “${target.text}”.`);
                    if (target.kind === "member" && target.object.kind === "name" && target.object.name === "debug") {
                        host.log.push(values.map((part) => text(value(part))).join(" "));
                        return null;
                    }
                    member(target, scope, values, true);
                    return null;
                }
                case "if":
                    for (const [test, list] of node.branches) if (truth(value(test))) return yield* body(list, scope);
                    return yield* body(node.other, scope);
                case "for": {
                    const [from, to, by] = [number(value(node.from)), number(value(node.to)), node.step ? number(value(node.step)) : 1];
                    check(node.name, scope);
                    scope.vars.set(node.name, from);
                    while (by >= 0 ? scope.vars.get(node.name) <= to : scope.vars.get(node.name) >= to) {
                        const left = yield* body(node.body, scope);
                        if (left?.what === "for") return null;
                        if (left) return left;
                        if (++steps > LIMIT) throw Object.assign(problem("The loop does not end.", node.line), { fatal: true });
                        yield { line: node.end, vars: scope.vars };
                        scope.vars.set(node.name, number(scope.vars.get(node.name)) + by);
                    }
                    return null;
                }
                case "each": {
                    const list = value(node.list);
                    check(node.name, scope);
                    const items = list instanceof Area ? list.cells.map(([r, c]) => new Area(host, list.sheet, r, c)) : list?.sheets ? [...host.book.sheets.keys()].map((name) => ({ sheet: name })) : Array.isArray(list) ? [...list] : null;
                    if (!items) throw Error("For Each needs a range, a list or the worksheets.");
                    for (const item of items) {
                        scope.vars.set(node.name, item);
                        const left = yield* body(node.body, scope);
                        if (left?.what === "for") return null;
                        if (left) return left;
                        yield { line: node.end, vars: scope.vars };
                    }
                    return null;
                }
                case "do":
                    for (;;) {
                        const go = (part) => !part || truth(value(part[1])) !== part[0];
                        if (!go(node.before)) return null;
                        const left = yield* body(node.body, scope);
                        if (left?.what === "do") return null;
                        if (left) return left;
                        if (!go(node.after)) return null;
                        if (++steps > LIMIT) throw Object.assign(problem("The loop does not end. Does the value in the condition change inside the loop?", node.line), { fatal: true });
                        yield { line: node.line, vars: scope.vars };
                    }
                case "select": {
                    const own = plain(value(node.value));
                    for (const [tests, list] of node.cases) {
                        if (!tests.length || tests.some((test) => (test.low ? compare(">=", own, plain(value(test.low))) && compare("<=", own, plain(value(test.high))) : compare(test.sign, own, plain(value(test.value)))))) return yield* body(list, scope);
                    }
                    return null;
                }
                case "with": {
                    scope.withs.push(value(node.object));
                    const left = yield* body(node.body, scope);
                    scope.withs.pop();
                    return left;
                }
                case "exit": return new Leave(node.what);
                case "onerror":
                    scope.onError = node.target === "0" || node.target === undefined ? null : node.target;
                    return null;
            }
            throw Error("This line is not part of the small VBA of this page.");
        }

        function truth(value) {
            value = plain(value);
            return typeof value === "boolean" ? value : number(value) !== 0;
        }
        function check(name, scope) {
            if (explicit && !scope.vars.has(name)) throw problem(`Variable not defined: ${name}. Write Dim ${name} first, or check the spelling.`);
        }
        function assign(target, value, scope, set) {
            if (target.kind === "name") {
                check(target.name, scope);
                const type = scope.types.get(target.name);
                if (set || value instanceof Area) scope.vars.set(target.name, value);
                else if (["long", "integer"].includes(type)) scope.vars.set(target.name, bankers(number(value)));
                else if (["double", "single", "currency", "date"].includes(type)) scope.vars.set(target.name, number(value));
                else if (type === "string") scope.vars.set(target.name, text(value));
                else if (type === "boolean") scope.vars.set(target.name, truth(value));
                else scope.vars.set(target.name, value);
                return;
            }
            if (target.kind === "index" && target.object.kind === "name" && Array.isArray(scope.vars.get(target.object.name))) {
                const list = scope.vars.get(target.object.name);
                if (list.two) {
                    const [i, j] = target.values.map((tree) => number(evaluate(tree, scope)) - 1);
                    if (list[i]?.[j] === undefined) throw Object.assign(Error("Subscript out of range: the list has no place with these numbers."), { number: 9 });
                    list[i][j] = plain(value);
                    return;
                }
                const at = number(evaluate(target.values[0], scope)) - list.from;
                if (at < 0 || at >= list.length) throw Object.assign(Error("Subscript out of range: the list has no place with this number."), { number: 9 });
                list[at] = plain(value);
                return;
            }
            if (target.kind === "member" && !(target.object.kind === "name" && false)) {
                const object = evaluate(target.object, scope);
                if (put(object, target.name, value, target.text)) return;
            }
            const area = evaluate(target, scope);
            if (area instanceof Area) return void put(area, "value", value);
            throw Error("This cannot get a value.");
        }
        function put(object, name, value, label = name) {
            if (object?.font || object?.interior) {
                const area = object.font ?? object.interior;
                const change = object.font ? { bold: (v) => ({ bold: truth(v) }), italic: (v) => ({ italic: truth(v) }), color: (v) => ({ ink: hex(number(v)) }), size: () => ({}) }[name] : { color: (v) => ({ back: hex(number(v)) }), colorindex: () => ({ back: "" }) }[name];
                if (!change) throw Error(`“${label}” is not part of this small VBA.`);
                for (const [r, c] of area.cells) host.look(area.sheet, r, c, change(value));
                return true;
            }
            if (object instanceof Area) {
                if (["value", "value2", "formula", "formula2"].includes(name)) {
                    const own = plain(value);
                    object.cells.forEach(([r, c]) => {
                        const [i, j] = [r - object.r1, c - object.c1];
                        const one = Array.isArray(own) ? (own.two ? own[i]?.[j] : own[j]) : own;
                        host.write(object.sheet, r, c, typeof one === "string" && one.startsWith("=") ? E.shift(one, i, j) : one);
                    });
                    return true;
                }
                if (name === "numberformat") {
                    for (const [r, c] of object.cells) host.look(object.sheet, r, c, { format: text(value) });
                    return true;
                }
                if (["horizontalalignment", "columnwidth", "rowheight", "wraptext"].includes(name)) return true;
            }
            if (object?.sheet && !(object instanceof Area) && name === "name") {
                host.rename(object.sheet, text(value));
                object.sheet = text(value);
                return true;
            }
            if (object?.app) return true; // Application.ScreenUpdating and others
            throw Error(`“${label}” is not part of this small VBA.`);
        }

        function compare(sign, a, b) {
            if (typeof a !== typeof b && a !== null && b !== null) {
                // A number and a text that looks like one are compared as numbers.
                const [x, y] = [Number(a), Number(b)];
                if (!Number.isNaN(x) && !Number.isNaN(y)) [a, b] = [x, y];
                else [a, b] = [typeof a === "number" ? 0 : 1, typeof b === "number" ? 0 : 1];
            } else if (a === null || b === null) {
                const like = a ?? b;
                [a, b] = [a, b].map((value) => value ?? (typeof like === "string" ? "" : typeof like === "boolean" ? false : 0));
            }
            return { "=": a === b, "<>": a !== b, "<": a < b, ">": a > b, "<=": a <= b, ">=": a >= b }[sign];
        }
        function evaluate(node, scope) {
            switch (node.kind) {
                case "value": return node.value;
                case "group": return plain(evaluate(node.value, scope));
                case "named": return evaluate(node.value, scope);
                case "with": {
                    if (!scope.withs.length) throw Error("A line that begins with a dot must stand inside With … End With.");
                    return scope.withs.at(-1);
                }
                case "not": {
                    const value = plain(evaluate(node.value, scope));
                    return typeof value === "boolean" ? !value : ~number(value);
                }
                case "minus": return -number(evaluate(node.value, scope));
                case "binary": {
                    if (node.sign === "is") return evaluate(node.a, scope) === evaluate(node.b, scope);
                    const [a, b] = [plain(evaluate(node.a, scope)), plain(evaluate(node.b, scope))];
                    if (node.sign === "&") return text(a) + text(b);
                    if (node.sign === "and") return typeof a === "boolean" && typeof b === "boolean" ? a && b : truth(a) && truth(b);
                    if (node.sign === "or") return truth(a) || truth(b);
                    if (node.sign === "xor") return truth(a) !== truth(b);
                    if ("=<>".includes(node.sign[0])) return compare(node.sign, a, b);
                    if (node.sign === "+" && typeof a === "string" && typeof b === "string") return a + b;
                    const [x, y] = [number(a), number(b)];
                    if (["/", "\\", "mod"].includes(node.sign) && y === 0) throw Object.assign(Error("Division by zero."), { number: 11 });
                    return { "+": x + y, "-": x - y, "*": x * y, "/": x / y, "^": x ** y, "\\": Math.trunc(bankers(x) / bankers(y)), mod: bankers(x) % bankers(y) }[node.sign];
                }
                case "name": return named(node, scope, []);
                case "index": {
                    if (node.object.kind === "name") return named(node.object, scope, node.values);
                    if (node.object.kind === "member") return member(node.object, scope, node.values);
                    throw Error("This cannot have brackets.");
                }
                case "member": return member(node, scope, []);
            }
            throw Error("This is not part of the small VBA of this page.");
        }
        function named({ name, text: label }, scope, trees) {
            const values = () => trees.map((tree) => evaluate(tree, scope));
            if (scope.vars.has(name) && !(trees.length && procedures.get(name)?.kind === "function")) {
                const own = scope.vars.get(name);
                if (!trees.length) return own;
                if (own instanceof Area) return cellIn(own, values());
                if (!Array.isArray(own)) throw Error(`${label} is not a list.`);
                const list = values().map(number);
                if (own.two) return own[list[0] - 1]?.[list[1] - 1];
                const at = list[0] - own.from;
                if (at < 0 || at >= own.length) throw Object.assign(Error("Subscript out of range: the list has no place with this number."), { number: 9 });
                return own[at];
            }
            const proc = procedures.get(name);
            if (proc) return call(proc, values());
            if (name in CONSTANTS) return CONSTANTS[name];
            const global = globals(name, values, { sheet: host.active });
            if (global !== undefined) return global;
            if (name === "worksheets" || name === "sheets") return sheets(values());
            if (name === "err") return { error: true };
            if (name === "application") return { app: true };
            if (name === "worksheetfunction") return { functions: true };
            if (name === "thisworkbook" || name === "activeworkbook") return { workbook: true };
            if (name === "activesheet") return { sheet: host.active };
            if (name === "selection") return host.chosen ?? new Area(host, host.active, 1, 1);
            if (name === "activecell") return host.chosen ? new Area(host, host.chosen.sheet, host.chosen.r1, host.chosen.c1) : new Area(host, host.active, 1, 1);
            if (name === "msgbox") {
                host.log.push(text(values()[0]));
                return 1;
            }
            if (name in FUNCTIONS) return FUNCTIONS[name](...values());
            if (explicit || trees.length) throw Error(trees.length ? `There is no function or list “${label}”.` : `Variable not defined: ${label}. Write Dim ${label} first, or check the spelling.`);
            return null;
        }
        function globals(name, values, { sheet }) {
            if (name === "range") {
                const [a, b] = values();
                if (a instanceof Area || b !== undefined) {
                    const [x, y] = [a, b].map((part) => (part instanceof Area ? part : areaOf(host, sheet, text(part))));
                    return new Area(host, x.sheet, Math.min(x.r1, y.r1), Math.min(x.c1, y.c1), Math.max(x.r2, y.r2), Math.max(x.c2, y.c2));
                }
                return areaOf(host, sheet, text(a));
            }
            if (name === "cells") {
                const list = values();
                if (!list.length) {
                    const { rows, cols } = host.book.sheets.get(sheet);
                    return new Area(host, sheet, 1, 1, rows, cols);
                }
                const [r, c] = [number(list[0]), typeof plain(list[1]) === "string" ? E.fromA1(`${plain(list[1]).toUpperCase()}1`).c : number(list[1])];
                if (r < 1 || c < 1) throw Object.assign(Error(`There is no cell in row ${r} and column ${c}. Rows and columns begin at 1.`), { number: 1004 });
                return new Area(host, sheet, r, c);
            }
            if (name === "rows" || name === "columns") {
                const [at] = values();
                if (at === undefined) return { count: name === "rows" ? LAST_ROW : 16384 };
                const { rows, cols } = host.book.sheets.get(sheet);
                return name === "rows" ? new Area(host, sheet, number(at), 1, number(at), cols) : new Area(host, sheet, 1, typeof at === "string" ? E.fromA1(`${at.toUpperCase()}1`).c : number(at), rows, typeof at === "string" ? E.fromA1(`${at.toUpperCase()}1`).c : number(at));
            }
            return undefined;
        }
        function sheets([which]) {
            if (which === undefined) return { sheets: true };
            const name = typeof which === "number" ? [...host.book.sheets.keys()][which - 1] : host.book.findSheet(text(which));
            if (!name) throw Object.assign(Error(`Subscript out of range: there is no sheet “${text(which)}”.`), { number: 9 });
            return { sheet: name };
        }
        function cellIn(area, [r, c = 1]) {
            return new Area(host, area.sheet, area.r1 + number(r) - 1, area.c1 + number(c) - 1);
        }
        function member(node, scope, trees, asCommand = false) {
            const object = evaluate(node.object, scope);
            const { name, text: label } = node;
            const values = () => trees.map((tree) => evaluate(tree, scope));
            const unknown = () => Error(`“${label}” is not part of this small VBA.`);
            if (object?.count !== undefined && name === "count") return object.count;
            if (object?.error) return name === "description" ? error.description : name === "number" ? error.number : null;
            if (object?.app) {
                if (name === "worksheetfunction") return { functions: true };
                return null;
            }
            if (object?.functions) {
                const list = values();
                const args = list.map((value) => (value instanceof Area ? `'${value.sheet}'!${value.address}` : typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : String(value)));
                if (host.dirty) host.book.recalculate();
                host.dirty = false;
                const result = E.calculate(host.book, host.active, 1, 1, `=${label.replace(/_/g, ".")}(${args.join(",")})`);
                if (E.isErr(result)) throw Object.assign(Error(`${label} found no result (${result.err}).`), { number: 1004 });
                return Array.isArray(result) ? result[0][0] : result;
            }
            if (object?.workbook) {
                if (name === "worksheets" || name === "sheets") return sheets(values());
                if (name === "name") return "Book1";
                if (name === "save") return null;
                throw unknown();
            }
            if (object?.sheets) {
                if (name === "count") return host.book.sheets.size;
                if (name === "add") return { sheet: host.addSheet() };
                throw unknown();
            }
            if (object instanceof Area) {
                const { sheet, r1, c1, r2, c2 } = object;
                switch (name) {
                    case "value": case "value2": return object.value();
                    case "text": return E.format(host.read(sheet, r1, c1), host.looks[sheet].get(`${r1},${c1}`)?.format);
                    case "formula": case "formula2": return host.fits(sheet, r1, c1) ? host.book.input(sheet, r1, c1) : "";
                    case "hasformula": return host.fits(sheet, r1, c1) && host.book.input(sheet, r1, c1).startsWith("=");
                    case "row": return r1;
                    case "column": return c1;
                    case "count": return object.cells.length;
                    case "address": return object.address.replace(/[A-Z]+|\d+/g, (part) => `$${part}`);
                    case "font": return { font: object };
                    case "interior": return { interior: object };
                    case "cells": return trees.length ? cellIn(object, values()) : object;
                    case "worksheet": case "parent": return { sheet };
                    case "entirerow": return new Area(host, sheet, r1, 1, r2, host.book.sheets.get(sheet).cols);
                    case "rows": return { count: r2 - r1 + 1 };
                    case "columns": return trees.length ? new Area(host, sheet, r1, c1 + number(values()[0]) - 1, r2, c1 + number(values()[0]) - 1) : { count: c2 - c1 + 1, autofit: true };
                    case "autofit": return null;
                    case "offset": {
                        const [r = 0, c = 0] = values().map(number);
                        if (r1 + r < 1 || c1 + c < 1) throw Object.assign(Error("This cell would lie outside of the sheet."), { number: 1004 });
                        return new Area(host, sheet, r1 + r, c1 + c, r2 + r, c2 + c);
                    }
                    case "resize": {
                        const [r, c] = values();
                        return new Area(host, sheet, r1, c1, r1 + (r ? number(r) : r2 - r1 + 1) - 1, c1 + (c ? number(c) : c2 - c1 + 1) - 1);
                    }
                    case "end": {
                        const way = values()[0];
                        const [dr, dc] = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[way] ?? [0, 0];
                        const size = host.book.sheets.get(sheet);
                        let [r, c] = [Math.min(r1, size.rows + 1), Math.min(c1, size.cols + 1)];
                        const inside = (a, b) => a >= 1 && b >= 1 && a <= size.rows + 1 && b <= size.cols + 1;
                        const full = !isEmpty(host, sheet, r, c) && inside(r + dr, c + dc) && !isEmpty(host, sheet, r + dr, c + dc);
                        if (full) while (inside(r + dr, c + dc) && !isEmpty(host, sheet, r + dr, c + dc)) [r, c] = [r + dr, c + dc];
                        else {
                            do [r, c] = [r + dr, c + dc]; while (inside(r, c) && isEmpty(host, sheet, r, c));
                            if (!inside(r, c)) [r, c] = [dr ? (dr < 0 ? 1 : LAST_ROW) : r, dc ? (dc < 0 ? 1 : 16384) : c];
                        }
                        return new Area(host, sheet, r, c);
                    }
                    case "currentregion": {
                        const [rows, cols] = host.used(sheet);
                        return new Area(host, sheet, 1, 1, rows, cols);
                    }
                    case "select": case "activate":
                        host.active = sheet;
                        host.chosen = object;
                        return null;
                    case "clearcontents": case "clear":
                        for (const [r, c] of object.cells) {
                            if (host.fits(sheet, r, c)) host.write(sheet, r, c, null);
                            if (name === "clear") host.looks[sheet].delete(`${r},${c}`);
                        }
                        return null;
                    case "delete": {
                        const size = host.book.sheets.get(sheet);
                        for (let r = r1; r <= size.rows; r++) for (let c = c1; c <= size.cols; c++) host.write(sheet, r, c, r + r2 - r1 + 1 <= size.rows ? host.book.input(sheet, r + r2 - r1 + 1, c) : null);
                        return null;
                    }
                    case "copy": {
                        const [to] = values();
                        if (!to) throw Error("Give Copy a target, for example .Copy Destination:=Range(\"D1\").");
                        const inputs = object.cells.map(([r, c]) => [r - r1, c - c1, host.fits(sheet, r, c) ? host.book.input(sheet, r, c) : "", host.looks[sheet].get(`${r},${c}`)]);
                        for (const [i, j, input, look] of inputs) {
                            host.write(to.sheet, to.r1 + i, to.c1 + j, input.startsWith("=") ? E.shift(input, to.r1 - r1, to.c1 - c1) : input);
                            if (look) host.look(to.sheet, to.r1 + i, to.c1 + j, look);
                        }
                        return null;
                    }
                }
                throw unknown();
            }
            if (object?.sheet) {
                if (name === "usedrange") {
                    const [rows, cols] = host.used(object.sheet);
                    return new Area(host, object.sheet, 1, 1, rows, cols);
                }
                if (name === "name") return object.sheet;
                if (name === "activate" || name === "select") {
                    host.active = object.sheet;
                    return null;
                }
                const found = globals(name, values, object);
                if (found !== undefined) return found;
                throw unknown();
            }
            if (object?.autofit && name === "autofit") return null;
            if (object?.sheets && asCommand) return null;
            throw Error(object === null || object === undefined ? `Object required: there is nothing before “.${label}”. Did you forget Set?` : `“${label}” is not part of this small VBA.`);
        }
    }

    const showVar = (value) => (value instanceof Area ? `Range ${value.address}` : value?.sheet ? `Sheet ${value.sheet}` : Array.isArray(value) ? `(${value.length} values)` : value === null || value === undefined ? "Empty" : typeof value === "string" ? `"${value}"` : text(value));

    // ---------- Office Scripts ----------

    const TYPE = "(?:string|number|boolean|void|unknown|any|Date|ExcelScript\\.\\w+)(?:\\[\\])*";
    const TYPES = `${TYPE}(?:\\s*\\|\\s*${TYPE})*`;
    function toJavaScript(source) {
        return source
            .replace(new RegExp(`:\\s*\\(${TYPES}\\)(?:\\[\\])+`, "g"), "")
            .replace(new RegExp(`:\\s*${TYPES}(?=\\s*[,)=;{\\n])`, "g"), "")
            .replace(new RegExp(`\\s+as\\s+(?:\\(${TYPES}\\)(?:\\[\\])*|${TYPES})`, "g"), "")
            .replace(/\)\s*\{/g, ") { __step();");
    }
    function script(source, host) {
        const wrap = (area) => {
            const { sheet, r1, c1, r2, c2 } = area;
            const [rows, cols] = [r2 - r1 + 1, c2 - c1 + 1];
            const read = (r, c) => host.read(sheet, r, c) ?? "";
            const clean = (value) => (E.isErr(value) ? value.err : value);
            const grid = (get) => Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => get(r1 + r, c1 + c)));
            const setAll = (values) => {
                if (values.length !== rows || values.some((row) => row.length !== cols)) throw Error(`The number of rows or columns does not fit. The range ${area.address} has ${rows} rows and ${cols} columns, but the values have ${values.length} rows and ${values[0]?.length} columns.`);
                area.cells.forEach(([r, c]) => host.write(sheet, r, c, values[r - r1][c - c1]));
            };
            const look = (change) => { for (const [r, c] of area.cells) host.look(sheet, r, c, change); };
            const color = (text) => ({ red: "#ff0000", yellow: "#ffff00", green: "#008000" }[text.toLowerCase()] ?? `#${text.replace("#", "")}`);
            const one = (value) => area.cells.forEach(([r, c]) => host.write(sheet, r, c, typeof value === "string" && value.startsWith("=") ? E.shift(value, r - r1, c - c1) : value));
            return {
                getValue: () => clean(read(r1, c1)), getValues: () => grid((r, c) => clean(read(r, c))), setValue: one, setValues: setAll, setFormula: one, setFormulas: setAll,
                getFormula: () => host.book.input(sheet, r1, c1), getFormulas: () => grid((r, c) => host.book.input(sheet, r, c)),
                getText: () => E.format(host.read(sheet, r1, c1), host.looks[sheet].get(`${r1},${c1}`)?.format), getTexts: () => grid((r, c) => E.format(host.read(sheet, r, c), host.looks[sheet].get(`${r},${c}`)?.format)),
                getAddress: () => `${sheet}!${area.address}`, getRowCount: () => rows, getColumnCount: () => cols, getRowIndex: () => r1 - 1, getColumnIndex: () => c1 - 1,
                getCell: (r, c) => wrap(new Area(host, sheet, r1 + r, c1 + c)), getRow: (r) => wrap(new Area(host, sheet, r1 + r, c1, r1 + r, c2)), getColumn: (c) => wrap(new Area(host, sheet, r1, c1 + c, r2, c1 + c)),
                getOffsetRange: (r, c) => wrap(new Area(host, sheet, r1 + r, c1 + c, r2 + r, c2 + c)), getResizedRange: (r, c) => wrap(new Area(host, sheet, r1, c1, r2 + r, c2 + c)), getLastRow: () => wrap(new Area(host, sheet, r2, c1, r2, c2)),
                setNumberFormat: (format) => look({ format }), clear: () => area.cells.forEach(([r, c]) => host.write(sheet, r, c, null)),
                getFormat: () => ({ getFill: () => ({ setColor: (text) => look({ back: color(text) }), clear: () => look({ back: "" }) }), getFont: () => ({ setBold: (bold) => look({ bold }), setItalic: (italic) => look({ italic }), setColor: (text) => look({ ink: color(text) }) }), autofitColumns() {}, setHorizontalAlignment() {} }),
            };
        };
        const wrapSheet = (name) => ({
            getName: () => name, setName(text) { host.rename(name, text); name = text; }, activate: () => { host.active = name; },
            getRange: (address) => wrap(address ? areaOf(host, name, address) : new Area(host, name, 1, 1, ...host.used(name))),
            getCell: (r, c) => wrap(new Area(host, name, r + 1, c + 1)),
            getRangeByIndexes: (r, c, rows, cols) => wrap(new Area(host, name, r + 1, c + 1, r + rows, c + cols)),
            getUsedRange: () => wrap(new Area(host, name, 1, 1, ...host.used(name))),
            delete() { host.book.sheets.delete(name); delete host.looks[name]; host.active = [...host.book.sheets.keys()][0]; host.dirty = true; },
        });
        // A clear message for everything that this page does not know
        const friendly = (object) => (object && typeof object === "object" && !Array.isArray(object) ? new Proxy(object, {
            get(target, key) {
                if (typeof key === "symbol" || key === "then") return target[key];
                if (!(key in target)) throw Error(`“${key}” does not exist here. Check the spelling and capital letters. This page knows only a part of Office Scripts.`);
                const own = target[key];
                return typeof own === "function" ? (...values) => friendly(own(...values)) : own;
            },
        }) : object);
        const workbook = friendly({
            getActiveWorksheet: () => wrapSheet(host.active), getWorksheets: () => [...host.book.sheets.keys()].map((name) => friendly(wrapSheet(name))),
            getWorksheet: (name) => { const own = host.book.findSheet(name); return own ? wrapSheet(own) : undefined; },
            addWorksheet: (name) => { const before = host.active; const own = host.addSheet(name); host.active = before; return wrapSheet(own); },
            getActiveCell: () => wrap(new Area(host, host.active, 1, 1)),
        });
        let steps = 0;
        const step = () => { if (++steps > LIMIT * 5) throw Error("The script did not end, so it was stopped. Does the loop ever reach its end?"); };
        const say = (...values) => host.log.push(values.map((value) => (typeof value === "object" ? JSON.stringify(value) : String(value))).join(" "));
        if (!/function\s+main\s*\(/.test(source)) throw Error("Every script needs a function with the name main.");
        const run = Function("workbook", "console", "ExcelScript", "__step", `"use strict";\n${toJavaScript(source)}\nreturn main(workbook);`);
        const names = new Proxy({}, { get: () => new Proxy({}, { get: (_, key) => String(key) }) });
        const result = run(workbook, { log: say }, names, step);
        if (result !== undefined) say(`The script returned: ${typeof result === "object" ? JSON.stringify(result) : result}`);
    }

    const run = (language, source, host) => {
        if (language === "script") return script(source, host);
        const steps = runVba(source, host);
        while (!steps.next().done);
        return undefined;
    };
    if (!inBrowser) {
        module.exports = { Host, run, runVba, parse };
        return;
    }

    // ---------- The box below the sheet ----------

    const { Sheet } = globalThis;
    const make = (tag, properties = {}, ...children) => {
        const element = Object.assign(document.createElement(tag), properties);
        element.append(...children);
        return element;
    };
    Sheet.extras.code = (sheet) => {
        const { code } = sheet.options;
        if (!code) return;
        const vba = code.language === "vba";
        sheet.figure.querySelector(".code-plain")?.remove();
        const editor = make("textarea", { className: "code-text", spellcheck: false, value: code.text, rows: code.text.split("\n").length + 1, wrap: "off" });
        editor.setAttribute("autocapitalize", "off");
        editor.setAttribute("aria-label", vba ? "VBA code" : "Office Script");
        const view = make("pre", { className: "walk-code", hidden: true });
        const watch = make("p", { className: "code-watch", hidden: true });
        const log = make("pre", { className: "code-log", hidden: true });
        log.setAttribute("role", "status");
        let live = null; // the macro that waits for the next step

        const stop = () => {
            live = null;
            view.hidden = true;
            watch.hidden = true;
            editor.hidden = false;
            stepButton.textContent = "Step by step";
        };
        const show = (line, className = "now") => {
            view.replaceChildren(...editor.value.split("\n").map((row, i) => make("span", { textContent: row || " ", className: i === line ? className : "" })));
            view.hidden = false;
            editor.hidden = true;
            const now = view.children[line];
            if (now) view.scrollTop = Math.max(0, now.offsetTop - view.offsetTop - 80);
        };
        const draw = (host) => {
            if (host) {
                sheet.sheet = sheet.book.sheets.has(sheet.sheet) && !host.moved ? sheet.sheet : host.active;
                log.textContent = host.log.join("\n");
                log.hidden = !host.log.length;
            }
            sheet.refresh();
        };
        const begin = () => {
            sheet.remember();
            return new Host(sheet.book, sheet.looks, sheet.sheet);
        };
        const fail = (found, host) => {
            draw(host);
            if (typeof found.line === "number") show(found.line, "wrong");
            const back = found.line === undefined ? "" : ` (line ${found.line + 1})`;
            sheet.say(`${found.message}${back}${typeof found.line === "number" ? " Click “Edit the code” to repair it." : ""}`, "wrong");
            if (typeof found.line === "number") {
                live = null;
                watch.hidden = true;
                stepButton.textContent = "Edit the code";
            }
        };
        const finish = (host) => {
            draw(host);
            sheet.say(host.log.length ? "The code has finished. It left a message." : "The code has finished. Look at the sheet.", "right");
        };
        const runAll = () => {
            stop();
            log.hidden = true;
            const host = begin();
            try {
                run(code.language, editor.value, host);
                finish(host);
            } catch (found) {
                fail(found, host);
            }
        };
        const one = () => {
            if (stepButton.textContent === "Edit the code") {
                stop();
                sheet.say("");
                editor.focus();
                return;
            }
            if (!live) {
                log.hidden = true;
                const host = begin();
                live = { host, steps: runVba(editor.value, host) };
                stepButton.textContent = "Next line";
            }
            const { host, steps } = live;
            try {
                const state = steps.next();
                if (state.done) {
                    stop();
                    return finish(host);
                }
                draw(host);
                show(state.value.line);
                const vars = [...state.value.vars].filter(([, value]) => value !== undefined);
                watch.replaceChildren(...vars.flatMap(([name, value]) => [make("span", {}, make("b", { textContent: name }), ` = ${showVar(value)}`)]));
                watch.hidden = !vars.length;
                sheet.say("The marked line runs next.");
            } catch (found) {
                fail(found, host);
            }
        };
        const button = Sheet.button;
        const stepButton = button("Step by step", one);
        const bar = make("div", { className: "run" }, button("Run", runAll));
        if (vba) bar.append(stepButton);
        if (sheet.options.answerCode) {
            const equal = () => {
                const results = (sheet.options.codeTests ?? [{}]).map((set) => [editor.value, sheet.options.answerCode].map((source) => {
                    const book = sheet.start.clone();
                    const [first] = book.sheets.keys();
                    for (const [place, input] of Object.entries(set)) {
                        const { r, c } = E.fromA1(place);
                        book.set(first, r, c, input);
                    }
                    const looks = Object.fromEntries(Object.entries(sheet.startLooks).map(([name, map]) => [name, new Map(map)]));
                    const host = new Host(book, looks, first);
                    run(code.language, source, host);
                    book.recalculate();
                    return { book, looks, log: host.log };
                }));
                for (const [mine, wanted] of results) {
                    for (const [name, { rows, cols }] of wanted.book.sheets) {
                        if (!mine.book.sheets.has(name)) return `The sheet ${name} is missing.`;
                        for (let r = 1; r <= rows; r++) for (let c = 1; c <= cols; c++) {
                            const read = ({ book }) => { const size = book.sheets.get(name); return r <= size.rows && c <= size.cols ? book.get(name, r, c) ?? "" : ""; };
                            const [a, b] = [read(mine), read(wanted)].map((value) => (E.isErr(value) ? value.err : typeof value === "number" ? Number(value.toFixed(8)) : value));
                            if (a !== b) return `Look at ${E.toA1(r, c)}${wanted.book.sheets.size > 1 ? ` on the sheet ${name}` : ""}: it is ${a === "" ? "empty" : `“${a}”`}, but it should be ${b === "" ? "empty" : `“${b}”`}. The check also uses other data.`;
                            const [x, y] = [mine, wanted].map(({ looks }) => Boolean(looks[name]?.get(`${r},${c}`)?.back));
                            if (x !== y) return `The colour of ${E.toA1(r, c)} is not right. It should ${y ? "" : "not "}be filled.`;
                        }
                    }
                    if (wanted.log.length && !mine.log.length) return "The message is still missing.";
                }
                return null;
            };
            let given = 0;
            bar.append(button("Check my code", () => {
                stop();
                try {
                    const wrong = equal();
                    sheet.say(wrong ?? `Correct. ${sheet.options.codeDone ?? ""}`, wrong ? "wrong" : "right");
                    if (!wrong) Progress.solve(sheet.figure);
                } catch (found) {
                    fail(found);
                }
            }), button("Hint", () => sheet.say(sheet.options.codeHints[Math.min(given++, sheet.options.codeHints.length - 1)])));
        }
        bar.append(button("Reset the code", () => {
            stop();
            editor.value = code.text;
            log.hidden = true;
            sheet.say("The code is back at the start.");
        }));
        editor.addEventListener("keydown", (event) => {
            if (event.key !== "Tab" || event.shiftKey || !editor.dataset.typed) return;
            event.preventDefault();
            editor.setRangeText("    ", editor.selectionStart, editor.selectionEnd, "end");
        });
        // Tab writes spaces only after somebody has typed, so that keyboard users can leave the box.
        editor.addEventListener("input", () => { editor.dataset.typed = "yes"; });
        editor.addEventListener("blur", () => { delete editor.dataset.typed; });
        const box = make("div", { className: "code-box" }, make("p", { className: "label", textContent: vba ? "VBA" : "Office Script" }), editor, view, watch, bar, log);
        sheet.figure.querySelector(".xl-box").after(box);
        sheet.code = { editor, runAll, stop };
        const old = sheet.resetForm;
        sheet.resetForm = () => {
            old?.();
            stop();
            log.hidden = true;
        };
    };
})();
