// Draws the charts of the course from the cells of a practice sheet or a PivotTable.
// The colours come from a palette that also works for people with colour blindness. The data stays visible as a table.
(() => {
    "use strict";
    const COLOURS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
    const NAMES = { column: "Column", bar: "Bar", stacked: "Stacked column", share: "100% stacked", line: "Line", area: "Area", pie: "Pie", doughnut: "Doughnut", scatter: "Scatter", bubble: "Bubble", histogram: "Histogram", box: "Box plot", pareto: "Pareto", waterfall: "Waterfall", funnel: "Funnel", treemap: "Treemap", sunburst: "Sunburst", combo: "Combo" };
    const svg = (tag, attributes = {}, ...children) => {
        const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
        element.append(...children);
        return element;
    };
    const short = (value) => {
        const size = Math.abs(value);
        if (size < 1e6) return value.toLocaleString("en-US", { maximumFractionDigits: size < 10 ? 2 : size < 100 ? 1 : 0 });
        return `${Number((value / 1e6).toPrecision(3))}M`;
    };

    // Round steps for an axis, such as 0, 20, 40, 60.
    function ticks(low, high, about = 5) {
        if (high === low) high = low + (Math.abs(low) || 1); // all values are equal: the axis still needs a height
        const span = high - low;
        const raw = span / about;
        const base = 10 ** Math.floor(Math.log10(raw));
        const step = [1, 2, 2.5, 5, 10].find((n) => n * base >= raw) * base;
        const list = [];
        for (let value = Math.floor(low / step + 1e-9) * step; value < high + step - span * 1e-9; value += step) list.push(Number(value.toPrecision(12)));
        return list;
    }

    // A bar with round corners only at its free end
    function barPath(x, y, w, h, way) {
        const r = Math.min(4, w / 2, h / 2);
        if (way === "up") return `M${x} ${y + h}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + h}z`;
        if (way === "down") return `M${x} ${y}V${y + h - r}q0 ${r} ${r} ${r}h${w - 2 * r}q${r} 0 ${r} ${-r}V${y}z`;
        if (way === "right") return `M${x} ${y}h${w - r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}H${x}z`;
        return `M${x} ${y}h${w}v${h}h${-w}z`;
    }

    function draw(box, { type, title = "", labels, series, start = 0, format = short, xTitle = "", yTitle = "", groups }) {
        // On a phone the drawing is narrower, so that its words stay large enough to read.
        const narrow = (box.clientWidth || innerWidth) < 480;
        // Text and errors have no size. Some charts leave a gap for them, and the others count them as 0, as Excel does.
        const whole = ["pie", "doughnut", "treemap", "sunburst", "pareto", "funnel"].includes(type); // they show shares
        if (whole || ["bar", "stacked", "share", "combo", "waterfall"].includes(type)) {
            series = series.map((one) => ({ ...one, values: one.values.map((value) => (typeof value === "number" ? (whole ? Math.max(value, 0) : value) : 0)) }));
            if (whole && !series[0].values.some(Boolean)) return box.replaceChildren("This chart needs numbers greater than 0.");
        }
        if (["scatter", "bubble"].includes(type)) { // a point needs all its numbers
            const good = series[0].values.map((_, i) => series.every(({ values }) => typeof values[i] === "number"));
            series = series.map((one) => ({ ...one, values: one.values.filter((_, i) => good[i]) }));
            labels = labels.filter((_, i) => good[i]);
            if (!good.some(Boolean)) return box.replaceChildren("There are no complete points to draw.");
        }
        const [W, H] = [narrow ? 360 : 640, 320];
        const root = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${NAMES[type]} chart: ${title}` });
        const tip = Object.assign(document.createElement("div"), { className: "chart-tip", hidden: true });
        const note = (mark, text) => {
            mark.classList.add("mark");
            const show = (event) => {
                tip.textContent = text;
                tip.hidden = false;
                const area = box.getBoundingClientRect();
                tip.style.left = `${Math.min(Math.max(event.clientX - area.left, 60), area.width - 60)}px`;
                tip.style.top = `${event.clientY - area.top}px`;
            };
            mark.addEventListener("pointermove", show);
            mark.addEventListener("pointerdown", show);
            mark.addEventListener("pointerleave", () => { tip.hidden = true; });
            root.append(mark);
            return mark;
        };
        const words = (x, y, text, anchor = "middle", className = "") => root.append(svg("text", { x, y, "text-anchor": anchor, class: className }, String(text)));
        const cut = (text, room) => (String(text).length > room ? `${String(text).slice(0, room - 1)}…` : String(text));
        const one = "#107c41";
        const colour = (i) => (series.length === 1 ? one : COLOURS[i]);
        const all = series.flatMap(({ values }) => values).filter((value) => typeof value === "number");
        const area = { left: 56, right: W - 16, top: yTitle || ["scatter", "bubble"].includes(type) ? 28 : 14, bottom: H - 44 };
        const below = type === "box" ? series.map(({ name }) => name) : labels ?? [];
        const tilted = narrow && !["bar", "scatter", "bubble", "histogram"].includes(type) && Math.max(...below.map((label) => String(label).length)) * 7 > (area.right - area.left) / below.length;
        if (tilted) area.bottom -= 30;
        const say = (label, name, value) => `${label}${name ? `, ${name}` : ""}: ${format(value)}`;
        let legend = series.length > 1 ? series.map(({ name }, i) => [name, COLOURS[i]]) : [];

        const yAxis = (low, high, show = format) => {
            const list = ticks(low, high);
            const [a, b] = [list[0], list.at(-1)];
            area.left = Math.max(area.left, 12 + 7 * Math.max(...list.map((value) => String(show(value)).length)));
            const y = (value) => area.bottom - ((value - a) / (b - a)) * (area.bottom - area.top);
            for (const value of list) {
                root.append(svg("line", { x1: area.left, x2: area.right, y1: y(value), y2: y(value), class: value === 0 || value === a ? "axis" : "grid" }));
                words(area.left - 8, y(value) + 4, show(value), "end");
            }
            if (yTitle) words(4, 12, yTitle, "start", "title");
            return y;
        };
        const xLabels = (at, list = labels) => {
            if (tilted) {
                const every = Math.ceil(list.length / 16);
                list.forEach((label, i) => {
                    if (i % every) return;
                    words(at(i) + 4, area.bottom + 14, cut(label, 11), "end");
                    root.lastChild.setAttribute("transform", `rotate(-40 ${at(i) + 4} ${area.bottom + 14})`);
                });
                if (xTitle) words((area.left + area.right) / 2, H - 2, xTitle, "middle", "title");
                return;
            }
            const room = Math.max(3, Math.floor((area.right - area.left) / list.length / 7));
            const every = room < 5 && list.length > 12 ? Math.ceil(list.length / 12) : 1;
            list.forEach((label, i) => { if (i % every === 0) words(at(i), area.bottom + 18, cut(label, room * every)); });
            if (xTitle) words((area.left + area.right) / 2, H - 6, xTitle, "middle", "title");
        };
        const band = (n) => {
            const step = (area.right - area.left) / n;
            return { step, middle: (i) => area.left + step * (i + 0.5) };
        };

        const kinds = {
            column() {
                const y = yAxis(Math.min(start, ...all), Math.max(0, ...all));
                const { step, middle } = band(labels.length);
                const width = Math.min(36, (step * 0.72) / series.length);
                const zero = y(Math.max(start, 0));
                labels.forEach((label, i) => series.forEach(({ name, values }, s) => {
                    const value = values[i];
                    if (typeof value !== "number") return;
                    const x = middle(i) + (s - series.length / 2) * width + 1;
                    const top = Math.min(y(value), zero);
                    const size = Math.max(Math.abs(y(value) - zero), 0.5);
                    note(svg("path", { d: barPath(x, top, width - 2, size, value < 0 ? "down" : "up"), fill: colour(s) }), say(label, series.length > 1 ? name : "", value));
                }));
                xLabels(middle);
            },
            bar() {
                area.left = narrow ? 96 : 120;
                area.bottom = H - 26;
                const list = ticks(Math.min(0, ...all), Math.max(0, ...all), narrow ? 3 : 5);
                const x = (value) => area.left + ((value - list[0]) / (list.at(-1) - list[0])) * (area.right - area.left - 20);
                for (const value of list) {
                    root.append(svg("line", { y1: area.top, y2: area.bottom, x1: x(value), x2: x(value), class: value === 0 ? "axis" : "grid" }));
                    words(x(value), area.bottom + 18, format(value));
                }
                const step = (area.bottom - area.top) / labels.length;
                const height = Math.min(26, (step * 0.74) / series.length);
                labels.forEach((label, i) => {
                    words(area.left - 8, area.top + step * (i + 0.5) + 4, cut(label, narrow ? 13 : 16), "end");
                    series.forEach(({ name, values }, s) => {
                        const top = area.top + step * (i + 0.5) + (s - series.length / 2) * height + 1;
                        note(svg("path", { d: barPath(Math.min(x(0), x(values[i])), top, Math.max(Math.abs(x(values[i]) - x(0)), 0.5), height - 2, values[i] < 0 ? "" : "right"), fill: colour(s) }), say(label, series.length > 1 ? name : "", values[i]));
                    });
                });
            },
            stacked(share = false) {
                const sums = labels.map((_, i) => series.reduce((sum, { values }) => sum + (values[i] || 0), 0));
                const y = yAxis(0, share ? 1 : Math.max(...sums), share ? (value) => `${Math.round(value * 100)}%` : format);
                const { step, middle } = band(labels.length);
                const width = Math.min(44, step * 0.66);
                labels.forEach((label, i) => {
                    let base = 0;
                    series.forEach(({ name, values }, s) => {
                        const value = (values[i] || 0) / (share ? sums[i] || 1 : 1);
                        const height = y(base) - y(base + value);
                        if (height > 0) note(svg("path", { d: barPath(middle(i) - width / 2, y(base + value) + 1, width, Math.max(height - 2, 0.5), s === series.length - 1 ? "up" : ""), fill: COLOURS[s] }), `${say(label, name, values[i])}${share ? ` (${Math.round(value * 100)}%)` : ""}`);
                        base += value;
                    });
                });
                xLabels(middle);
            },
            share() { kinds.stacked(true); },
            line(fill = false) {
                const y = yAxis(Math.min(start, ...all), Math.max(...all));
                const { middle } = band(labels.length);
                series.forEach(({ name, values }, s) => {
                    const points = values.map((value, i) => [middle(i), typeof value === "number" ? y(value) : null]).filter(([, at]) => at !== null);
                    const path = points.map(([x, at], i) => `${i ? "L" : "M"}${x} ${at}`).join("");
                    if (fill) root.append(svg("path", { d: `${path}L${points.at(-1)[0]} ${area.bottom}L${points[0][0]} ${area.bottom}z`, fill: colour(s), "fill-opacity": 0.16 }));
                    root.append(svg("path", { d: path, fill: "none", stroke: colour(s), "stroke-width": 2, "stroke-linejoin": "round" }));
                    values.forEach((value, i) => {
                        if (typeof value !== "number") return;
                        if (values.length <= 24) root.append(svg("circle", { cx: middle(i), cy: y(value), r: 4, fill: colour(s), stroke: "#fff", "stroke-width": 2 }));
                        note(svg("circle", { cx: middle(i), cy: y(value), r: 13, fill: "transparent" }), say(labels[i], series.length > 1 ? name : "", value));
                    });
                });
                xLabels(middle);
            },
            area() { kinds.line(true); },
            combo() {
                const y = yAxis(Math.min(0, ...all), Math.max(0, ...all));
                const { step, middle } = band(labels.length);
                const width = Math.min(36, step * 0.6);
                labels.forEach((label, i) => {
                    const value = series[0].values[i];
                    note(svg("path", { d: barPath(middle(i) - width / 2, Math.min(y(value), y(0)), width, Math.max(Math.abs(y(0) - y(value)), 0.5), value < 0 ? "down" : "up"), fill: COLOURS[0] }), say(label, series[0].name, value));
                });
                series.slice(1).forEach(({ name, values }, s) => {
                    root.append(svg("path", { d: values.map((value, i) => `${i ? "L" : "M"}${middle(i)} ${y(value)}`).join(""), fill: "none", stroke: COLOURS[s + 1], "stroke-width": 2 }));
                    values.forEach((value, i) => note(svg("circle", { cx: middle(i), cy: y(value), r: 5, fill: COLOURS[s + 1], stroke: "#fff", "stroke-width": 2 }), say(labels[i], name, value)));
                });
                xLabels(middle);
            },
            pie(hole = 0) {
                const values = series[0].values.map((value) => Math.max(value, 0));
                const sum = values.reduce((a, b) => a + b, 0);
                let angle = -Math.PI / 2;
                const [cx, cy, r] = [W / 2, H / 2, narrow ? 80 : 128];
                values.forEach((value, i) => {
                    const next = angle + (value / sum) * Math.PI * 2;
                    const large = next - angle > Math.PI ? 1 : 0;
                    const at = (size, turn) => `${cx + size * Math.cos(turn)} ${cy + size * Math.sin(turn)}`;
                    const end = value === sum ? next - 0.0001 : next;
                    note(svg("path", { d: `M${at(hole, angle)}L${at(r, angle)}A${r} ${r} 0 ${large} 1 ${at(r, end)}L${at(hole, end)}${hole ? `A${hole} ${hole} 0 ${large} 0 ${at(hole, angle)}` : ""}z`, fill: COLOURS[i % 8], stroke: "#fff", "stroke-width": 2 }), `${say(labels[i], "", value)} (${Math.round((value / sum) * 100)}%)`);
                    const middle = (angle + next) / 2;
                    if (value / sum > 0.03) words(cx + (r + 14) * Math.cos(middle), cy + (r + 14) * Math.sin(middle) + 4, `${cut(labels[i], narrow ? 9 : 14)} ${Math.round((value / sum) * 100)}%`, Math.cos(middle) < -0.1 ? "end" : Math.cos(middle) > 0.1 ? "start" : "middle");
                    angle = next;
                });
                legend = [];
            },
            doughnut() { kinds.pie(narrow ? 46 : 74); },
            scatter(bubbles = false) {
                // The first numbers are x. The next are y, and the third are the sizes of the bubbles.
                const [xs, ys, sizes] = series.map(({ values }) => values);
                const [showX, showY, showSize] = series.map((one) => one.format ?? format);
                const y = yAxis(Math.min(...ys), Math.max(...ys), showY);
                const list = ticks(Math.min(...xs), Math.max(...xs), narrow ? 4 : 7);
                const x = (value) => area.left + 12 + ((value - list[0]) / (list.at(-1) - list[0])) * (area.right - area.left - 24);
                for (const value of list) words(x(value), area.bottom + 18, showX(value));
                words((area.left + area.right) / 2, H - 6, xTitle || series[0].name, "middle", "title");
                if (!yTitle) words(4, 12, series[1].name, "start", "title");
                const most = bubbles ? Math.max(...sizes) : 1;
                xs.forEach((value, i) => note(svg("circle", { cx: x(value), cy: y(ys[i]), r: bubbles ? 5 + 22 * Math.sqrt(most > 0 ? Math.max(sizes[i], 0) / most : 0) : 5, fill: one, "fill-opacity": bubbles ? 0.55 : 0.8, stroke: "#fff", "stroke-width": 2 }),
                    `${labels[i] !== undefined ? `${labels[i]}: ` : ""}${series[0].name} ${showX(value)}, ${series[1].name} ${showY(ys[i])}${bubbles ? `, ${series[2].name} ${showSize(sizes[i])}` : ""}`));
                legend = [];
            },
            bubble() { kinds.scatter(true); },
            histogram() {
                area.right -= 10;
                const list = ticks(Math.min(...all), Math.max(...all), Math.max(4, Math.ceil(Math.sqrt(all.length))));
                const counts = list.slice(1).map((end, i) => all.filter((value) => value >= list[i] && (value < end || (i === list.length - 2 && value === end))).length);
                const y = yAxis(0, Math.max(...counts), (value) => (Number.isInteger(value) ? value : ""));
                const { step, middle } = band(counts.length);
                counts.forEach((count, i) => count && note(svg("path", { d: barPath(middle(i) - step / 2 + 1, y(count), step - 2, area.bottom - y(count), "up"), fill: one }), `${format(list[i])} to ${format(list[i + 1])}: ${count}`));
                const every = Math.ceil(36 / step);
                list.forEach((value, i) => { if (i % every === 0) words(area.left + step * i, area.bottom + 18, format(value)); });
                words((area.left + area.right) / 2, H - 6, xTitle || series[0].name, "middle", "title");
                legend = [];
            },
            box() {
                const y = yAxis(Math.min(...all), Math.max(...all));
                const { step, middle } = band(series.length);
                const width = Math.min(70, step * 0.5);
                series.forEach(({ name, values }, s) => {
                    const list = values.filter((value) => typeof value === "number").sort((a, b) => a - b);
                    const quart = (share) => {
                        const at = Math.min(Math.max(share * (list.length + 1) - 1, 0), list.length - 1);
                        const low = Math.floor(at);
                        return list[low] + (at - low) * ((list[low + 1] ?? list[low]) - list[low]);
                    };
                    const [q1, q2, q3] = [0.25, 0.5, 0.75].map(quart);
                    const reach = 1.5 * (q3 - q1);
                    const normal = list.filter((value) => value >= q1 - reach && value <= q3 + reach);
                    const [low, high] = [normal[0], normal.at(-1)];
                    const x = middle(s);
                    root.append(svg("path", { d: `M${x} ${y(low)}V${y(q1)}M${x} ${y(q3)}V${y(high)}M${x - 12} ${y(low)}h24M${x - 12} ${y(high)}h24`, stroke: "#46574c", "stroke-width": 2, fill: "none" }));
                    note(svg("rect", { x: x - width / 2, y: y(q3), width, height: Math.max(y(q1) - y(q3), 1), fill: "#b9dcc7", stroke: one, "stroke-width": 2 }), `${name}: lowest ${format(low)}, first quarter ${format(q1)}, middle ${format(q2)}, third quarter ${format(q3)}, highest ${format(high)}`);
                    root.append(svg("path", { d: `M${x - width / 2} ${y(q2)}h${width}`, stroke: "#0b3d22", "stroke-width": 3 }));
                    for (const value of list) if (value < low || value > high) note(svg("circle", { cx: x, cy: y(value), r: 5, fill: "#ec4647", stroke: "#fff", "stroke-width": 2 }), `${name}, far from the others: ${format(value)}`);
                });
                xLabels(middle, series.map(({ name }) => name));
                legend = [];
            },
            pareto() {
                const rows = labels.map((label, i) => ({ label, value: series[0].values[i] })).sort((a, b) => b.value - a.value);
                const sum = rows.reduce((total, row) => total + row.value, 0);
                const percent = (value) => `${Math.round(value * 100)}%`;
                const y = yAxis(0, 1, percent);
                const { step, middle } = band(rows.length);
                const width = Math.min(44, step * 0.7);
                let total = 0;
                const points = rows.map(({ label, value }, i) => {
                    total += value / sum;
                    note(svg("path", { d: barPath(middle(i) - width / 2, y(value / sum), width, area.bottom - y(value / sum), "up"), fill: COLOURS[0] }), `${label}: ${format(value)}, ${percent(value / sum)} of all`);
                    return [middle(i), y(total), total];
                });
                root.append(svg("path", { d: points.map(([x, at], i) => `${i ? "L" : "M"}${x} ${at}`).join(""), fill: "none", stroke: COLOURS[1], "stroke-width": 2 }));
                points.forEach(([x, at, value], i) => note(svg("circle", { cx: x, cy: at, r: 5, fill: COLOURS[1], stroke: "#fff", "stroke-width": 2 }), `The first ${i + 1} together: ${percent(value)}`));
                xLabels(middle, rows.map(({ label }) => label));
                legend = [["Share of the total", COLOURS[0]], ["All so far", COLOURS[1]]];
            },
            waterfall() {
                const values = series[0].values;
                let total = 0;
                // The first and the last value are totals. The others are changes.
                const steps = values.map((value, i) => {
                    if (i === 0 || i === values.length - 1) {
                        total = value;
                        return [0, value, "total"];
                    }
                    const from = total;
                    total += value;
                    return [from, total, value < 0 ? "less" : "more"];
                });
                const y = yAxis(Math.min(0, ...steps.flat().filter(Number.isFinite)), Math.max(...steps.flat().filter(Number.isFinite)));
                const { step, middle } = band(values.length);
                const width = Math.min(48, step * 0.7);
                const fills = { total: "#6b7d72", more: "#257de0", less: "#f47230" };
                steps.forEach(([from, to, kind], i) => {
                    note(svg("rect", { x: middle(i) - width / 2, y: Math.min(y(from), y(to)), width, height: Math.max(Math.abs(y(from) - y(to)), 1), fill: fills[kind] }), say(labels[i], "", values[i]));
                    words(middle(i), Math.min(y(from), y(to)) - 5, `${kind === "more" ? "+" : ""}${format(values[i])}`);
                    if (i < steps.length - 1) root.append(svg("path", { d: `M${middle(i) + width / 2} ${y(to)}H${middle(i + 1) - width / 2}`, class: "axis" }));
                });
                xLabels(middle);
                legend = [["Total", fills.total], ["More", fills.more], ["Less", fills.less]];
            },
            funnel() {
                const values = series[0].values;
                const step = (H - 20) / values.length;
                const full = values[0] || Math.max(...values);
                const [middle, most, left, right] = narrow ? [180, 150, 98, 262] : [330, 330, 150, 510];
                values.forEach((value, i) => {
                    const width = Math.max((value / full) * most, 2);
                    note(svg("rect", { x: middle - width / 2, y: 10 + step * i + 2, width, height: step - 4, rx: 4, fill: one }), say(labels[i], "", value));
                    words(left, 10 + step * (i + 0.5) + 4, cut(labels[i], narrow ? 14 : 20), "end");
                    words(right, 10 + step * (i + 0.5) + 4, `${format(value)}  (${Math.round((value / full) * 100)}%)`, "start");
                });
            },
            treemap() {
                const items = labels.map((label, i) => ({ label, value: series[0].values[i], group: groups?.[i] })).sort((a, b) => b.value - a.value);
                const names = groups ? [...new Set(groups)] : [];
                const place = (list, x, y, w, h) => {
                    if (list.length === 1) {
                        const [{ label, value, group }] = list;
                        const g = groups ? names.indexOf(group) : 0;
                        note(svg("rect", { x: x + 1, y: y + 1, width: Math.max(w - 2, 1), height: Math.max(h - 2, 1), rx: 3, fill: groups ? COLOURS[g] : "#b9dcc7" }), say(label, groups ? names[g] : "", value));
                        if (w > 50 && h > 34) {
                            words(x + 9, y + 20, cut(label, Math.floor(w / 8)), "start", "inside");
                            words(x + 9, y + 36, format(value), "start", "inside");
                        }
                        return;
                    }
                    const sum = list.reduce((total, item) => total + item.value, 0);
                    let half = 0;
                    let count = 0;
                    while (count < list.length - 1 && (count === 0 || half + list[count].value / 2 < sum / 2)) half += list[count++].value;
                    const share = half / sum;
                    if (w >= h) {
                        place(list.slice(0, count), x, y, w * share, h);
                        place(list.slice(count), x + w * share, y, w * (1 - share), h);
                    } else {
                        place(list.slice(0, count), x, y, w, h * share);
                        place(list.slice(count), x, y + h * share, w, h * (1 - share));
                    }
                };
                place(items.filter(({ value }) => value > 0), 4, 4, W - 8, H - 8);
                legend = names.map((name, i) => [name, COLOURS[i]]);
            },
            sunburst() {
                const names = [...new Set(groups)];
                const values = series[0].values;
                const sum = values.reduce((a, b) => a + b, 0);
                const [cx, cy] = [W / 2, H / 2];
                const scale = narrow ? 0.62 : 1;
                const ring = (from, to, inner, outer, fill, opacity, text, label) => {
                    const at = (size, turn) => `${cx + size * Math.cos(turn)} ${cy + size * Math.sin(turn)}`;
                    const large = to - from > Math.PI ? 1 : 0;
                    note(svg("path", { d: `M${at(inner, from)}L${at(outer, from)}A${outer} ${outer} 0 ${large} 1 ${at(outer, to)}L${at(inner, to)}A${inner} ${inner} 0 ${large} 0 ${at(inner, from)}z`, fill, "fill-opacity": opacity, stroke: "#fff", "stroke-width": 2 }), text);
                    const middle = (from + to) / 2;
                    if (label && to - from > 0.12) words(cx + (outer + 10) * Math.cos(middle), cy + (outer + 10) * Math.sin(middle) + 4, label, Math.cos(middle) < 0 ? "end" : "start");
                };
                let angle = -Math.PI / 2;
                names.forEach((name, g) => {
                    const own = values.map((value, i) => ({ value, label: labels[i], group: groups[i] })).filter(({ group }) => group === name);
                    const size = own.reduce((total, { value }) => total + value, 0);
                    const end = angle + (size / sum) * Math.PI * 2;
                    ring(angle, end, 42 * scale, 88 * scale, COLOURS[g], 1, `${name}: ${format(size)} (${Math.round((size / sum) * 100)}%)`);
                    let from = angle;
                    for (const { value, label } of own) {
                        const to = from + (value / sum) * Math.PI * 2;
                        ring(from, to, 90 * scale, 136 * scale, COLOURS[g], 0.5, say(label, name, value), label);
                        from = to;
                    }
                    angle = end;
                });
                legend = names.map((name, i) => [name, COLOURS[i]]);
            },
        };
        kinds[type]();

        const parts = [];
        if (title) parts.push(Object.assign(document.createElement("p"), { className: "chart-title", textContent: title }));
        if (legend.length) {
            const list = Object.assign(document.createElement("p"), { className: "chart-legend" });
            for (const [name, fill] of legend) {
                const key = document.createElement("i");
                key.style.background = fill;
                const item = document.createElement("span");
                item.append(key, name);
                list.append(item);
            }
            parts.push(list);
        }
        box.replaceChildren(...parts, root, tip);
    }

    // options.chart: { type, range: "A1:C6", title, types: [...], start, titleCell }
    function fromSheet(sheet) {
        const { chart } = sheet.options;
        const name = chart.sheet ?? [...sheet.book.sheets.keys()][0];
        const cells = globalThis.Engine.cellsOf(chart.range);
        const [a, b] = [cells[0], cells.at(-1)];
        const type = sheet.chartType ?? chart.type;
        const groups = ["treemap", "sunburst"].includes(type) && chart.groups;
        const first = a.c + (groups ? 1 : 0);
        const read = (r, c) => sheet.book.get(name, r, c);
        const rows = [];
        for (let r = a.r + 1; r <= b.r; r++) if (!sheet.book.hidden[name]?.has(r) && read(r, first + (chart.plain ? 0 : 1)) !== null) rows.push(r);
        const series = [];
        for (let c = first + (chart.plain ? 0 : 1); c <= b.c; c++) series.push({ name: sheet.show(a.r, c, name), values: rows.map((r) => read(r, c)) });
        const formatOf = (c) => {
            const look = sheet.looks[name].get(`${a.r + 1},${c}`)?.format ?? "";
            return (value) => (typeof value === "number" && look.includes("%") ? globalThis.Engine.format(value, "0%") : `${value < 0 ? "-" : ""}${look.startsWith("₹") ? "₹" : ""}${short(Math.abs(value))}`);
        };
        series.forEach((one, i) => { one.format = formatOf(first + (chart.plain ? 0 : 1) + i); });
        const format = series[0]?.format ?? short;
        const [titleCell, titleSheet = name] = (chart.titleCell ?? "").split("!").reverse();
        const title = titleCell ? sheet.show(...Object.values(globalThis.Engine.fromA1(titleCell)), titleSheet) : chart.title;
        if (!sheet.chartBox) {
            sheet.chartBox = Object.assign(document.createElement("div"), { className: "chart" });
            sheet.chart.append(sheet.chartBox);
            if (chart.types) {
                const bar = Object.assign(document.createElement("div"), { className: "run" });
                bar.append("Chart type:");
                for (const kind of chart.types) {
                    const change = globalThis.Sheet.button(NAMES[kind], () => {
                        sheet.chartType = kind;
                        for (const other of bar.querySelectorAll("button")) other.setAttribute("aria-pressed", String(other === change));
                        fromSheet(sheet);
                    });
                    change.setAttribute("aria-pressed", String(kind === chart.type));
                    bar.append(change);
                }
                sheet.chart.append(bar);
            }
        }
        const good = rows.length && series.length && series.every(({ values }) => values.some((value) => typeof value === "number"));
        if (!good) return sheet.chartBox.replaceChildren("There are no numbers to draw.");
        draw(sheet.chartBox, {
            type, title, series, format, start: chart.start ?? 0, xTitle: chart.xTitle, yTitle: chart.yTitle,
            labels: rows.map((r) => (chart.plain ? "" : sheet.show(r, first, name))),
            groups: groups ? rows.map((r) => sheet.show(r, a.c, name)) : undefined,
        });
    }

    globalThis.Charts = { draw, fromSheet, NAMES, COLOURS, short };
})();
