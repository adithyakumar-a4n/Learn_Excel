// The formula engine behind every practice sheet: it reads, calculates, copies and explains formulas.
// It knows only the functions that the course teaches. functions.js adds dates, statistics, finance and more.
// tools/tests/test-engine.cjs compares both files with real Excel.
(() => {
    "use strict";

    // ---------- Values ----------
    // A value is a number, a text, true or false, null for an empty cell, or an error such as { err: "#N/A" }.
    // A formula can also give a range (Rng) or a table of values (an array of rows).

    const fail = (err, detail) => ({ err, detail });
    const isErr = (value) => value !== null && typeof value === "object" && "err" in value;
    const NA = "#N/A";
    const VALUE = "#VALUE!";

    class Rng {
        constructor(sheet, r1, c1, r2 = r1, c2 = c1) {
            this.sheet = sheet;
            this.r1 = Math.min(r1, r2);
            this.r2 = Math.max(r1, r2);
            this.c1 = Math.min(c1, c2);
            this.c2 = Math.max(c1, c2);
        }
        get single() { return this.r1 === this.r2 && this.c1 === this.c2; }
        get rows() { return this.r2 - this.r1 + 1; }
        get cols() { return this.c2 - this.c1 + 1; }
    }

    const colName = (c) => (c > 26 ? colName(Math.floor((c - 1) / 26)) : "") + String.fromCharCode(65 + ((c - 1) % 26));
    const colNumber = (name) => [...name.toUpperCase()].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0);
    const toA1 = (r, c) => `${colName(c)}${r}`;
    function fromA1(text) {
        const match = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(text);
        return { r: Number(match[2]), c: colNumber(match[1]) };
    }
    // "B2:C4" gives every cell of the range, row by row.
    function cellsOf(text) {
        const [a, b = a] = text.split(":").map(fromA1);
        const cells = [];
        for (let r = a.r; r <= b.r; r++) for (let c = a.c; c <= b.c; c++) cells.push({ r, c });
        return cells;
    }

    const tidy = (number) => Number(number.toPrecision(15)); // Excel keeps 15 digits

    function readNumber(text) {
        const clean = text.trim().replace(/^(-?)₹\s*/, "$1");
        if (/^-?(?=\.?\d)(\d+|\d{1,3}(,\d{2,3})+)?(\.\d*)?(e[+-]?\d+)?%?$/i.test(clean) && /\d/.test(clean)) {
            const number = Number(clean.replace(/[,%]/g, ""));
            return clean.endsWith("%") ? tidy(number / 100) : number;
        }
        return null;
    }

    // A date is the number of days since the end of 1899. A time is a part of a day.
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const toSerial = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5);
    function readDate(text) {
        const clean = text.trim();
        let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(clean);
        if (match) return { value: toSerial(+match[1], +match[2], +match[3]), format: "d mmm yyyy" };
        match = /^(\d{1,2})[- ]([A-Za-z]{3})[a-z]*[- ](\d{4})$/.exec(clean);
        const month = match ? MONTHS.findIndex((name) => name.toLowerCase() === match[2].toLowerCase()) : -1;
        if (month >= 0) return { value: toSerial(+match[3], month + 1, +match[1]), format: "d mmm yyyy" };
        match = /^(\d{1,3}):(\d{2})(?::(\d{2}))?\s*(am|pm)?$/i.exec(clean);
        if (!match || +match[2] > 59) return null;
        const half = match[4] ? (+match[1] % 12) + (/pm/i.test(match[4]) ? 12 : 0) : +match[1];
        return { value: (half * 3600 + match[2] * 60 + +(match[3] ?? 0)) / 86400, format: half > 23 ? "[h]:mm" : match[4] ? "h:mm AM/PM" : "h:mm" };
    }

    function num(value) {
        if (isErr(value)) throw value;
        if (typeof value === "number") return value;
        if (value === null || value === undefined) return 0;
        if (typeof value === "boolean") return value ? 1 : 0;
        const number = readNumber(value) ?? readDate(value)?.value ?? null;
        if (number === null) throw fail(VALUE, `"${value}" is text, not a number.`);
        return number;
    }

    function text(value) {
        if (isErr(value)) throw value;
        if (value === null || value === undefined) return "";
        if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
        return typeof value === "number" ? String(tidy(value)) : value;
    }

    function bool(value) {
        if (isErr(value)) throw value;
        if (typeof value === "string") {
            if (/^true$/i.test(value)) return true;
            if (/^false$/i.test(value)) return false;
            throw fail(VALUE, `"${value}" is not TRUE or FALSE.`);
        }
        return Boolean(value);
    }

    // Numbers come before text, text before FALSE and TRUE, and errors are last. Capital letters make no difference.
    const rank = (value) => (typeof value === "number" ? 0 : typeof value === "string" ? 1 : isErr(value) ? 3 : 2);
    function compare(a, b) {
        if (a === null) a = typeof b === "string" ? "" : typeof b === "boolean" ? false : 0;
        if (b === null) b = typeof a === "string" ? "" : typeof a === "boolean" ? false : 0;
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        if (isErr(a)) return 0; // all errors are equal when Excel sorts
        if (typeof a === "number") return tidy(a) - tidy(b);
        if (typeof a === "boolean") return a - b;
        const [x, y] = [a.toLowerCase(), b.toLowerCase()];
        return x === y ? 0 : x.localeCompare(y) || (x < y ? -1 : 1);
    }

    // ---------- Reading a formula ----------

    const SHEET = "(?:'(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_.]*(?::[A-Za-z_][A-Za-z0-9_.]*)?)!";
    const CELL = "\\$?[A-Za-z]{1,3}\\$?[1-9][0-9]*";
    const RULES = [
        ["space", /^\s+/],
        ["text", /^"(?:[^"]|"")*"/],
        ["error", /^#(?:N\/A|DIV\/0!|VALUE!|REF!|NAME\?|NUM!|NULL!|SPILL!|CALC!)/i],
        ["ref", new RegExp(`^(${SHEET})?(${CELL})(?::(${CELL}))?(#)?(?![A-Za-z0-9_.(!])`)],
        ["cols", new RegExp(`^(${SHEET})?(\\$?[A-Za-z]{1,3}):(\\$?[A-Za-z]{1,3})(?![A-Za-z0-9_.(!])`)],
        ["number", /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i],
        ["func", /^[A-Za-z_][A-Za-z0-9_.]*(?=\()/],
        ["name", /^[A-Za-z_][A-Za-z0-9_.]*/],
        ["optional", /^\[[A-Za-z_][A-Za-z0-9_.]*\]/],
        ["op", /^(?:<>|<=|>=|[-+*/^&=<>%(),;{}@])/],
    ];

    class FormulaProblem extends Error {}

    // With "loose", an unfinished formula gives the pieces that can be read so far.
    function tokenize(formula, loose = false) {
        const tokens = [];
        let at = formula.startsWith("=") ? 1 : 0;
        while (at < formula.length) {
            const rest = formula.slice(at);
            let found = null;
            for (const [type, rule] of RULES) {
                const match = rule.exec(rest);
                if (match) {
                    found = { type, match, raw: match[0], start: at, end: at + match[0].length };
                    break;
                }
            }
            if (!found) {
                if (loose) return tokens;
                if (rest.startsWith('"')) throw new FormulaProblem("A text needs a quotation mark at both ends.");
                throw new FormulaProblem(`The character ${rest[0]} does not belong here.`);
            }
            if (found.type !== "space") tokens.push(found);
            at = found.end;
        }
        return tokens;
    }

    function readCell(raw) {
        const [, absC, letters, absR, digits] = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/.exec(raw);
        return { c: colNumber(letters), r: Number(digits), absC: absC === "$", absR: absR === "$" };
    }
    const cellText = (cell) => `${cell.absC ? "$" : ""}${colName(cell.c)}${cell.absR ? "$" : ""}${cell.r}`;
    const sheetName = (prefix) => prefix && prefix.slice(0, -1).replace(/^'|'$/g, "").replace(/''/g, "'");

    function refNode({ match }) {
        return {
            t: "ref",
            prefix: match[1] ?? "",
            sheet: sheetName(match[1]),
            a: readCell(match[2]),
            b: match[3] ? readCell(match[3]) : null,
            spill: Boolean(match[4]),
        };
    }

    const LEVELS = [["=", "<>", "<", ">", "<=", ">="], ["&"], ["+", "-"], ["*", "/"], ["^"]];

    function parse(formula) {
        const tokens = tokenize(formula);
        let at = 0;
        const peek = () => (tokens[at]?.type === "op" ? tokens[at].raw : null);
        const take = (raw) => {
            if (peek() !== raw) return false;
            at += 1;
            return true;
        };
        const close = () => {
            if (take(")")) return;
            if (at < tokens.length) throw new FormulaProblem(`Something is missing before ${tokens[at].raw}. Is there a comma or an operator?`);
            const problem = new FormulaProblem("A closing bracket ) is missing.");
            problem.bracket = true;
            throw problem;
        };

        function binary(level) {
            if (level === LEVELS.length) return unary();
            let left = binary(level + 1);
            while (LEVELS[level].includes(peek())) {
                const op = tokens[at++].raw;
                left = { t: "bin", op, left, right: binary(level + 1) };
            }
            return left;
        }
        // In Excel, a minus sign comes before ^, so =-2^2 gives 4.
        function unary() {
            if (take("-")) return { t: "neg", arg: unary() };
            if (take("+")) return unary();
            const own = take("@"); // =@A2:A9 takes one value from the list, the one in its own row
            let node = single();
            while (peek() === "(" && node.t === "func") node = { t: "call", target: node, args: call("").args };
            if (own) node = { t: "own", arg: node };
            while (take("%")) node = { t: "pct", arg: node };
            return node;
        }
        function single() {
            const token = tokens[at++];
            if (!token) throw new FormulaProblem("The formula is not finished.");
            switch (token.type) {
                case "number": return { t: "lit", v: Number(token.raw) };
                case "text": return { t: "lit", v: token.raw.slice(1, -1).replace(/""/g, '"') };
                case "error": return { t: "lit", v: fail(token.raw.toUpperCase()) };
                case "ref": return refNode(token);
                case "cols": return {
                    t: "cols", prefix: token.match[1] ?? "", sheet: sheetName(token.match[1]),
                    from: token.match[2].toUpperCase(), to: token.match[3].toUpperCase(),
                };
                case "name":
                    if (/^(true|false)$/i.test(token.raw)) return { t: "lit", v: /^true$/i.test(token.raw) };
                    return { t: "name", name: token.raw };
                case "optional": return { t: "optional", name: token.raw.slice(1, -1) };
                case "func": return call(token.raw);
            }
            if (token.raw === "(") {
                const arg = binary(0);
                close();
                return { t: "paren", arg };
            }
            if (token.raw === "{") return list();
            throw new FormulaProblem(at > 1 ? `Something is missing before ${token.raw}` : `A formula cannot begin with ${token.raw}`);
        }
        function call(raw) {
            const name = raw.toUpperCase().replace(/^_XLFN\.(_XLWS\.)?/, "");
            at += 1; // the opening bracket
            const args = [];
            if (take(")")) return { t: "func", name, args };
            do {
                args.push([",", ")"].includes(peek()) ? { t: "empty" } : binary(0));
            } while (take(","));
            close();
            return { t: "func", name, args };
        }
        function list() {
            const rows = [[]];
            do {
                const minus = take("-");
                const item = single();
                if (item.t !== "lit") throw new FormulaProblem("A list in { } can contain only values.");
                rows.at(-1).push(minus ? -item.v : item.v);
                if (take(";")) rows.push([]);
                else if (!take(",")) break;
            } while (true);
            if (!take("}")) throw new FormulaProblem("A closing bracket } is missing.");
            return { t: "lit", v: rows };
        }

        if (tokens.length === 0) throw new FormulaProblem("The formula is empty.");
        const tree = binary(0);
        if (at < tokens.length) throw new FormulaProblem(`Excel does not expect ${tokens[at].raw} here.`);
        return tree;
    }

    // Excel adds missing brackets at the end of a formula for you.
    function complete(formula) {
        for (let i = 0; ; i++) {
            try {
                parse(formula);
                return formula;
            } catch (problem) {
                if (!problem.bracket || i > 9) throw problem;
                formula += ")";
            }
        }
    }

    // ---------- Changing the references in a formula ----------

    function mapRefs(formula, change) {
        let result = "";
        let at = 0;
        for (const token of tokenize(formula, true)) {
            if (token.type !== "ref") continue;
            result += formula.slice(at, token.start) + change(refNode(token), token);
            at = token.end;
        }
        return result + formula.slice(at);
    }
    const refText = (node) => `${node.prefix}${cellText(node.a)}${node.b ? `:${cellText(node.b)}` : ""}${node.spill ? "#" : ""}`;

    // Copy a formula to another cell: references without $ move with it.
    function shift(formula, rows, cols) {
        if (!formula.startsWith("=")) return formula;
        return mapRefs(formula, (node) => {
            for (const cell of [node.a, node.b]) {
                if (!cell) continue;
                if (!cell.absR) cell.r += rows;
                if (!cell.absC) cell.c += cols;
                if (cell.r < 1 || cell.c < 1) return "#REF!";
            }
            return refText(node);
        });
    }

    const LOCKS = [[false, false], [true, true], [false, true], [true, false]]; // [column, row], in the order of F4
    function lock(node, form) {
        for (const cell of [node.a, node.b]) if (cell) [cell.absC, cell.absR] = LOCKS[form];
        return refText(node);
    }
    const lockForm = (node) => LOCKS.findIndex(([c, r]) => c === node.a.absC && r === node.a.absR);

    // The F4 key: change the reference at the cursor from A1 to $A$1, A$1, $A1 and back.
    function cycleRef(formula, caret) {
        let place = null;
        const changed = mapRefs(formula, (node, token) => {
            if (place !== null || caret < token.start || caret > token.end) return token.raw;
            const next = lock(node, (lockForm(node) + 1) % 4);
            place = token.start + next.length;
            return next;
        });
        return place === null ? null : { formula: changed, caret: place };
    }

    // ---------- Functions ----------

    const FUNCTIONS = {};
    // kind "each": works on single values, and once per cell for a range. An error in goes straight out.
    // kind "raw": the same, but the function sees errors.
    // kind "all": receives ranges and tables as they are.
    // kind "lazy": receives the parts of the formula and decides what to calculate.
    function define(signature, kind, run) {
        const [, name, list] = /^([A-Z.0-9]+)\((.*)\)$/.exec(signature);
        const args = list ? list.split(", ") : [];
        const more = args.at(-1) === "...";
        if (more) args.pop();
        FUNCTIONS[name] = {
            signature, kind, run, args,
            min: args.filter((arg) => !arg.startsWith("[")).length,
            max: more ? Infinity : args.length,
        };
    }

    const isTable = (value) => Array.isArray(value) || value instanceof Rng;

    // Everything from here to the end of the functions needs the workbook to look into ranges.
    let book = null;

    function table(value) {
        if (Array.isArray(value)) return value;
        if (!(value instanceof Rng)) return [[value ?? null]];
        const rows = [];
        for (let r = value.r1; r <= value.r2; r++) {
            const row = [];
            for (let c = value.c1; c <= value.c2; c++) row.push(book.get(value.sheet, r, c));
            rows.push(row);
        }
        return rows;
    }
    const plain = (value) => {
        if (value instanceof Rng) return value.single ? book.get(value.sheet, value.r1, value.c1) : table(value);
        if (Array.isArray(value) && value.length === 1 && value[0].length === 1) return value[0][0];
        return value;
    };
    const one = (value) => {
        const result = plain(value);
        return Array.isArray(result) ? result[0][0] : result;
    };
    const guard = (run) => {
        try {
            const result = run();
            return typeof result === "number" && !Number.isFinite(result) ? fail("#NUM!") : result;
        } catch (error) {
            if (isErr(error)) return error;
            throw error;
        }
    };

    // Run a function once, or once for every cell when a value is a table.
    function lift(run, values) {
        const items = values.map(plain);
        if (!items.some(Array.isArray)) return guard(() => run(...items));
        const tables = items.map((item) => (Array.isArray(item) ? item : [[item]]));
        const rows = Math.max(...tables.map((item) => item.length));
        const cols = Math.max(...tables.map((item) => item[0].length));
        return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
            const cells = tables.map((item) => {
                const row = item.length === 1 ? item[0] : item[r];
                const cell = row && (row.length === 1 ? row[0] : row[c]);
                return cell === undefined && row?.length !== 1 ? fail(NA) : cell;
            });
            return guard(() => run(...cells));
        }));
    }

    const flat = (values) => values.flatMap((value) => table(value).flat());
    // In a range, only real numbers count. A value written in the formula is converted.
    function numbers(values) {
        const found = [];
        for (const value of values) {
            if (!isTable(value)) found.push(num(value));
            else for (const cell of table(value).flat()) {
                if (isErr(cell)) throw cell;
                if (typeof cell === "number") found.push(cell);
            }
        }
        return found;
    }
    const sum = (list) => list.reduce((total, number) => total + number, 0);
    function average(list) {
        if (list.length === 0) throw fail("#DIV/0!", "There are no numbers to average.");
        return sum(list) / list.length;
    }

    define("SUM(number1, [number2], ...)", "all", (...v) => sum(numbers(v)));
    define("AVERAGE(number1, [number2], ...)", "all", (...v) => average(numbers(v)));
    define("MIN(number1, [number2], ...)", "all", (...v) => numbers(v).reduce((a, b) => Math.min(a, b), Infinity));
    define("MAX(number1, [number2], ...)", "all", (...v) => numbers(v).reduce((a, b) => Math.max(a, b), -Infinity));
    for (const name of ["MIN", "MAX"]) {
        const { run } = FUNCTIONS[name];
        FUNCTIONS[name].run = (...v) => (numbers(v).length ? run(...v) : 0);
    }
    define("PRODUCT(number1, [number2], ...)", "all", (...v) => {
        const list = numbers(v);
        return list.length ? list.reduce((a, b) => a * b, 1) : 0;
    });
    define("COUNT(value1, [value2], ...)", "all", (...v) => sum(v.map((value) => (isTable(value)
        ? table(value).flat().filter((cell) => typeof cell === "number").length
        : isErr(value) || (typeof value === "string" && readNumber(value) === null) ? 0 : 1))));
    define("COUNTA(value1, [value2], ...)", "all", (...v) => sum(v.map((value) => (isTable(value) ? table(value).flat().filter((cell) => cell !== null).length : 1))));
    define("COUNTBLANK(range)", "all", (range) => flat([range]).filter((cell) => cell === null || cell === "").length);
    define("MEDIAN(number1, [number2], ...)", "all", (...v) => {
        const list = numbers(v).sort((a, b) => a - b);
        if (list.length === 0) throw fail("#NUM!");
        const middle = list.length / 2;
        return list.length % 2 ? list[Math.floor(middle)] : (list[middle - 1] + list[middle]) / 2;
    });
    for (const [name, order] of [["LARGE", -1], ["SMALL", 1]]) {
        define(`${name}(array, k)`, "all", (array, k) => lift((position) => {
            const list = numbers([array]).sort((a, b) => (a - b) * order);
            const place = Math.ceil(num(position));
            if (place < 1 || place > list.length) throw fail("#NUM!", `There are only ${list.length} numbers.`);
            return list[place - 1];
        }, [k]));
    }

    const rounding = (method) => (number, digits) => {
        const power = 10 ** Math.trunc(num(digits));
        const size = tidy(Math.abs(num(number)) * power);
        return tidy((Math.sign(num(number)) * method(size)) / power) || 0;
    };
    define("ROUND(number, num_digits)", "each", rounding(Math.round));
    define("ROUNDUP(number, num_digits)", "each", rounding(Math.ceil));
    define("ROUNDDOWN(number, num_digits)", "each", rounding(Math.floor));
    define("TRUNC(number, [num_digits])", "each", (number, digits) => rounding(Math.floor)(number, digits ?? 0));
    define("INT(number)", "each", (number) => Math.floor(tidy(num(number))));
    define("ABS(number)", "each", (number) => Math.abs(num(number)));
    define("MOD(number, divisor)", "each", (number, divisor) => {
        const [n, d] = [num(number), num(divisor)];
        if (d === 0) throw fail("#DIV/0!");
        return tidy(n - d * Math.floor(tidy(n / d)));
    });
    const power = (base, exponent) => {
        const [b, e] = [num(base), num(exponent)];
        if (b === 0 && e === 0) throw fail("#NUM!");
        if (b === 0 && e < 0) throw fail("#DIV/0!");
        const result = b ** e;
        if (Number.isNaN(result)) throw fail("#NUM!");
        return result;
    };
    define("POWER(number, power)", "each", power);
    define("SQRT(number)", "each", (number) => {
        if (num(number) < 0) throw fail("#NUM!", "A negative number has no square root.");
        return Math.sqrt(num(number));
    });

    define("SUMPRODUCT(array1, [array2], ...)", "all", (...v) => {
        const tables = v.map(table);
        const [rows, cols] = [tables[0].length, tables[0][0].length];
        if (tables.some((item) => item.length !== rows || item[0].length !== cols)) throw fail(VALUE, "The ranges must have the same size.");
        let total = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            total += tables.reduce((product, item) => {
                if (isErr(item[r][c])) throw item[r][c];
                return product * (typeof item[r][c] === "number" ? item[r][c] : 0);
            }, 1);
        }
        return total;
    });

    // Logic

    function truths(values) {
        const found = [];
        for (const value of values) {
            if (!isTable(value)) found.push(bool(value));
            else for (const cell of table(value).flat()) {
                if (isErr(cell)) throw cell;
                if (typeof cell === "number" || typeof cell === "boolean") found.push(Boolean(cell));
            }
        }
        if (found.length === 0) throw fail(VALUE, "There is nothing that is TRUE or FALSE.");
        return found;
    }
    define("AND(logical1, [logical2], ...)", "all", (...v) => truths(v).every(Boolean));
    define("OR(logical1, [logical2], ...)", "all", (...v) => truths(v).some(Boolean));
    define("XOR(logical1, [logical2], ...)", "all", (...v) => truths(v).filter(Boolean).length % 2 === 1);
    define("NOT(logical)", "each", (value) => !bool(value));
    define("IF(logical_test, value_if_true, [value_if_false])", "lazy", (ev, test, yes, no) => {
        const value = plain(ev(test));
        const other = () => (no ? ev(no) : false);
        if (Array.isArray(value)) return lift((v, a, b) => (isErr(v) ? v : bool(v) ? a : b), [value, ev(yes), other()]);
        return bool(value) ? ev(yes) : other();
    });
    define("IFS(logical_test1, value_if_true1, ...)", "lazy", (ev, ...parts) => {
        for (let i = 0; i < parts.length; i += 2) if (bool(one(ev(parts[i])))) return ev(parts[i + 1]);
        throw fail(NA, "None of the tests is TRUE.");
    });
    define("SWITCH(expression, value1, result1, ...)", "lazy", (ev, expression, ...parts) => {
        const value = one(ev(expression));
        if (isErr(value)) throw value;
        for (let i = 0; i + 1 < parts.length; i += 2) if (compare(value, one(ev(parts[i]))) === 0) return ev(parts[i + 1]);
        if (parts.length % 2) return ev(parts.at(-1));
        throw fail(NA, "No value matches.");
    });
    define("LET(name1, name_value1, calculation_or_name2, ...)", "lazy", (ev, ...parts) => {
        const step = (i) => {
            if (i === parts.length - 1) return ev(parts[i]);
            if (parts[i].t !== "name" || i + 1 >= parts.length) throw fail("#NAME?", "LET needs a name, then its value.");
            return withScope({ name: parts[i].name.toUpperCase(), value: ev(parts[i + 1]), next: book.scope }, () => step(i + 2));
        };
        return step(0);
    });
    define("LAMBDA(parameter_or_calculation, ...)", "lazy", (ev, ...parts) => {
        const params = parts.slice(0, -1).map((part) => {
            const optional = part.t === "optional";
            if (part.t !== "name" && !optional) throw fail(VALUE, "LAMBDA needs names first, then a calculation.");
            return { name: part.name, optional };
        });
        return new Fn(params, parts.at(-1), book.scope);
    });
    define("ISOMITTED(argument)", "lazy", (ev, part) => part.t === "name" && Boolean(findLocal(part.name)?.missing));
    define("IFERROR(value, value_if_error)", "raw", (value, other) => (isErr(value) ? other ?? null : value));
    define("IFNA(value, value_if_na)", "raw", (value, other) => (isErr(value) && value.err === NA ? other ?? null : value));
    define("ISBLANK(value)", "raw", (value) => value === null);
    define("ISNUMBER(value)", "raw", (value) => typeof value === "number");
    define("ISTEXT(value)", "raw", (value) => typeof value === "string");
    define("ISERROR(value)", "raw", isErr);
    define("ISNA(value)", "raw", (value) => isErr(value) && value.err === NA);

    // Conditional totals

    const hasWildcard = (value) => typeof value === "string" && /[*?~]/.test(value);
    function wildcard(pattern, whole = true) {
        const source = pattern.replace(/~[*?~]|[\s\S]/g, (part) => {
            if (part.length === 2) return `\\${part[1]}`;
            if (part === "*") return "[\\s\\S]*";
            if (part === "?") return "[\\s\\S]";
            return part.replace(/[.+^${}()|[\]\\/-]/, "\\$&");
        });
        return new RegExp(whole ? `^${source}$` : source, "i");
    }

    function criterion(rule) {
        if (isErr(rule)) return (cell) => isErr(cell) && cell.err === rule.err;
        const [, op, rest] = /^(<>|<=|>=|=|<|>)?([\s\S]*)$/.exec(text(rule ?? 0));
        const number = readNumber(rest);
        const target = number ?? (/^(true|false)$/i.test(rest) ? /^true$/i.test(rest) : rest);
        const matches = (cell) => {
            if (isErr(cell)) return false;
            if (rest === "") return op ? cell === null : cell === null || cell === "";
            if (typeof target === "string") return typeof cell === "string" && wildcard(target).test(cell);
            if (typeof target === "number" && typeof cell === "string") return readNumber(cell) === target;
            return cell !== null && compare(cell, target) === 0 && typeof cell === typeof target;
        };
        if (!op || op === "=") return matches;
        if (op === "<>") return (cell) => !matches(cell);
        return (cell) => {
            if (cell === null || typeof cell !== typeof target) return false;
            const order = compare(cell, target);
            return op === "<" ? order < 0 : op === ">" ? order > 0 : op === "<=" ? order <= 0 : order >= 0;
        };
    }

    // Which numbers belong to the rows that fit all conditions?
    function chosen(values, ranges, rules) {
        const tables = ranges.map(table);
        const tests = rules.map(criterion);
        const cells = [];
        values.forEach((row, r) => row.forEach((value, c) => {
            if (tests.every((test, i) => test(tables[i][r][c]))) cells.push(value);
        }));
        return cells;
    }
    function conditional(values, pairs, finish) {
        const ranges = pairs.filter((_, i) => i % 2 === 0);
        const rules = pairs.filter((_, i) => i % 2 === 1);
        const size = table(values);
        if (ranges.some((range) => table(range).length !== size.length || table(range)[0].length !== size[0].length)) {
            throw fail(VALUE, "The ranges must have the same size.");
        }
        return lift((...single) => finish(chosen(size, ranges, single)), rules);
    }
    // SUMIF and AVERAGEIF use only the first cell of the last range, and take the size from the first range.
    const sameSize = (range, values) => (values instanceof Rng && range instanceof Rng
        ? new Rng(values.sheet, values.r1, values.c1, values.r1 + range.rows - 1, values.c1 + range.cols - 1)
        : values ?? range);
    const total = (cells) => sum(numbers([[cells]]));
    const mean = (cells) => average(numbers([[cells]]));

    define("SUMIF(range, criteria, [sum_range])", "all", (range, rule, values) => conditional(sameSize(range, values), [range, rule], total));
    define("AVERAGEIF(range, criteria, [average_range])", "all", (range, rule, values) => conditional(sameSize(range, values), [range, rule], mean));
    define("COUNTIF(range, criteria)", "all", (range, rule) => conditional(range, [range, rule], (cells) => cells.length));
    define("COUNTIFS(criteria_range1, criteria1, ...)", "all", (...pairs) => conditional(pairs[0], pairs, (cells) => cells.length));
    define("SUMIFS(sum_range, criteria_range1, criteria1, ...)", "all", (values, ...pairs) => conditional(values, pairs, total));
    define("AVERAGEIFS(average_range, criteria_range1, criteria1, ...)", "all", (values, ...pairs) => conditional(values, pairs, mean));
    define("MAXIFS(max_range, criteria_range1, criteria1, ...)", "all", (values, ...pairs) => conditional(values, pairs, (cells) => FUNCTIONS.MAX.run([cells])));
    define("MINIFS(min_range, criteria_range1, criteria1, ...)", "all", (values, ...pairs) => conditional(values, pairs, (cells) => FUNCTIONS.MIN.run([cells])));

    // Text

    const count = (value, normal = 1) => {
        const number = value === undefined ? normal : Math.trunc(num(value));
        if (number < 0) throw fail(VALUE);
        return number;
    };
    define("LEFT(text, [num_chars])", "each", (value, length) => text(value).slice(0, count(length)));
    define("RIGHT(text, [num_chars])", "each", (value, length) => (count(length) ? text(value).slice(-count(length)) : ""));
    define("MID(text, start_num, num_chars)", "each", (value, start, length) => {
        if (num(start) < 1) throw fail(VALUE);
        return text(value).slice(Math.trunc(num(start)) - 1, Math.trunc(num(start)) - 1 + count(length));
    });
    define("LEN(text)", "each", (value) => text(value).length);
    define("UPPER(text)", "each", (value) => text(value).toUpperCase());
    define("LOWER(text)", "each", (value) => text(value).toLowerCase());
    define("PROPER(text)", "each", (value) => text(value).toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase()));
    define("TRIM(text)", "each", (value) => text(value).replace(/ +/g, " ").replace(/^ | $/g, ""));
    define("EXACT(text1, text2)", "each", (a, b) => text(a) === text(b));
    define("VALUE(text)", "each", (value) => num(value));
    define("REPT(text, number_times)", "each", (value, times) => text(value).repeat(count(times)));
    define("CONCAT(text1, [text2], ...)", "all", (...v) => flat(v).map(text).join(""));
    define("CONCATENATE(text1, [text2], ...)", "each", (...v) => v.map(text).join(""));
    define("TEXTJOIN(delimiter, ignore_empty, text1, [text2], ...)", "all", (delimiter, skip, ...v) => {
        const skipEmpty = bool(one(skip) ?? null);
        return flat(v).map(text).filter((part) => !skipEmpty || part !== "").join(text(one(delimiter)));
    });
    const locate = (search) => (part, whole, start) => {
        const from = count(start) - 1;
        const place = from < 0 || from > text(whole).length ? -1 : search(text(part), text(whole), from);
        if (place < 0) throw fail(VALUE, `"${text(part)}" is not in "${text(whole)}".`);
        return place + 1;
    };
    define("FIND(find_text, within_text, [start_num])", "each", locate((part, whole, from) => whole.indexOf(part, from)));
    define("SEARCH(find_text, within_text, [start_num])", "each", locate((part, whole, from) => {
        const place = whole.slice(from).search(wildcard(part, false));
        return place < 0 ? -1 : place + from;
    }));
    define("SUBSTITUTE(text, old_text, new_text, [instance_num])", "each", (value, old, fresh, which) => {
        if (text(old) === "") return text(value);
        if (which === undefined) return text(value).replaceAll(text(old), () => text(fresh));
        if (num(which) < 1) throw fail(VALUE);
        let seen = 0;
        return text(value).replaceAll(text(old), (part) => (++seen === Math.trunc(num(which)) ? text(fresh) : part));
    });
    define("REPLACE(old_text, start_num, num_chars, new_text)", "each", (old, start, length, fresh) => {
        if (num(start) < 1) throw fail(VALUE);
        const from = Math.trunc(num(start)) - 1;
        return text(old).slice(0, from) + text(fresh) + text(old).slice(from + count(length));
    });

    // Lookups

    // One row or one column as a list, with the place of every cell for the explanations.
    function line(value) {
        const rows = table(value);
        if (rows.length > 1 && rows[0].length > 1) return null;
        const down = rows.length > 1 || rows[0].length === 1;
        return { down, cells: down ? rows.map((row) => row[0]) : rows[0] };
    }
    const equals = (cell, wanted) => typeof cell === typeof wanted && !isErr(cell) && (cell === null || wanted === null ? cell === wanted : compare(cell, wanted) === 0);

    // Fast search in a sorted list: halve the list again and again. It gives the last cell that is not larger.
    function halving(cells, wanted, direction = 1) {
        let [low, high, best] = [0, cells.length - 1, -1];
        while (low <= high) {
            const middle = Math.floor((low + high) / 2);
            // Skip cells of another type, such as a heading above numbers.
            let probe = middle;
            while (probe <= high && (cells[probe] === null || typeof cells[probe] !== typeof wanted)) probe += 1;
            if (probe <= high && compare(cells[probe], wanted) === 0) {
                while (probe + 1 < cells.length && equals(cells[probe + 1], wanted)) probe += 1;
                return probe;
            }
            if (probe > high) {
                high = middle - 1;
            } else if (compare(cells[probe], wanted) * direction <= 0) {
                best = probe;
                low = probe + 1;
            } else {
                high = middle - 1;
            }
        }
        return best;
    }

    // The search of XLOOKUP and XMATCH. The mode is 0 exact, -1 or next smaller, 1 or next larger, 2 wildcards, 3 pattern.
    function position(cells, wanted, mode = 0, direction = 1) {
        if (isErr(wanted)) throw wanted;
        if (![0, -1, 1, 2, 3].includes(mode) || ![1, -1, 2, -2].includes(direction)) throw fail(VALUE);
        const test = mode === 3 ? new RegExp(text(wanted)) : mode === 2 && typeof wanted === "string" ? wildcard(wanted) : null;
        const order = cells.map((_, i) => i);
        if (direction < 0) order.reverse();
        let best = -1;
        for (const i of order) {
            const cell = cells[i];
            if (test ? typeof cell === "string" && test.test(cell) : equals(cell, wanted)) return i;
            if (Math.abs(mode) !== 1 || cell === null || typeof cell !== typeof wanted) continue;
            const fits = compare(cell, wanted) * mode > 0;
            if (fits && (best < 0 || compare(cell, cells[best]) * mode < 0)) best = i;
        }
        return best;
    }
    // The search of VLOOKUP, HLOOKUP and MATCH. The type is 0 exact, 1 sorted upwards, -1 sorted downwards.
    function oldPosition(cells, wanted, type) {
        if (isErr(wanted)) throw wanted;
        wanted ??= 0;
        if (type === 0) return position(cells, wanted, hasWildcard(wanted) ? 2 : 0);
        return halving(cells, wanted, type);
    }
    const notFound = (wanted) => fail(NA, `${show(wanted)} is not in the list.`);

    // Part of a range stays a range, so that the page can show where a result comes from.
    function slice(value, r1, c1, r2, c2) {
        if (value instanceof Rng) return new Rng(value.sheet, value.r1 + r1, value.c1 + c1, value.r1 + r2, value.c1 + c2);
        return table(value).slice(r1, r2 + 1).map((row) => row.slice(c1, c2 + 1));
    }
    const size = (value) => (value instanceof Rng ? [value.rows, value.cols] : [table(value).length, table(value)[0].length]);

    define("XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])", "lazy", (ev, ...parts) => {
        const [wanted, where, from] = parts.slice(0, 3).map(ev);
        const option = (i, normal) => (parts[i] && parts[i].t !== "empty" ? num(one(ev(parts[i]))) : normal);
        const list = line(where);
        const [rows, cols] = size(from);
        if (!list) throw fail(VALUE, "The range to search must be one row or one column.");
        if ((list.down ? rows : cols) !== list.cells.length) throw fail(VALUE, "The range to search and the range to return must have the same length.");
        const find = (value) => {
            const at = position(list.cells, value, option(4, 0), option(5, 1));
            if (at >= 0) return list.down ? slice(from, at, 0, at, cols - 1) : slice(from, 0, at, rows - 1, at);
            if (parts[3] && parts[3].t !== "empty") return ev(parts[3]);
            throw notFound(value);
        };
        const value = plain(wanted);
        return Array.isArray(value) ? lift((single) => one(find(single)), [value]) : find(value);
    });
    const oldLookup = (across) => (wanted, area, index, sorted) => {
        const [rows, cols] = size(area);
        const cells = across ? table(area)[0] : table(area).map((row) => row[0]);
        const type = sorted === undefined ? 1 : bool(one(sorted)) ? 1 : 0;
        const find = (value, number) => {
            const place = Math.trunc(num(number));
            if (place < 1) throw fail(VALUE, "The number of the column must be 1 or more.");
            if (place > (across ? rows : cols)) throw fail("#REF!", `The table has only ${across ? rows : cols} ${across ? "rows" : "columns"}.`);
            const at = oldPosition(cells, value, type);
            if (at < 0) throw notFound(value);
            return across ? slice(area, place - 1, at, place - 1, at) : slice(area, at, place - 1, at, place - 1);
        };
        if ([wanted, index].some((value) => Array.isArray(plain(value)))) return lift((v, i) => one(find(v, i)), [wanted, index]);
        return find(one(wanted), one(index));
    };
    define("VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])", "all", oldLookup(false));
    define("HLOOKUP(lookup_value, table_array, row_index_num, [range_lookup])", "all", oldLookup(true));
    define("LOOKUP(lookup_value, lookup_vector, [result_vector])", "all", (wanted, where, from) => {
        const list = line(where);
        const answers = line(from ?? where);
        if (!list || !answers) throw fail(VALUE, "Use one row or one column.");
        return lift((value) => {
            const at = oldPosition(list.cells, value, 1);
            if (at < 0) throw notFound(value);
            return answers.cells[at];
        }, [wanted]);
    });
    define("MATCH(lookup_value, lookup_array, [match_type])", "all", (wanted, where, type) => {
        const list = line(where);
        if (!list) throw fail(NA, "The range to search must be one row or one column.");
        return lift((value) => {
            const at = oldPosition(list.cells, value, Math.sign(type === undefined ? 1 : num(one(type))));
            if (at < 0) throw notFound(value);
            return at + 1;
        }, [wanted]);
    });
    define("XMATCH(lookup_value, lookup_array, [match_mode], [search_mode])", "all", (wanted, where, mode, direction) => {
        const list = line(where);
        if (!list) throw fail(VALUE);
        return lift((value) => {
            const at = position(list.cells, value, num(one(mode ?? 0)), num(one(direction ?? 1)));
            if (at < 0) throw notFound(value);
            return at + 1;
        }, [wanted]);
    });
    define("INDEX(array, row_num, [column_num])", "all", (area, row, column) => {
        const [rows, cols] = size(area);
        let [r, c] = [Math.trunc(num(one(row))), column === undefined ? undefined : Math.trunc(num(one(column)))];
        if (c === undefined) [r, c] = rows === 1 && cols > 1 ? [1, r] : [r, cols === 1 ? 1 : 0];
        if (r < 0 || c < 0) throw fail(VALUE);
        if (r > rows || c > cols) throw fail("#REF!", `The range has ${rows} rows and ${cols} columns.`);
        return slice(area, r ? r - 1 : 0, c ? c - 1 : 0, r ? r - 1 : rows - 1, c ? c - 1 : cols - 1);
    });
    define("CHOOSE(index_num, value1, [value2], ...)", "lazy", (ev, index, ...choices) => {
        const place = Math.trunc(num(one(ev(index))));
        if (place < 1 || place > choices.length) throw fail(VALUE);
        return ev(choices[place - 1]);
    });
    const needRange = (value) => {
        if (!(value instanceof Rng)) throw fail(VALUE);
        return value;
    };
    define("ROW([reference])", "all", (ref) => (ref ? needRange(ref).r1 : book.here.r));
    define("COLUMN([reference])", "all", (ref) => (ref ? needRange(ref).c1 : book.here.c));
    define("ROWS(array)", "all", (value) => size(value)[0]);
    define("COLUMNS(array)", "all", (value) => size(value)[1]);

    // Lists that fill several cells

    define("FILTER(array, include, [if_empty])", "all", (array, include, empty) => {
        const rows = table(array);
        const tests = table(include);
        const down = tests[0].length === 1 && tests.length === rows.length;
        if (!down && !(tests.length === 1 && tests[0].length === rows[0].length)) throw fail(VALUE, "The test needs one answer for every row.");
        const keep = (value) => bool(value);
        const result = down ? rows.filter((_, r) => keep(tests[r][0])) : rows.map((row) => row.filter((_, c) => keep(tests[0][c])));
        if (result.length && result[0].length) return result;
        if (empty === undefined) throw fail("#CALC!", "No row fits the condition.");
        return one(empty);
    });
    define("SORT(array, [sort_index], [sort_order])", "all", (array, index, order) => {
        const at = num(one(index ?? 1)) - 1;
        const direction = num(one(order ?? 1));
        const rows = table(array);
        if (at < 0 || at >= rows[0].length || Math.abs(direction) !== 1) throw fail(VALUE);
        return [...rows].sort((a, b) => {
            if (a[at] === null || b[at] === null) return (a[at] === null) - (b[at] === null);
            return compare(a[at], b[at]) * direction;
        });
    });
    define("UNIQUE(array)", "all", (array) => {
        const seen = [];
        return table(array).filter((row) => {
            if (seen.some((other) => row.every((cell, i) => equals(cell, other[i])))) return false;
            seen.push(row);
            return true;
        });
    });

    // ---------- Calculating ----------

    const OPERATORS = {
        "+": (a, b) => num(a) + num(b),
        "-": (a, b) => {
            const [x, y] = [num(a), num(b)];
            const result = x - y;
            return Math.abs(result) < Math.abs(x) * 1e-15 ? 0 : result;
        },
        "*": (a, b) => num(a) * num(b),
        "/": (a, b) => {
            if (num(b) === 0) {
                num(a);
                throw fail("#DIV/0!");
            }
            return num(a) / num(b);
        },
        "^": power,
        "&": (a, b) => text(a) + text(b),
        "=": (a, b) => compare(a, b) === 0,
        "<>": (a, b) => compare(a, b) !== 0,
        "<": (a, b) => compare(a, b) < 0,
        ">": (a, b) => compare(a, b) > 0,
        "<=": (a, b) => compare(a, b) <= 0,
        ">=": (a, b) => compare(a, b) >= 0,
    };
    const strict = (run) => (...values) => {
        const error = values.find((value) => value !== undefined && isErr(value));
        if (error) throw error;
        return run(...values);
    };

    function evaluate(node) {
        switch (node.t) {
            case "lit": return node.v;
            case "empty": return null;
            case "paren": return evaluate(node.arg);
            case "own": {
                const value = evaluate(node.arg);
                if (Array.isArray(value)) return value[0]?.[0] ?? null;
                if (!(value instanceof Rng) || value.single) return value;
                const { r, c } = book.here;
                const [row, col] = [value.rows === 1 ? value.r1 : r, value.cols === 1 ? value.c1 : c];
                if (row < value.r1 || row > value.r2 || col < value.c1 || col > value.c2) return fail(VALUE, "With @, a formula takes the value from its own row. This list has no value there.");
                return new Rng(value.sheet, row, col);
            }
            case "neg": return lift(strict((value) => -num(value) || 0), [evaluate(node.arg)]);
            case "pct": return lift(strict((value) => num(value) / 100), [evaluate(node.arg)]);
            case "bin": return lift(strict(OPERATORS[node.op]), [evaluate(node.left), evaluate(node.right)]);
            case "ref": {
                if (node.sheet?.includes(":")) { // Jan:Mar!B2 is the same place on several sheets
                    const names = [...book.sheets.keys()];
                    const [from, to] = node.sheet.split(":").map((name) => names.indexOf(book.findSheet(name)));
                    if (from < 0 || to < 0) return fail("#REF!", "One of the two sheets does not exist.");
                    const last = node.b ?? node.a;
                    return names.slice(Math.min(from, to), Math.max(from, to) + 1).flatMap((name) => table(new Rng(name, node.a.r, node.a.c, last.r, last.c)));
                }
                const sheet = node.sheet ? book.findSheet(node.sheet) : book.here.sheet;
                if (!sheet) return fail("#REF!", `There is no sheet called ${node.sheet}.`);
                if (node.spill) return book.spillRange(sheet, node.a.r, node.a.c) ?? fail("#REF!");
                const end = node.b ?? node.a;
                return new Rng(sheet, node.a.r, node.a.c, end.r, end.c);
            }
            case "cols": {
                const sheet = node.sheet ? book.findSheet(node.sheet) : book.here.sheet;
                if (!sheet) return fail("#REF!", `There is no sheet called ${node.sheet}.`);
                return new Rng(sheet, 1, colNumber(node.from.replace("$", "")), book.sheets.get(sheet).rows, colNumber(node.to.replace("$", "")));
            }
            case "name": {
                const own = findLocal(node.name);
                if (own) return own.value;
                const target = book.names[node.name.toUpperCase()];
                if (!target && FUNCTIONS[node.name.toUpperCase()]?.kind === "all") return new Fn(null, null, null, node.name.toUpperCase());
                return target ? evaluate(parse(target)) : fail("#NAME?", `Excel does not know the name ${node.name}. Text needs quotation marks: "${node.name}".`);
            }
            case "func": return guard(() => callFunction(node));
            case "call": return guard(() => {
                const target = evaluate(node.target);
                if (!(target instanceof Fn)) return isErr(target) ? target : fail(VALUE);
                return target.run(...node.args.map(evaluate));
            });
        }
        throw new Error(`Unknown part: ${node.t}`);
    }

    // A function made with LAMBDA. It remembers the names around it.
    class Fn {
        constructor(params, body, scope, builtIn) {
            Object.assign(this, { params, body, scope, builtIn });
        }
        run(...values) {
            if (this.builtIn) return guard(() => FUNCTIONS[this.builtIn].run(...values));
            if (values.length > this.params.length) throw fail(VALUE, "There are more values than names in LAMBDA.");
            let scope = this.scope;
            this.params.forEach(({ name, optional }, i) => {
                if (values[i] === undefined && !optional) throw fail(VALUE, `LAMBDA needs a value for ${name}.`);
                scope = { name: name.toUpperCase(), value: values[i] ?? null, missing: values[i] === undefined, next: scope };
            });
            return withScope(scope, () => evaluate(this.body));
        }
    }
    function withScope(scope, task) {
        const before = book.scope;
        if ((book.depth = (book.depth ?? 0) + 1) > 400) throw fail("#NUM!", "The function calls itself too often.");
        book.scope = scope;
        try {
            return task();
        } finally {
            book.scope = before;
            book.depth -= 1;
        }
    }
    function findLocal(name) {
        const wanted = name.toUpperCase();
        for (let item = book.scope; item; item = item.next) if (item.name === wanted) return item;
        return null;
    }

    function callFunction({ name, args }) {
        const own = findLocal(name)?.value ?? (book.names[name] ? evaluate(parse(book.names[name])) : null);
        if (own instanceof Fn) return own.run(...args.map((arg) => (arg.t === "empty" ? undefined : evaluate(arg))));
        const func = Object.hasOwn(FUNCTIONS, name) ? FUNCTIONS[name] : null;
        if (!func) return fail("#NAME?", `This practice sheet does not know ${name}. Check the spelling. If it is right, try it in Excel.`);
        if (args.length < func.min) throw fail(VALUE, `${name} needs more: ${func.signature}`);
        if (args.length > func.max) throw fail(VALUE, `${name} has too many parts: ${func.signature}`);
        if (func.kind === "lazy") return func.run(evaluate, ...args);
        const values = args.map(evaluate);
        if (func.kind === "raw") return lift(func.run, values);
        if (func.kind === "each") return lift(strict(func.run), values);
        const error = values.find((value) => isErr(value));
        if (error && !["COUNT", "COUNTA"].includes(name)) return error;
        return func.run(...values);
    }

    // ---------- Workbook ----------

    function readInput(input) {
        if (input === "" || input === null || input === undefined) return null;
        if (input.startsWith("'")) return input.slice(1);
        if (/^(true|false)$/i.test(input)) return input.toLowerCase() === "true";
        return readNumber(input) ?? readDate(input)?.value ?? input;
    }

    class Workbook {
        constructor() {
            this.sheets = new Map();
            this.names = {};
            this.hidden = {}; // rows that a filter hides, for each sheet
        }
        addSheet(name, rows, cols) {
            this.sheets.set(name, { rows, cols, cells: new Map() });
        }
        findSheet(name) {
            return [...this.sheets.keys()].find((key) => key.toLowerCase() === name.toLowerCase());
        }
        setName(name, target) {
            this.names[name.toUpperCase()] = `=${target}`;
        }
        clone() {
            const copy = new Workbook();
            for (const [name, sheet] of this.sheets) copy.sheets.set(name, { ...sheet, cells: new Map(sheet.cells) });
            copy.names = { ...this.names };
            copy.hidden = Object.fromEntries(Object.entries(this.hidden).map(([name, rows]) => [name, new Set(rows)]));
            return copy;
        }
        input(sheet, r, c) {
            return this.sheets.get(sheet).cells.get(`${r},${c}`)?.input ?? "";
        }
        // Set a cell without calculating. Call recalculate() after the last change.
        set(sheet, r, c, input) {
            const { cells } = this.sheets.get(sheet);
            input = String(input);
            if (input === "") cells.delete(`${r},${c}`);
            else if (input.startsWith("=") && input.length > 1) cells.set(`${r},${c}`, { input, tree: parse(input) });
            else cells.set(`${r},${c}`, { input, value: readInput(input) });
        }
        // A classic array formula, as with Ctrl + Shift + Enter: its cells share one formula and cannot be changed one by one.
        setArray(sheet, range, formula) {
            const cells = cellsOf(range);
            const array = { range, r1: cells[0].r, c1: cells[0].c, r2: cells.at(-1).r, c2: cells.at(-1).c };
            const tree = parse(formula);
            const target = this.sheets.get(sheet);
            target.rows = Math.max(target.rows, array.r2);
            target.cols = Math.max(target.cols, array.c2);
            for (const { r, c } of cells) target.cells.set(`${r},${c}`, { input: formula, tree, array });
        }
        arrayAt(sheet, r, c) {
            return this.sheets.get(sheet).cells.get(`${r},${c}`)?.array ?? null;
        }
        // The formula that spills into this cell, with the range that it fills or wants to fill
        spillAt(sheet, r, c) {
            for (const [place, { sheet: own, r: r1, c: c1, rows }] of this.lastTables ?? []) {
                const [r2, c2] = [r1 + rows.length - 1, c1 + rows[0].length - 1];
                if (own !== sheet || (r2 === r1 && c2 === c1)) continue;
                const blocked = this.blocked.has(place);
                if (blocked ? r === r1 && c === c1 : r >= r1 && r <= r2 && c >= c1 && c <= c2) return { r1, c1, r2, c2, blocked };
            }
            return null;
        }
        get(sheet, r, c) {
            const key = `${r},${c}`;
            const cell = this.sheets.get(sheet).cells.get(key);
            const place = `${sheet}!${key}`;
            if (!cell) return this.spills?.get(place) ?? null;
            if (!cell.tree) return cell.value;
            if (this.results.has(place)) return this.results.get(place);
            if (this.busy.has(place)) {
                this.circular.add(place);
                return 0;
            }
            const { array } = cell;
            if (array) {
                const name = `${sheet}!${array.range}`;
                if (!this.arrays.has(name)) {
                    if (this.busy.has(name)) {
                        this.circular.add(place);
                        return 0;
                    }
                    this.busy.add(name);
                    const old = [book, this.here, this.scope];
                    book = this;
                    this.here = { sheet, r: array.r1, c: array.c1 };
                    this.scope = null;
                    let all = plain(evaluate(cell.tree));
                    [book, this.here, this.scope] = old;
                    if (all instanceof Fn) all = fail("#CALC!", "A LAMBDA needs values in brackets after it.");
                    this.arrays.set(name, Array.isArray(all) ? all : [[all]]);
                    this.busy.delete(name);
                }
                // One row or column repeats. Otherwise, cells without a value show #N/A.
                const rows = this.arrays.get(name);
                const row = rows[rows.length === 1 ? 0 : r - array.r1];
                const value = row?.[row.length === 1 ? 0 : c - array.c1];
                const shown = value === undefined ? fail(NA, "The formula was entered into more cells than it has results.") : value ?? 0;
                this.results.set(place, shown);
                return shown;
            }
            this.busy.add(place);
            const [oldBook, oldHere, oldScope] = [book, this.here, this.scope];
            book = this;
            this.here = { sheet, r, c };
            this.scope = null;
            let value = plain(evaluate(cell.tree));
            this.scope = oldScope;
            if (value instanceof Fn) value = fail("#CALC!", "A LAMBDA needs values in brackets after it.");
            if (Array.isArray(value)) {
                this.tables.set(place, { sheet, r, c, rows: value });
                value = this.blocked.has(place) ? fail("#SPILL!", "The result needs more cells, but one of them is not empty.") : value[0]?.[0] ?? null;
            }
            [book, this.here] = [oldBook, oldHere];
            this.busy.delete(place);
            value ??= 0; // a formula never gives an empty cell
            this.results.set(place, value);
            return value;
        }
        spillRange(sheet, r, c) {
            const array = this.arrayAt(sheet, r, c);
            if (array?.r1 === r && array.c1 === c) return new Rng(sheet, r, c, array.r2, array.c2);
            const found = this.lastTables?.get(`${sheet}!${r},${c}`);
            if (this.blocked.has(`${sheet}!${r},${c}`)) return fail("#SPILL!");
            return found ? new Rng(sheet, r, c, r + found.rows.length - 1, c + found.rows[0].length - 1) : null;
        }
        recalculate() {
            // A result that fills several cells can change other formulas, so repeat until nothing changes.
            this.spills = new Map();
            this.blocked = new Set();
            this.lastTables = new Map();
            let before = "";
            for (let pass = 0; pass < 12; pass++) {
                this.results = new Map();
                this.tables = new Map();
                this.arrays = new Map();
                this.busy = new Set();
                this.circular = new Set();
                for (const [name, sheet] of this.sheets) {
                    for (const key of [...sheet.cells.keys()]) this.get(name, ...key.split(",").map(Number));
                }
                const spills = new Map();
                const blocked = new Set();
                for (const [place, { sheet, r, c, rows }] of this.tables) {
                    const target = this.sheets.get(sheet);
                    const cells = rows.flatMap((row, dr) => row.map((value, dc) => ({ r: r + dr, c: c + dc, value: value ?? 0 }))).slice(1);
                    if (cells.some((cell) => target.cells.has(`${cell.r},${cell.c}`) || spills.has(`${sheet}!${cell.r},${cell.c}`))) {
                        blocked.add(place);
                        continue;
                    }
                    for (const cell of cells) spills.set(`${sheet}!${cell.r},${cell.c}`, cell.value);
                    target.rows = Math.max(target.rows, r + rows.length - 1);
                    target.cols = Math.max(target.cols, c + rows[0].length - 1);
                }
                const now = JSON.stringify([[...spills], [...blocked]]);
                this.spills = spills;
                this.blocked = blocked;
                this.lastTables = this.tables;
                if (now === before) break;
                before = now;
            }
        }
        // Calculate a part of a formula as if it stood in this cell.
        run(place, task) {
            const [oldBook, oldHere] = [book, this.here];
            book = this;
            this.here = place;
            try {
                return task();
            } finally {
                [book, this.here] = [oldBook, oldHere];
            }
        }
    }

    // ---------- Showing values ----------

    function show(value) {
        if (value === null || value === undefined) return "An empty cell";
        if (isErr(value)) return value.err;
        return typeof value === "string" ? `"${value}"` : text(value);
    }

    function format(value, code = "") {
        if (value === null) return "";
        if (isErr(value)) return value.err;
        if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
        if (typeof value === "string") return value;
        if (!code || code === "General") return String(Number(value.toPrecision(10)));
        return formatCode(value, code).text;
    }

    // Number formats, such as #,##0.00 or d mmm yyyy. The result has a colour when the format names one.
    function formatCode(value, code) {
        const parts = code.split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/);
        const isText = typeof value === "string";
        if (isText) {
            const own = parts.length > 3 ? parts[3] : parts[0].includes("@") ? parts[0] : null;
            return { text: own === null ? value : own.replace(/\[[^\]]*\]/g, "").replace(/"([^"]*)"|\\(.)|_.|@/g, (part, quoted, single) => (part === "@" ? value : quoted ?? single ?? " ")), colour: colourOf(own) };
        }
        const test = (part) => /\[(<=|>=|<>|<|>|=)(-?[\d.]+)\]/.exec(part ?? "");
        let section;
        let signed = true;
        if (test(parts[0])) {
            section = parts.find((part) => {
                const rule = test(part);
                return !rule || OPERATORS[rule[1]](value, Number(rule[2]));
            }) ?? parts.at(-1);
        } else if (value < 0 && parts.length > 1) {
            section = parts[1];
            signed = false;
        } else section = value === 0 && parts.length > 2 ? parts[2] : parts[0];
        const colour = colourOf(section);
        const clean = section.replace(/\[(?!h+\]|m+\]|s+\])[^\]]*\]/gi, "");
        const bare = clean.replace(/"[^"]*"|\\./g, "");
        if (/^general$/i.test(clean)) return { text: format(value), colour };
        if (/[ymdhs]/i.test(bare.replace(/am\/pm/i, ""))) return { text: dateText(value, clean), colour };
        const minus = value < 0 && signed ? "-" : "";
        return { text: numberText(Math.abs(value), clean, minus), colour };
    }
    const colourOf = (section) => /\[(red|blue|green|black|white|yellow|magenta|cyan)\]/i.exec(section ?? "")?.[1].toLowerCase() ?? null;

    function numberText(size, code, minus) {
        const fraction = /^(#*)( ?)(\?+|#+)\/(\?+|#+|\d+)$/.exec(code.trim());
        if (fraction) {
            const whole = fraction[2] ? Math.floor(size) : 0;
            const rest = size - whole;
            const fixed = Number(fraction[4]) || 0;
            let best = { n: 0, d: 1, gap: rest };
            for (let d = fixed || 1; d <= (fixed || 10 ** fraction[4].length - 1); d++) {
                const n = Math.round(rest * d);
                if (Math.abs(rest - n / d) < best.gap - 1e-12) best = { n, d, gap: Math.abs(rest - n / d) };
            }
            if (best.n === best.d) return `${minus}${whole + 1}${" ".repeat(fraction[4].length * 2 + 2)}`;
            const room = fraction[4].length;
            return `${minus}${whole || (best.n ? "" : "0")}${fraction[2]}${best.n ? `${String(best.n).padStart(room)}/${String(best.d).padEnd(room)}` : " ".repeat(room * 2 + 1)}`;
        }
        const tokens = code.match(/"[^"]*"|\\.|_.|\*.|./gu) ?? [];
        const digit = (token) => /^[0#?]$/.test(token);
        const point = tokens.indexOf(".");
        const last = tokens.findLastIndex(digit);
        const percents = tokens.filter((token) => token === "%").length;
        let scale = 100 ** percents;
        for (let i = last + 1; tokens[i] === ","; i++) {
            scale /= 1000;
            tokens[i] = "";
        }
        const end = point < 0 ? tokens.length : point;
        const places = point < 0 ? 0 : tokens.slice(point).filter(digit).length;
        const first = tokens.findIndex(digit);
        const lastWhole = tokens.slice(0, end).findLastIndex(digit);
        const group = tokens.slice(first, lastWhole).includes(",");
        const shown = rounding(Math.round)(size * scale, places).toFixed(places);
        let [whole, decimals = ""] = shown.split(".");
        if (Number(shown) === 0) minus = "";
        const slots = tokens.slice(0, end).filter(digit).length;
        if (whole === "0" && !tokens.slice(0, end).includes("0")) whole = "";
        const literalOf = (token) => (token.startsWith('"') ? token.slice(1, -1) : token.startsWith("\\") ? token.slice(1) : token.startsWith("_") ? " " : token.startsWith("*") ? "" : token);
        let left = "";
        let used = 0;
        let seen = 0;
        const push = (char) => {
            if (group && used && used % 3 === 0 && char !== "") left = `,${left}`;
            left = char + left;
            used += 1;
        };
        for (let i = end - 1; i >= 0; i--) {
            const token = tokens[i];
            if (digit(token)) {
                seen += 1;
                const own = whole.at(-seen);
                if (own !== undefined) push(own);
                else if (token === "0") push("0");
                else if (token === "?") left = ` ${left}`;
                if (seen === slots) while (used < whole.length) push(whole.at(-used - 1));
            } else if (token === "," && i > first && i < lastWhole) continue;
            else if (token !== "@") left = literalOf(token) + left;
        }
        let right = "";
        if (point >= 0) {
            right = ".";
            let place = 0;
            for (const token of tokens.slice(point + 1)) {
                if (digit(token)) {
                    const zeros = /^0*$/.test(decimals.slice(place));
                    right += token === "0" || !zeros ? decimals[place] : token === "?" ? " " : "";
                    place += 1;
                } else right += literalOf(token);
            }
        }
        return minus + left + right;
    }

    const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    function dateText(value, code) {
        if (value < 0) return "########";
        const half = /am\/pm/i.test(code);
        const tokens = code.match(/"[^"]*"|\\.|\[h+\]|\[m+\]|\[s+\]|am\/pm|y+|m+|d+|h+|s+|./giu) ?? [];
        let seconds = Math.round(value * 86400);
        const day = Math.floor(seconds / 86400);
        const all = seconds;
        seconds -= day * 86400;
        const date = new Date(Date.UTC(1899, 11, 30) + day * 864e5);
        const [h, min, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
        const two = (number, length) => (length > 1 ? String(number).padStart(2, "0") : String(number));
        const near = (i, by, letter) => {
            for (let k = i + by; k >= 0 && k < tokens.length; k += by) if (/^\[?[ymdhs]/i.test(tokens[k])) return new RegExp(`^\\[?${letter}`, "i").test(tokens[k]);
            return false;
        };
        return tokens.map((token, i) => {
            const size = token.length;
            if (/^\[h/i.test(token)) return Math.floor(all / 3600);
            if (/^\[m/i.test(token)) return Math.floor(all / 60);
            if (/^\[s/i.test(token)) return all;
            if (/^am\/pm$/i.test(token)) return h < 12 ? "AM" : "PM";
            if (/^y+$/i.test(token)) return size > 2 ? date.getUTCFullYear() : two(date.getUTCFullYear() % 100, 2);
            if (/^d+$/i.test(token)) return size > 3 ? DAYS[date.getUTCDay()] : size === 3 ? DAYS[date.getUTCDay()].slice(0, 3) : two(date.getUTCDate(), size);
            if (/^h+$/i.test(token)) return two(half ? h % 12 || 12 : h, size);
            if (/^s+$/i.test(token)) return two(s, size);
            if (/^m+$/i.test(token)) {
                if (size < 3 && (near(i, -1, "h") || near(i, 1, "s"))) return two(min, size);
                const month = date.getUTCMonth();
                return size === 5 ? LONG_MONTHS[month][0] : size === 4 ? LONG_MONTHS[month] : size === 3 ? MONTHS[month] : two(month + 1, size);
            }
            return token.startsWith('"') ? token.slice(1, -1) : token.startsWith("\\") ? token.slice(1) : token;
        }).join("");
    }

    // The format that a formula takes over from the cells it uses, as in Excel: =SUM(E2:E6) shows rupees when E2 does.
    // null means General, whatever the other parts are. "" means that this part does not decide.
    const TAKES_OVER = new Set(["SUM", "MIN", "MAX", "AVERAGE", "MEDIAN", "INT", "MOD", "ROUND"]);
    function takenOver(workbook, sheet, node, look, depth) {
        const next = (part) => takenOver(workbook, sheet, part, look, depth + 1);
        if (depth > 40) return null;
        switch (node.t) {
            case "lit": case "empty": return "";
            case "paren": case "neg": case "own": return next(node.arg);
            case "ref": {
                if (node.spill) return null;
                const from = node.sheet ? workbook.findSheet(node.sheet) : sheet;
                if (!from) return null;
                const { r, c } = node.a;
                const own = look(from, r, c);
                return own ? (own === "General" ? "" : own) : autoFormat(workbook, from, r, c, look, depth + 1);
            }
            case "bin": {
                if (node.op !== "+" && node.op !== "-") return null;
                const [left, right] = [next(node.left), next(node.right)];
                if (left === null || right === null) return null;
                const dates = [left, right].every((code) => /[dy]/i.test(code.replace(/"[^"]*"|\[[^\]]*\]/g, "")));
                return dates && node.op === "-" ? null : left || right;
            }
            case "func": {
                if (OWN_FORMATS[node.name]) return OWN_FORMATS[node.name];
                if (node.name === "COUNT" || node.name === "COUNTA") return "";
                if (!TAKES_OVER.has(node.name)) return null;
                const codes = node.args.map(next);
                return codes.includes(null) ? null : codes.find(Boolean) ?? "";
            }
        }
        return null;
    }
    const OWN_FORMATS = { DATE: "d mmm yyyy", TODAY: "d mmm yyyy", NOW: "d mmm yyyy h:mm", TIME: "h:mm AM/PM", IRR: "0%", RATE: "0%" };

    // The format that Excel chooses by itself for a new entry. "look" gives the format that somebody chose for a cell.
    function autoFormat(workbook, sheet, r, c, look = () => "", depth = 0) {
        const cell = workbook.sheets.get(sheet).cells.get(`${r},${c}`);
        if (!cell) return "";
        if (!cell.tree) return typeof cell.value === "number" && readNumber(cell.input) === null ? readDate(cell.input)?.format ?? "" : cell.input.endsWith("%") && typeof cell.value === "number" ? "0%" : "";
        return cell.array ? "" : takenOver(workbook, sheet, cell.tree, look, depth) ?? "";
    }

    function literal(value) {
        if (Array.isArray(value)) {
            const rows = value.map((row) => row.map(literal).join(","));
            return `{${rows.length > 6 ? `${rows.slice(0, 5).join(";")};…` : rows.join(";")}}`;
        }
        if (value === null) return "0";
        if (typeof value === "string") return `"${value.replace(/"/g, '""')}"`;
        return typeof value === "number" ? String(Number(value.toPrecision(10))) : show(value);
    }

    const MARK = ["\u0001", "\u0002"];
    function print(node) {
        const inside = () => {
            switch (node.t) {
                case "lit": return literal(node.v);
                case "empty": return "";
                case "paren": return `(${print(node.arg)})`;
                case "own": return `@${print(node.arg)}`;
                case "neg": return `-${print(node.arg)}`;
                case "pct": return `${print(node.arg)}%`;
                case "bin": return `${print(node.left)}${node.op}${print(node.right)}`;
                case "ref": return refText(node);
                case "cols": return `${node.prefix}${node.from}:${node.to}`;
                case "name": return node.name;
                case "optional": return `[${node.name}]`;
                case "call": return `${print(node.target)}(${node.args.map(print).join(", ")})`;
                default: return `${node.name}(${node.args.map(print).join(", ")})`;
            }
        };
        return node.mark ? MARK[0] + inside() + MARK[1] : inside();
    }

    // ---------- Explaining a formula ----------

    // These functions work with the cells themselves, so their references stay as they are.
    const KEEPS_CELLS = new Set(["SUM", "AVERAGE", "MIN", "MAX", "COUNT", "COUNTA", "COUNTBLANK", "PRODUCT", "MEDIAN", "AND", "OR", "XOR", "ROW", "COLUMN", "ROWS", "COLUMNS", "ISBLANK"]);

    // Find the next part to calculate, from the inside out. The result says what replaces it.
    function nextPart(node) {
        const value = (part, note) => ({ part, note, result: () => ({ t: "lit", v: plain(evaluate(part)) }) });
        const become = (part, choice, note) => ({ part, note, result: () => choice });
        const ready = (part) => part.t === "lit" || (part.t === "paren" && part.arg.t === "lit");
        const inner = (part) => (part.t === "paren" ? part.arg.v : part.v);
        switch (node.t) {
            case "lit": case "empty": case "cols": return null;
            case "optional": return null;
            case "call": return value(node, "calculate");
            case "ref": return node.b || node.spill ? null : value(node, "read");
            case "name": return value(node, "name");
            case "paren": return nextPart(node.arg);
            case "own": return (node.arg.t === "ref" ? null : nextPart(node.arg)) ?? value(node, "own");
            case "neg": case "pct": return nextPart(node.arg) ?? (ready(node.arg) && node.t === "neg" && typeof inner(node.arg) === "number" ? null : value(node, "calculate"));
            case "bin": return nextPart(node.left) ?? nextPart(node.right) ?? value(node, "calculate");
        }
        const { name, args } = node;
        // Names that exist only inside a function cannot be read one by one.
        if (["LET", "LAMBDA", "MAP", "REDUCE", "SCAN", "BYROW", "BYCOL", "MAKEARRAY", "GROUPBY", "PIVOTBY"].includes(name)) return value(node, "function");
        if (!Object.hasOwn(FUNCTIONS, name) || args.length < FUNCTIONS[name].min) return value(node, "calculate");
        if (name === "IF" || name === "IFS") {
            for (let i = 0; i + 1 < args.length; i += 2) {
                const part = nextPart(args[i]);
                if (part) return part;
                const test = ready(args[i]) ? inner(args[i]) : undefined;
                if (typeof test !== "boolean" && typeof test !== "number") return value(node, "calculate");
                if (test) return become(node, args[i + 1], "yes");
                if (name === "IF") return become(node, args[2] ?? { t: "lit", v: false }, "no");
            }
            return value(node, "calculate");
        }
        if (name === "IFERROR" || name === "IFNA") {
            const part = nextPart(args[0]);
            if (part) return part;
            if (!ready(args[0]) || Array.isArray(inner(args[0]))) return value(node, "calculate");
            const error = inner(args[0]);
            const caught = isErr(error) && (name === "IFERROR" || error.err === NA);
            return become(node, caught ? args[1] : args[0], caught ? "caught" : "fine");
        }
        const parts = name === "XLOOKUP" ? args.slice(0, 3) : name === "CHOOSE" || name === "SWITCH" ? args.slice(0, 1) : args;
        for (const arg of parts) {
            if (KEEPS_CELLS.has(name) && arg.t === "ref") continue;
            const part = nextPart(arg);
            if (part) return part;
        }
        return value(node, "function");
    }

    const NOTES = {
        read: () => "Read the value of the cell.",
        own: () => "@ takes one value from the list: the one in the row of this formula.",
        name: (part) => `Read the value behind the name ${part.name}.`,
        calculate: () => "Calculate this part.",
        function: (part) => `Run ${part.name}.`,
        yes: () => "The test is TRUE, so take the first answer.",
        no: () => "The test is FALSE, so take the other answer.",
        caught: () => "There is an error, so take the second part.",
        fine: () => "There is no error, so keep the value.",
    };

    // Every step from the formula to its result, for example 20*3+5, then 60+5, then 65.
    function steps(workbook, sheet, r, c) {
        const cell = workbook.sheets.get(sheet).cells.get(`${r},${c}`);
        if (!cell?.tree) return [];
        return workbook.run({ sheet, r, c }, () => {
            const tree = { t: "paren", arg: structuredClone(cell.tree) };
            const list = [];
            while (list.length < 60) {
                const next = nextPart(tree);
                if (!next) break;
                next.part.mark = true;
                const [before, middle, after] = print(tree.arg).split(/[\u0001\u0002]/);
                list.push({ before, middle, after, note: NOTES[next.note](next.part) });
                const result = next.result();
                for (const key of Object.keys(next.part)) delete next.part[key];
                Object.assign(next.part, result);
                // Brackets around a finished value are not needed any more.
                const strip = (node) => {
                    for (const key of ["arg", "left", "right"]) if (node[key]) node[key] = strip(node[key]);
                    if (node.args) node.args = node.args.map(strip);
                    return node.t === "paren" && node.arg.t === "lit" ? node.arg : node;
                };
                tree.arg = strip(tree.arg);
            }
            const final = plain(evaluate(tree.arg));
            list.push({ before: "", middle: literal(final ?? 0), after: "", note: "This is the result." });
            return list;
        });
    }

    // Follow the search of the first lookup in a formula, cell by cell.
    function search(workbook, sheet, r, c) {
        const cell = workbook.sheets.get(sheet).cells.get(`${r},${c}`);
        if (!cell?.tree) return null;
        const SEARCHES = ["XLOOKUP", "VLOOKUP", "HLOOKUP", "MATCH", "XMATCH"];
        const walk = (node, parent) => {
            if (!node) return null;
            if (node.t === "func" && SEARCHES.includes(node.name) && node.args.length >= FUNCTIONS[node.name].min) return { node, parent };
            for (const child of node.args ?? [node.arg, node.left, node.right]) {
                const found = walk(child, node.t === "func" ? node : parent);
                if (found) return found;
            }
            return null;
        };
        const found = walk(cell.tree, null);
        if (!found) return null;

        return workbook.run({ sheet, r, c }, () => {
            const { node: { name, args }, parent } = found;
            const option = (i, normal) => (args[i] && args[i].t !== "empty" ? num(one(evaluate(args[i]))) : normal);
            const wanted = plain(evaluate(args[0]));
            const area = evaluate(args[1]);
            if (!(area instanceof Rng) || Array.isArray(wanted) || isErr(wanted)) return null;
            const where = name === "VLOOKUP" ? slice(area, 0, 0, area.rows - 1, 0) : name === "HLOOKUP" ? slice(area, 0, 0, 0, area.cols - 1) : area;
            const list = line(where);
            if (!list) return null;

            const modern = name.startsWith("X");
            let [mode, direction] = [0, 1];
            if (name === "XLOOKUP") [mode, direction] = [option(4, 0), option(5, 1)];
            else if (name === "XMATCH") [mode, direction] = [option(2, 0), option(3, 1)];
            else if (name === "MATCH") mode = Math.sign(option(2, 1));
            else mode = args[3] && args[3].t !== "empty" ? (bool(one(evaluate(args[3]))) ? 1 : 0) : args[3] ? 0 : 1;

            const at = guard(() => (modern ? position(list.cells, wanted, mode, direction) : oldPosition(list.cells, wanted, mode)));
            if (isErr(at)) return null;
            const place = (i) => ({ sheet: where.sheet, r: where.r1 + (list.down ? i : 0), c: where.c1 + (list.down ? 0 : i), value: list.cells[i] });
            let order = list.cells.map((_, i) => i);
            if (direction < 0) order.reverse();

            const sorted = !modern && mode !== 0;
            const inOrder = order.slice(1).every((i) => list.cells[i] !== null && typeof list.cells[i] === typeof list.cells[i - 1] && compare(list.cells[i - 1], list.cells[i]) * mode <= 0);
            const nearest = modern && Math.abs(mode) === 1;
            if (sorted) order = inOrder ? order.slice(0, at + 2) : [];
            else if (at >= 0 && !(nearest && !equals(list.cells[at], wanted))) order = order.slice(0, order.indexOf(at) + 1);

            const result = guard(() => evaluate(parent?.name === "INDEX" && name.endsWith("MATCH") ? parent : found.node));
            return {
                name, wanted, sorted, inOrder, nearest, mode,
                cells: order.map(place),
                found: at >= 0 ? { ...place(at), position: at + 1 } : null,
                answer: result instanceof Rng ? result : null,
                result: plain(result),
            };
        });
    }

    // Which function is the cursor in, and which of its parts? Used for the hint below the formula bar.
    function callAt(formula, caret) {
        const stack = [];
        const hide = (part) => "_".repeat(part.length);
        const before = formula.slice(0, caret).replace(/"[^"]*("|$)/g, hide).replace(/\{[^}]*(\}|$)/g, hide); // commas in a text or a list do not count
        for (const match of before.matchAll(/([A-Za-z_][A-Za-z0-9_.]*)?\(|\)|,/g)) {
            if (match[0] === ")") stack.pop();
            else if (match[0] === ",") {
                if (stack.length) stack.at(-1).part += 1;
            } else stack.push({ name: (match[1] ?? "").toUpperCase(), part: 0 });
        }
        const call = stack.findLast((item) => Object.hasOwn(FUNCTIONS, item.name));
        return call ? { ...FUNCTIONS[call.name], name: call.name, part: call.part } : null;
    }

    const ERRORS = {
        "#N/A": "The lookup found nothing.",
        "#VALUE!": "A part of the formula has the wrong kind of value.",
        "#REF!": "The formula points to a cell that does not exist.",
        "#DIV/0!": "A number is divided by zero or by an empty cell.",
        "#NAME?": "Excel does not know a name in this formula.",
        "#NUM!": "The number is not possible here.",
        "#SPILL!": "The result needs more empty cells.",
        "#CALC!": "The result is an empty list.",
    };

    const Engine = { Workbook, Rng, FUNCTIONS, ERRORS, isErr, parse, complete, tokenize, refNode, refText, mapRefs, shift, lock, lockForm, cycleRef, callAt, steps, search, format, show, toA1, fromA1, cellsOf, colName, table: (workbook, range) => workbook.run(workbook.here, () => table(range)) };
    Engine.parts = { define, fail, num, text, bool, one, plain, table, lift, numbers, flat, compare, equals, size, slice, evaluate, guard, tidy, line, criterion, sum, average, wildcard, readNumber, readDate, toSerial, formatCode, format, Rng, Fn, FUNCTIONS, colName, parse, count, here: () => book };
    // Calculate one formula as if it stood in a cell, without storing it.
    const calculate = (workbook, sheet, r, c, formula) => workbook.run({ sheet, r, c }, () => guard(() => plain(evaluate(parse(formula)))));
    Object.assign(Engine, { formatCode, autoFormat, readDate, calculate });
    globalThis.Engine = Engine;
    if (typeof module !== "undefined") {
        module.exports = Engine;
        require("./functions.js");
    }
})();
