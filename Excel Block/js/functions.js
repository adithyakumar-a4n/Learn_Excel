// More functions for the practice sheets: dates, text, statistics, finance, and lists that fill several cells.
(() => {
    "use strict";
    const { define, fail, num, text, bool, one, plain, table, lift, numbers, flat, compare, equals, size, slice, evaluate, guard, tidy, line, sum, average, readNumber, readDate, toSerial, formatCode, format, Rng, Fn, FUNCTIONS, colName, parse, count, here } = globalThis.Engine.parts;
    const VALUE = "#VALUE!";
    const NUM = "#NUM!";
    const whole = (value) => Math.trunc(num(value));

    // ---------- Dates and times ----------

    function parts(serial) {
        const day = Math.floor(num(serial));
        if (day < 0) throw fail(NUM, "A date cannot be negative.");
        const date = new Date(Date.UTC(1899, 11, 30) + day * 864e5);
        return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate(), week: date.getUTCDay() };
    }
    const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
    const addMonths = (serial, months) => {
        const { y, m, d } = parts(serial);
        const at = y * 12 + m - 1 + months;
        const [ny, nm] = [Math.floor(at / 12), (at % 12) + 1];
        return toSerial(ny, nm, Math.min(d, lastDay(ny, nm)));
    };
    const now = () => {
        const date = new Date();
        return toSerial(date.getFullYear(), date.getMonth() + 1, date.getDate()) + (date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()) / 86400;
    };
    define("DATE(year, month, day)", "each", (y, m, d) => {
        const year = whole(y);
        return toSerial(year < 1900 ? year + 1900 : year, whole(m), whole(d));
    });
    define("TODAY()", "all", () => Math.floor(now()));
    define("NOW()", "all", now);
    define("YEAR(serial_number)", "each", (value) => parts(value).y);
    define("MONTH(serial_number)", "each", (value) => parts(value).m);
    define("DAY(serial_number)", "each", (value) => parts(value).d);
    define("TIME(hour, minute, second)", "each", (h, m, s) => ((whole(h) * 3600 + whole(m) * 60 + whole(s)) % 86400) / 86400);
    const seconds = (value) => Math.round((num(value) - Math.floor(num(value))) * 86400) % 86400;
    define("HOUR(serial_number)", "each", (value) => Math.floor(seconds(value) / 3600));
    define("MINUTE(serial_number)", "each", (value) => Math.floor(seconds(value) / 60) % 60);
    define("SECOND(serial_number)", "each", (value) => seconds(value) % 60);
    define("DAYS(end_date, start_date)", "each", (end, start) => Math.floor(num(end)) - Math.floor(num(start)));
    define("DAYS360(start_date, end_date)", "each", (start, end) => {
        const [a, b] = [parts(start), parts(end)];
        const d1 = a.d === lastDay(a.y, a.m) ? 30 : a.d;
        const next = b.d === lastDay(b.y, b.m) && b.d === 31 && d1 < 30;
        const d2 = b.d === 31 && !next ? 30 : b.d;
        return (b.y - a.y) * 360 + (b.m - a.m) * 30 + (next ? 31 : d2) - d1;
    });
    define("DATEDIF(start_date, end_date, unit)", "each", (start, end, unit) => {
        const [a, b] = [parts(start), parts(end)];
        if (num(start) > num(end)) throw fail(NUM, "The start must come before the end.");
        const months = (b.y - a.y) * 12 + b.m - a.m - (b.d < a.d ? 1 : 0);
        switch (text(unit).toUpperCase()) {
            case "Y": return Math.floor(months / 12);
            case "M": return months;
            case "D": return Math.floor(num(end)) - Math.floor(num(start));
            case "YM": return months % 12;
            case "MD": return b.d >= a.d ? b.d - a.d : b.d + lastDay(b.y, b.m - 1) - a.d;
            case "YD": return Math.floor(num(end)) - toSerial(b.m < a.m || (b.m === a.m && b.d < a.d) ? b.y - 1 : b.y, a.m, a.d);
        }
        throw fail(NUM, "The unit must be \"Y\", \"M\", \"D\", \"YM\", \"MD\" or \"YD\".");
    });
    define("EDATE(start_date, months)", "each", (start, months) => addMonths(start, whole(months)));
    define("EOMONTH(start_date, months)", "each", (start, months) => {
        const { y, m } = parts(addMonths(start, whole(months)));
        return toSerial(y, m, lastDay(y, m));
    });
    define("WEEKDAY(serial_number, [return_type])", "each", (value, type) => {
        const { week } = parts(value); // 0 is Sunday
        const kind = whole(type ?? 1);
        if (kind === 1) return week + 1;
        if (kind === 2) return ((week + 6) % 7) + 1;
        if (kind === 3) return (week + 6) % 7;
        if (kind >= 11 && kind <= 17) return ((week + 7 - ((kind - 10) % 7)) % 7) + 1;
        throw fail(NUM);
    });
    define("WEEKNUM(serial_number, [return_type])", "each", (value, type) => {
        const { y } = parts(value);
        const first = toSerial(y, 1, 1);
        const kind = whole(type ?? 1);
        if (kind === 21) return isoWeek(value);
        const starts = kind === 2 || kind === 11 ? 1 : kind > 11 ? (kind - 10) % 7 : 0;
        return Math.floor((Math.floor(num(value)) - first + ((parts(first).week - starts + 7) % 7)) / 7) + 1;
    });
    const isoWeek = (value) => {
        const day = Math.floor(num(value));
        const thursday = day - ((parts(day).week + 6) % 7) + 3;
        return Math.floor((thursday - toSerial(parts(thursday).y, 1, 1)) / 7) + 1;
    };
    define("ISOWEEKNUM(date)", "each", isoWeek);

    // Which days are free? A number from Excel's list, or a text of seven 0 and 1 that begins with Monday.
    function freeDays(weekend) {
        if (typeof weekend === "string") {
            if (!/^[01]{7}$/.test(weekend) || weekend === "1111111") throw fail(VALUE);
            return (week) => weekend[(week + 6) % 7] === "1";
        }
        const kind = whole(weekend ?? 1);
        if (kind >= 1 && kind <= 7) return (week) => week === (kind + 5) % 7 || week === (kind + 6) % 7;
        if (kind >= 11 && kind <= 17) return (week) => week === kind - 11;
        throw fail(NUM);
    }
    function workday(start, days, weekend, holidays) {
        const free = freeDays(weekend);
        const off = new Set(holidays === undefined ? [] : numbers([holidays]).map(Math.floor));
        let [day, left] = [Math.floor(num(start)), whole(days)];
        const step = Math.sign(left);
        while (left !== 0) {
            day += step;
            if (!free(parts(day).week) && !off.has(day)) left -= step;
        }
        return day;
    }
    function networkdays(start, end, weekend, holidays) {
        const free = freeDays(weekend);
        const off = new Set(holidays === undefined ? [] : numbers([holidays]).map(Math.floor));
        const [a, b] = [Math.floor(num(start)), Math.floor(num(end))];
        let total = 0;
        for (let day = Math.min(a, b); day <= Math.max(a, b); day++) if (!free(parts(day).week) && !off.has(day)) total += 1;
        return a > b ? -total : total;
    }
    const spread = (run, a, b) => lift((x, y) => run(x, y), [a, b]);
    define("WORKDAY(start_date, days, [holidays])", "all", (a, b, holidays) => spread((x, y) => workday(x, y, 1, holidays), a, b));
    define("WORKDAY.INTL(start_date, days, [weekend], [holidays])", "all", (a, b, weekend, holidays) => spread((x, y) => workday(x, y, one(weekend ?? 1), holidays), a, b));
    define("NETWORKDAYS(start_date, end_date, [holidays])", "all", (a, b, holidays) => spread((x, y) => networkdays(x, y, 1, holidays), a, b));
    define("NETWORKDAYS.INTL(start_date, end_date, [weekend], [holidays])", "all", (a, b, weekend, holidays) => spread((x, y) => networkdays(x, y, one(weekend ?? 1), holidays), a, b));

    // ---------- Text ----------

    define("TEXT(value, format_text)", "each", (value, code) => {
        const number = typeof value === "string" ? readNumber(value) ?? readDate(value)?.value ?? value : value;
        if (typeof number === "boolean") return number ? "TRUE" : "FALSE";
        return text(code) === "" ? "" : formatCode(number ?? 0, text(code)).text;
    });
    define("CLEAN(text)", "each", (value) => text(value).replace(/[\u0000-\u001f]/g, ""));
    define("CHAR(number)", "each", (value) => String.fromCharCode(whole(value)));
    define("CODE(text)", "each", (value) => text(value).charCodeAt(0));
    define("NUMBERVALUE(text, [decimal_separator], [group_separator])", "each", (value, point, group) => {
        const [d, g] = [point === undefined ? "." : text(point)[0], group === undefined ? "," : text(group)[0]];
        const clean = text(value).replaceAll(g, "").replace(/\s/g, "").replace(d, ".");
        if (clean === "") return 0;
        const number = readNumber(clean);
        if (number === null) throw fail(VALUE);
        return number;
    });
    const cut = (after) => (value, delimiter, instance, mode, end, missing) => {
        const [source, mark] = [text(value), text(delimiter)];
        const [look, find] = whole(mode ?? 0) ? [source.toLowerCase(), mark.toLowerCase()] : [source, mark];
        const wanted = whole(instance ?? 1);
        if (wanted === 0) throw fail(VALUE);
        const places = [];
        for (let at = look.indexOf(find); at >= 0 && find; at = look.indexOf(find, at + find.length)) places.push(at);
        if (find === "") return after === wanted > 0 ? source : "";
        if (whole(end ?? 0)) wanted > 0 ? places.push(source.length) : places.unshift(-mark.length);
        const at = places.at(wanted > 0 ? wanted - 1 : wanted);
        if (at === undefined || Math.abs(wanted) > places.length) {
            if (missing !== undefined) return missing;
            throw fail("#N/A", `"${mark}" is not in "${source}".`);
        }
        return after ? source.slice(at + mark.length) : source.slice(0, Math.max(at, 0));
    };
    define("TEXTBEFORE(text, delimiter, [instance_num], [match_mode], [match_end], [if_not_found])", "each", cut(false));
    define("TEXTAFTER(text, delimiter, [instance_num], [match_mode], [match_end], [if_not_found])", "each", cut(true));
    define("TEXTSPLIT(text, col_delimiter, [row_delimiter], [ignore_empty], [match_mode], [pad_with])", "all", (value, cols, rows, skip, mode, pad) => {
        const marks = (item) => (item === undefined ? [] : flat([item]).filter((mark) => mark !== null && mark !== "").map(text));
        const split = (source, by) => {
            if (!by.length) return [source];
            const pattern = by.sort((a, b) => b.length - a.length).map((mark) => mark.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
            const found = source.split(new RegExp(pattern, one(mode ?? 0) ? "i" : ""));
            return skip !== undefined && bool(one(skip)) ? found.filter((part) => part !== "") : found;
        };
        const result = split(text(one(value)), marks(rows)).map((row) => split(row, marks(cols)));
        const width = Math.max(...result.map((row) => row.length));
        return result.map((row) => Array.from({ length: width }, (_, i) => row[i] ?? (pad === undefined ? fail("#N/A") : one(pad))));
    });

    // Patterns (regular expressions). JavaScript and Excel read the common signs in the same way.
    const pattern = (source, ignoreCase, all = false) => {
        try {
            return new RegExp(text(source), `${all ? "g" : ""}${whole(ignoreCase ?? 0) ? "i" : ""}`);
        } catch {
            throw fail(VALUE, "Excel cannot read this pattern. Is a bracket still open?");
        }
    };
    define("REGEXTEST(text, pattern, [case_sensitivity])", "each", (value, sign, ignoreCase) => pattern(sign, ignoreCase).test(text(value)));
    define("REGEXEXTRACT(text, pattern, [return_mode], [case_sensitivity])", "all", (value, sign, mode, ignoreCase) => {
        const kind = whole(one(mode ?? 0));
        const look = ignoreCase === undefined ? 0 : one(ignoreCase);
        const missing = (source) => fail("#N/A", `Nothing in "${source}" fits the pattern.`);
        if (kind === 0) {
            return lift((single, own) => {
                const found = pattern(own, look).exec(text(single));
                if (!found) throw missing(text(single));
                return found[0];
            }, [value, sign]);
        }
        if (kind !== 1 && kind !== 2) throw fail(VALUE);
        const source = text(one(value));
        const found = kind === 1 ? source.match(pattern(one(sign), look, true)) : pattern(one(sign), look).exec(source)?.slice(1).map((part) => part ?? "");
        if (!found) throw missing(source);
        if (!found.length) throw fail(VALUE, "The pattern has no group in round brackets.");
        return [[...found]];
    });
    define("REGEXREPLACE(text, pattern, replacement, [occurrence], [case_sensitivity])", "each", (value, sign, fresh, which, ignoreCase) => {
        const source = text(value);
        const search = pattern(sign, ignoreCase, true);
        const wanted = whole(which ?? 0);
        if (!wanted) return source.replace(search, text(fresh));
        const all = [...source.matchAll(search)];
        const hit = all[wanted > 0 ? wanted - 1 : all.length + wanted];
        if (!hit) return source;
        return source.slice(0, hit.index) + hit[0].replace(pattern(sign, ignoreCase), text(fresh)) + source.slice(hit.index + hit[0].length);
    });

    // ---------- Statistics ----------

    define("NORM.S.DIST(z, cumulative)", "each", (z, cumulative) => {
        const x = num(z);
        const height = Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
        if (!bool(cumulative)) return height;
        if (Math.abs(x) < 3) { // a series near the middle
            let [part, total] = [x, x];
            for (let n = 3; Math.abs(part) > 1e-18; n += 2) total += part *= (x * x) / n;
            return 0.5 + height * total;
        }
        let tail = 0; // a continued fraction far outside
        for (let n = 200; n > 0; n--) tail = n / (Math.abs(x) + tail);
        tail = height / (Math.abs(x) + tail);
        return x < 0 ? tail : 1 - tail;
    });

    const need = (list, least, error = "#DIV/0!") => {
        if (list.length < least) throw fail(error, "There are not enough numbers.");
        return list;
    };
    const squares = (list) => {
        const middle = average(list);
        return sum(list.map((value) => (value - middle) ** 2));
    };
    for (const [end, less] of [["S", 1], ["P", 0]]) {
        define(`VAR.${end}(number1, [number2], ...)`, "all", (...v) => {
            const list = need(numbers(v), 1 + less);
            return squares(list) / (list.length - less);
        });
        define(`STDEV.${end}(number1, [number2], ...)`, "all", (...v) => {
            const list = need(numbers(v), 1 + less);
            return Math.sqrt(squares(list) / (list.length - less));
        });
    }
    const modes = (v) => {
        const counts = new Map();
        for (const value of numbers(v)) counts.set(value, (counts.get(value) ?? 0) + 1);
        const most = Math.max(...counts.values());
        if (!(most > 1)) throw fail("#N/A", "No number appears twice.");
        return [...counts].filter(([, times]) => times === most).map(([value]) => value);
    };
    define("MODE.SNGL(number1, [number2], ...)", "all", (...v) => modes(v)[0]);
    define("MODE.MULT(number1, [number2], ...)", "all", (...v) => modes(v).map((value) => [value]));
    function percentile(list, k, exclusive) {
        list = need([...list], 1, NUM).sort((a, b) => a - b);
        const at = exclusive ? k * (list.length + 1) - 1 : k * (list.length - 1);
        if (k < 0 || k > 1 || at < -1e-12 || at > list.length - 1 + 1e-12) throw fail(NUM);
        const low = Math.floor(tidy(at) || 0);
        return list[low] + (at - low) * ((list[low + 1] ?? list[low]) - list[low]);
    }
    for (const [end, exclusive] of [["INC", false], ["EXC", true]]) {
        define(`PERCENTILE.${end}(array, k)`, "all", (array, k) => lift((share) => percentile(numbers([array]), num(share), exclusive), [k]));
        define(`QUARTILE.${end}(array, quart)`, "all", (array, quart) => lift((part) => percentile(numbers([array]), whole(part) / 4, exclusive), [quart]));
    }
    for (const kind of ["EQ", "AVG"]) {
        define(`RANK.${kind}(number, ref, [order])`, "all", (value, ref, order) => lift((single) => {
            const list = numbers([ref]);
            const up = order !== undefined && num(one(order)) !== 0;
            const same = list.filter((other) => other === num(single)).length;
            if (!same) throw fail("#N/A", "The number is not in the list.");
            const before = list.filter((other) => (up ? other < num(single) : other > num(single))).length;
            return before + 1 + (kind === "AVG" ? (same - 1) / 2 : 0);
        }, [value]));
    }
    define("FREQUENCY(data_array, bins_array)", "all", (data, bins) => {
        const [list, ends] = [numbers([data]), numbers([bins])];
        const sorted = [...ends].sort((a, b) => a - b);
        const totals = sorted.map((end, i) => list.filter((value) => value <= end && (i === 0 || value > sorted[i - 1])).length);
        return [...totals, list.filter((value) => value > sorted.at(-1)).length].map((value) => [value]);
    });
    function pairs(a, b) {
        const [x, y] = [flat([a]), flat([b])];
        if (x.length !== y.length) throw fail("#N/A", "Both ranges need the same number of cells.");
        const both = x.map((value, i) => [value, y[i]]).filter((pair) => pair.every((value) => typeof value === "number"));
        return { x: both.map(([value]) => value), y: both.map(([, value]) => value) };
    }
    const together = ({ x, y }) => {
        const [mx, my] = [average(x), average(y)];
        return sum(x.map((value, i) => (value - mx) * (y[i] - my)));
    };
    define("CORREL(array1, array2)", "all", (a, b) => {
        const both = pairs(a, b);
        const spreads = Math.sqrt(squares(both.x) * squares(both.y));
        if (!spreads) throw fail("#DIV/0!");
        return together(both) / spreads;
    });
    define("COVARIANCE.S(array1, array2)", "all", (a, b) => together(pairs(a, b)) / (need(pairs(a, b).x, 2).length - 1));
    define("COVARIANCE.P(array1, array2)", "all", (a, b) => together(pairs(a, b)) / need(pairs(a, b).x, 1).length);
    define("SKEW(number1, [number2], ...)", "all", (...v) => {
        const list = need(numbers(v), 3);
        const [n, middle, s] = [list.length, average(list), Math.sqrt(squares(list) / (list.length - 1))];
        if (!s) throw fail("#DIV/0!");
        return (n / ((n - 1) * (n - 2))) * sum(list.map((value) => ((value - middle) / s) ** 3));
    });
    define("KURT(number1, [number2], ...)", "all", (...v) => {
        const list = need(numbers(v), 4);
        const [n, middle, s] = [list.length, average(list), Math.sqrt(squares(list) / (list.length - 1))];
        if (!s) throw fail("#DIV/0!");
        return ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * sum(list.map((value) => ((value - middle) / s) ** 4)) - (3 * (n - 1) ** 2) / ((n - 2) * (n - 3));
    });
    const slope = (both) => together(both) / squares(both.x);
    define("SLOPE(known_y's, known_x's)".replace(/'/g, ""), "all", (y, x) => slope(pairs(x, y)));
    define("INTERCEPT(known_ys, known_xs)", "all", (y, x) => {
        const both = pairs(x, y);
        return average(both.y) - slope(both) * average(both.x);
    });
    const predict = (both, x) => average(both.y) + slope(both) * (num(x) - average(both.x));
    define("FORECAST.LINEAR(x, known_ys, known_xs)", "all", (x, ys, xs) => lift((value) => predict(pairs(xs, ys), value), [x]));
    define("TREND(known_ys, [known_xs], [new_xs])", "all", (ys, xs, fresh) => {
        const [rows, cols] = size(ys);
        const counted = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => r * cols + c + 1));
        const known = xs ?? counted;
        return lift((value) => predict(pairs(known, ys), value), [fresh ?? known]);
    });
    // The chance that two groups differ only by accident. It needs the area under the t curve.
    function gammaLn(x) {
        const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
        const start = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
        return -start + Math.log((2.5066282746310005 * c.reduce((total, value, i) => total + value / (x + i + 1), 1.000000000190015)) / x);
    }
    function beta(x, a, b) {
        if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
        if (x > (a + 1) / (a + b + 2)) return 1 - beta(1 - x, b, a);
        const front = Math.exp(gammaLn(a + b) - gammaLn(a) - gammaLn(b) + a * Math.log(x) + b * Math.log(1 - x)) / a;
        let [f, c, d] = [1, 1, 0];
        for (let i = 0; i <= 300; i++) {
            const m = Math.floor(i / 2);
            const top = i === 0 ? 1 : i % 2 ? -((a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)) : (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
            d = 1 / (1 + top * d || 1e-30);
            c = 1 + top / c || 1e-30;
            f *= c * d;
            if (Math.abs(1 - c * d) < 1e-14) break;
        }
        return front * (f - 1);
    }
    define("T.TEST(array1, array2, tails, type)", "all", (a, b, tails, type) => {
        const kind = whole(one(type));
        let [t, df] = [0, 0];
        if (kind === 1) {
            const both = pairs(a, b);
            const gaps = both.x.map((value, i) => value - both.y[i]);
            df = gaps.length - 1;
            t = average(gaps) / Math.sqrt(squares(gaps) / df / gaps.length);
        } else {
            const [x, y] = [need(numbers([a]), 2), need(numbers([b]), 2)];
            const [vx, vy] = [squares(x) / (x.length - 1), squares(y) / (y.length - 1)];
            if (kind === 2) {
                df = x.length + y.length - 2;
                t = (average(x) - average(y)) / Math.sqrt(((squares(x) + squares(y)) / df) * (1 / x.length + 1 / y.length));
            } else if (kind === 3) {
                const [p, q] = [vx / x.length, vy / y.length];
                df = (p + q) ** 2 / (p ** 2 / (x.length - 1) + q ** 2 / (y.length - 1));
                t = (average(x) - average(y)) / Math.sqrt(p + q);
            } else throw fail(NUM);
        }
        return (beta(df / (df + t * t), df / 2, 0.5) * whole(one(tails))) / 2;
    });

    // SUBTOTAL counts only the rows that a filter shows, and skips other subtotals.
    const TOTALS = ["AVERAGE", "COUNT", "COUNTA", "MAX", "MIN", "PRODUCT", "STDEV.S", "STDEV.P", "SUM", "VAR.S", "VAR.P", "MEDIAN", "MODE.SNGL"];
    function visible(range, skipErrors, skipNested = true) {
        if (!(range instanceof Rng)) return table(range).flat().map((value) => [value]);
        const [workbook, cells] = [here(), []];
        for (let r = range.r1; r <= range.r2; r++) {
            if (workbook.hidden[range.sheet]?.has(r)) continue;
            for (let c = range.c1; c <= range.c2; c++) {
                const cell = workbook.sheets.get(range.sheet).cells.get(`${r},${c}`);
                if (skipNested && ["SUBTOTAL", "AGGREGATE"].includes(cell?.tree?.name)) continue;
                const value = workbook.get(range.sheet, r, c);
                if (!(skipErrors && globalThis.Engine.isErr(value))) cells.push([value]);
            }
        }
        return cells;
    }
    define("SUBTOTAL(function_num, ref1, [ref2], ...)", "all", (kind, ...refs) => {
        const name = TOTALS[(whole(one(kind)) % 100) - 1];
        if (!name || whole(one(kind)) % 100 > 11) throw fail(VALUE, "The first part is a number from 1 to 11. 9 means SUM.");
        return FUNCTIONS[name].run(refs.flatMap((ref) => visible(ref)));
    });
    define("AGGREGATE(function_num, options, array, [k])", "all", (kind, options, array, k) => {
        const [number, option] = [whole(one(kind)), whole(one(options))];
        const cells = visible(array, [2, 3, 6, 7].includes(option), option < 4);
        if (number <= 13) return FUNCTIONS[TOTALS[number - 1]].run(cells);
        const name = ["LARGE", "SMALL", "PERCENTILE.INC", "QUARTILE.INC", "PERCENTILE.EXC", "QUARTILE.EXC"][number - 14];
        if (!name || k === undefined) throw fail(VALUE);
        return FUNCTIONS[name].run(cells, k);
    });

    // ---------- Finance ----------

    const growth = (rate, n) => (1 + rate) ** n;
    function pmt(rate, n, pv, fv = 0, type = 0) {
        if (rate === 0) return -(pv + fv) / n;
        return (-(pv * growth(rate, n) + fv) * rate) / ((1 + rate * type) * (growth(rate, n) - 1));
    }
    function fvOf(rate, n, payment, pv = 0, type = 0) {
        if (rate === 0) return -(pv + payment * n);
        return -(pv * growth(rate, n) + (payment * (1 + rate * type) * (growth(rate, n) - 1)) / rate);
    }
    const optional = (values) => values.map((value) => (value === undefined ? undefined : num(value)));
    define("PMT(rate, nper, pv, [fv], [type])", "each", (...v) => pmt(...optional(v)));
    define("FV(rate, nper, pmt, [pv], [type])", "each", (...v) => fvOf(...optional(v)));
    define("PV(rate, nper, pmt, [fv], [type])", "each", (...v) => {
        const [rate, n, payment, fv = 0, type = 0] = optional(v);
        if (rate === 0) return -(fv + payment * n);
        return -(fv + (payment * (1 + rate * type) * (growth(rate, n) - 1)) / rate) / growth(rate, n);
    });
    const interest = (rate, per, n, pv, fv = 0, type = 0) => {
        if (per < 1 || per > n) throw fail(NUM, "The period must be between 1 and the number of payments.");
        if (type && per === 1) return 0;
        const owed = fvOf(rate, per - 1, pmt(rate, n, pv, fv, type), pv, type) * rate;
        return type ? owed / (1 + rate) : owed;
    };
    define("IPMT(rate, per, nper, pv, [fv], [type])", "each", (...v) => interest(...optional(v)));
    define("PPMT(rate, per, nper, pv, [fv], [type])", "each", (...v) => {
        const [rate, per, n, pv, fv, type] = optional(v);
        return pmt(rate, n, pv, fv, type) - interest(rate, per, n, pv, fv, type);
    });
    define("NPER(rate, pmt, pv, [fv], [type])", "each", (...v) => {
        const [rate, payment, pv, fv = 0, type = 0] = optional(v);
        if (rate === 0) return -(pv + fv) / payment;
        const step = payment * (1 + rate * type);
        const result = Math.log((step - fv * rate) / (step + pv * rate)) / Math.log(1 + rate);
        if (Number.isNaN(result)) throw fail(NUM, "The payments are too small to pay back the loan.");
        return result;
    });
    // Find where a function becomes 0: small steps along the curve, then halving as a second try.
    function solve(run, guess = 0.1) {
        let x = guess;
        for (let i = 0; i < 60; i++) {
            const y = run(x);
            const step = y / ((run(x + 1e-7) - y) / 1e-7);
            if (!Number.isFinite(step) || x - step <= -1) break;
            x -= step;
            if (Math.abs(step) < 1e-13) return x;
        }
        if (Math.abs(run(x)) < 1e-6) return x;
        let [low, high] = [-0.99, 10];
        if (run(low) * run(high) > 0) throw fail(NUM, "No rate fits these payments.");
        for (let i = 0; i < 200; i++) {
            const middle = (low + high) / 2;
            if (run(low) * run(middle) <= 0) high = middle;
            else low = middle;
        }
        return low;
    }
    define("RATE(nper, pmt, pv, [fv], [type], [guess])", "each", (...v) => {
        const [n, payment, pv, fv = 0, type = 0, guess = 0.1] = optional(v);
        return solve((rate) => fvOf(rate, n, payment, pv, type) - fv, guess);
    });
    const npv = (rate, list) => sum(list.map((value, i) => value / growth(rate, i + 1)));
    define("NPV(rate, value1, [value2], ...)", "all", (rate, ...v) => npv(num(one(rate)), numbers(v)));
    define("IRR(values, [guess])", "all", (values, guess) => {
        const list = numbers([values]);
        if (!list.some((value) => value > 0) || !list.some((value) => value < 0)) throw fail(NUM, "IRR needs money going out and money coming in.");
        return solve((rate) => npv(rate, list) * (1 + rate), guess === undefined ? 0.1 : num(one(guess)));
    });
    const dated = (values, dates) => {
        const both = pairs(values, dates);
        return (rate) => sum(both.x.map((value, i) => value / (1 + rate) ** ((both.y[i] - both.y[0]) / 365)));
    };
    define("XNPV(rate, values, dates)", "all", (rate, values, dates) => dated(values, dates)(num(one(rate))));
    define("XIRR(values, dates, [guess])", "all", (values, dates, guess) => solve(dated(values, dates), guess === undefined ? 0.1 : num(one(guess))));

    // ---------- References made from text and numbers ----------

    define("INDIRECT(ref_text)", "all", (value) => guard(() => {
        try {
            const result = evaluate(parse(`=${text(one(value))}`));
            if (result instanceof Rng) return result;
        } catch { /* The text is not a reference. */ }
        throw fail("#REF!", `"${text(one(value))}" is not the address of a cell.`);
    }));
    define("OFFSET(reference, rows, cols, [height], [width])", "all", (ref, rows, cols, height, width) => {
        if (!(ref instanceof Rng)) throw fail(VALUE);
        const [r, c] = [ref.r1 + whole(one(rows)), ref.c1 + whole(one(cols))];
        const [h, w] = [height === undefined ? ref.rows : whole(one(height)), width === undefined ? ref.cols : whole(one(width))];
        if (r < 1 || c < 1 || !h || !w) throw fail("#REF!", "The result is outside the sheet.");
        return new Rng(ref.sheet, r, c, r + h - Math.sign(h), c + w - Math.sign(w));
    });
    define("ADDRESS(row_num, column_num, [abs_num])", "each", (row, column, kind) => {
        const form = whole(kind ?? 1);
        return `${form === 1 || form === 3 ? "$" : ""}${colName(whole(column))}${form <= 2 ? "$" : ""}${whole(row)}`;
    });
    define("FORMULATEXT(reference)", "all", (ref) => {
        const input = here().input(ref.sheet, ref.r1, ref.c1);
        if (!input.startsWith("=")) throw fail("#N/A");
        return input;
    });

    // ---------- Lists that fill several cells ----------

    const grid = (rows, cols, make) => Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => make(r, c)));
    const flip = (rows) => rows[0].map((_, c) => rows.map((row) => row[c]));
    define("SEQUENCE(rows, [columns], [start], [step])", "all", (rows, cols, start, step) => {
        const [h, w] = [whole(one(rows)), whole(one(cols ?? 1))];
        if (h < 1 || w < 1) throw fail("#CALC!");
        return grid(h, w, (r, c) => num(one(start ?? 1)) + (r * w + c) * num(one(step ?? 1)));
    });
    define("RAND()", "all", () => Math.random());
    define("RANDBETWEEN(bottom, top)", "each", (low, high) => Math.ceil(num(low)) + Math.floor(Math.random() * (Math.floor(num(high)) - Math.ceil(num(low)) + 1)));
    define("RANDARRAY([rows], [columns], [min], [max], [whole_number])", "all", (rows, cols, min, max, round) => {
        const [low, high] = [num(one(min ?? 0)), num(one(max ?? 1))];
        const wholes = round !== undefined && bool(one(round));
        return grid(whole(one(rows ?? 1)), whole(one(cols ?? 1)), () => (wholes ? low + Math.floor(Math.random() * (high - low + 1)) : low + Math.random() * (high - low)));
    });
    define("TRANSPOSE(array)", "all", (array) => flip(table(array)));
    define("SORTBY(array, by_array1, [sort_order1], ...)", "all", (array, ...by) => {
        const rows = table(array);
        const keys = [];
        for (let i = 0; i < by.length; i += 2) keys.push({ values: line(by[i])?.cells ?? [], order: num(one(by[i + 1] ?? 1)) });
        if (keys.some(({ values }) => values.length !== rows.length)) throw fail(VALUE, "The list to sort by must have the same length.");
        return rows.map((_, i) => i).sort((a, b) => {
            for (const { values, order } of keys) {
                const result = compare(values[a], values[b]) * order;
                if (result) return result;
            }
            return a - b;
        }).map((i) => rows[i]);
    });
    const part = (length, amount, keep) => {
        // The rows that TAKE keeps, or the rows that remain after DROP.
        if (amount === undefined) return [0, length];
        const n = whole(one(amount));
        if (keep) {
            if (n === 0) throw fail("#CALC!");
            return n > 0 ? [0, Math.min(n, length)] : [Math.max(length + n, 0), length];
        }
        if (Math.abs(n) >= length) throw fail("#CALC!", "Nothing is left.");
        return n >= 0 ? [n, length] : [0, length + n];
    };
    for (const [name, keep] of [["TAKE", true], ["DROP", false]]) {
        define(`${name}(array, rows, [columns])`, "all", (array, rows, cols) => {
            const [h, w] = size(array);
            const [r1, r2] = part(h, rows === null ? undefined : rows, keep);
            const [c1, c2] = part(w, cols, keep);
            return slice(array, r1, c1, r2 - 1, c2 - 1);
        });
    }
    const pick = (rows, list) => list.map((value) => {
        const n = whole(value);
        const row = n > 0 ? rows[n - 1] : rows.at(n);
        if (!n || !row) throw fail(VALUE, `There is no number ${n}.`);
        return row;
    });
    define("CHOOSEROWS(array, row_num1, [row_num2], ...)", "all", (array, ...list) => pick(table(array), flat(list)));
    define("CHOOSECOLS(array, col_num1, [col_num2], ...)", "all", (array, ...list) => flip(pick(flip(table(array)), flat(list))));
    const missing = () => fail("#N/A");
    define("VSTACK(array1, [array2], ...)", "all", (...v) => {
        const tables = v.map(table);
        const width = Math.max(...tables.map((rows) => rows[0].length));
        return tables.flatMap((rows) => rows.map((row) => Array.from({ length: width }, (_, i) => (i < row.length ? row[i] : missing()))));
    });
    define("HSTACK(array1, [array2], ...)", "all", (...v) => {
        const tables = v.map(table);
        const height = Math.max(...tables.map((rows) => rows.length));
        return grid(height, 1, (r) => tables.flatMap((rows) => rows[r] ?? rows[0].map(missing))).map(([row]) => row);
    });
    define("EXPAND(array, rows, [columns], [pad_with])", "all", (array, rows, cols, pad) => {
        const own = table(array);
        const [h, w] = [rows === null ? own.length : whole(one(rows)), cols === undefined || cols === null ? own[0].length : whole(one(cols))];
        if (h < own.length || w < own[0].length) throw fail(VALUE);
        return grid(h, w, (r, c) => (r < own.length && c < own[0].length ? own[r][c] : pad === undefined ? missing() : one(pad)));
    });
    const wrap = (vector, count, pad) => {
        const [cells, n] = [line(vector)?.cells, whole(one(count))];
        if (!cells) throw fail(VALUE);
        if (n < 1) throw fail(NUM);
        return grid(Math.ceil(cells.length / n), n, (r, c) => (r * n + c < cells.length ? cells[r * n + c] : pad === undefined ? missing() : one(pad)));
    };
    define("WRAPROWS(vector, wrap_count, [pad_with])", "all", wrap);
    define("WRAPCOLS(vector, wrap_count, [pad_with])", "all", (...v) => flip(wrap(...v)));
    const single = (array, ignore, byColumn) => {
        const rows = byColumn !== undefined && bool(one(byColumn)) ? flip(table(array)) : table(array);
        const kind = whole(one(ignore ?? 0));
        const cells = rows.flat().filter((cell) => !((kind & 1 && cell === null) || (kind & 2 && globalThis.Engine.isErr(cell))));
        if (!cells.length) throw fail("#CALC!");
        return cells;
    };
    define("TOCOL(array, [ignore], [scan_by_column])", "all", (...v) => single(...v).map((cell) => [cell]));
    define("TOROW(array, [ignore], [scan_by_column])", "all", (...v) => [single(...v)]);

    const callable = (value) => {
        if (!(value instanceof Fn)) throw fail(VALUE, "The last part must be a LAMBDA.");
        return (...v) => {
            const result = plain(value.run(...v));
            return Array.isArray(result) ? fail("#CALC!", "The LAMBDA must give one value.") : result ?? 0;
        };
    };
    define("MAP(array1, lambda_or_array2, ...)", "all", (...v) => {
        const run = callable(v.pop());
        return lift((...cells) => guard(() => run(...cells)), v.map((value) => table(value)));
    });
    define("REDUCE(initial_value, array, lambda)", "all", (start, array, lambda) => {
        if (!(lambda instanceof Fn)) throw fail(VALUE);
        return flat([array]).reduce((total, cell) => lambda.run(plain(total), cell), start);
    });
    define("SCAN(initial_value, array, lambda)", "all", (start, array, lambda) => {
        const run = callable(lambda);
        let total = one(start ?? null);
        return table(array).map((row) => row.map((cell) => (total = guard(() => run(total, cell)))));
    });
    define("MAKEARRAY(rows, cols, lambda)", "all", (rows, cols, lambda) => {
        const run = callable(lambda);
        return grid(whole(one(rows)), whole(one(cols)), (r, c) => guard(() => run(r + 1, c + 1)));
    });
    define("BYROW(array, lambda)", "all", (array, lambda) => table(array).map((_, r) => [guard(() => callable(lambda)(slice(array, r, 0, r, size(array)[1] - 1)))]));
    define("BYCOL(array, lambda)", "all", (array, lambda) => [table(array)[0].map((_, c) => guard(() => callable(lambda)(slice(array, 0, c, size(array)[0] - 1, c))))]);

    // GROUPBY and PIVOTBY: a small part of the real functions, with one level of totals.
    const groups = (fields) => {
        const keys = FUNCTIONS.UNIQUE.run(table(fields));
        return FUNCTIONS.SORT.run(keys);
    };
    const inGroup = (fields, key) => table(fields).map((row) => row.every((cell, i) => equals(cell, key[i])));
    define("GROUPBY(row_fields, values, function, [field_headers], [total_depth], [sort_order])", "all", (fields, values, how, heads, depth, order) => {
        const run = callable(how);
        const mode = heads === undefined ? 0 : whole(one(heads)); // 1 and 3: the lists have headings. 3 shows them
        const headed = mode === 1 || mode === 3;
        const titles = mode === 3 ? [[...table(fields)[0], ...table(values)[0]]] : [];
        if (headed) [fields, values] = [table(fields).slice(1), table(values).slice(1)];
        const data = table(values);
        const total = (keep) => data[0].map((_, c) => run(data.filter((_, r) => keep(r)).map((row) => [row[c]])));
        let rows = groups(fields).map((key) => {
            const own = inGroup(fields, key);
            return [...key, ...total((r) => own[r])];
        });
        if (order !== undefined) {
            const by = whole(one(order));
            rows = rows.sort((a, b) => compare(a[Math.abs(by) - 1], b[Math.abs(by) - 1]) * Math.sign(by));
        }
        if (depth !== undefined && whole(one(depth)) === 0) return [...titles, ...rows];
        const width = table(fields)[0].length;
        return [...titles, ...rows, ["Total", ...Array(width - 1).fill(""), ...total(() => true)]];
    });
    define("PIVOTBY(row_fields, col_fields, values, function)", "all", (rowFields, colFields, values, how) => {
        const run = callable(how);
        const data = table(values);
        const [rows, cols] = [groups(rowFields), groups(colFields)];
        const cell = (a, b) => {
            const list = data.filter((_, r) => a[r] && b[r]);
            return list.length ? run(list) : "";
        };
        const all = data.map(() => true);
        const across = [...cols.map((key) => inGroup(colFields, key)), all];
        return [
            ["", ...cols.map((key) => key[0]), "Total"],
            ...rows.map((key) => [key[0], ...across.map((col) => cell(inGroup(rowFields, key), col))]),
            ["Total", ...across.map((col) => cell(all, col))],
        ];
    });
})();
