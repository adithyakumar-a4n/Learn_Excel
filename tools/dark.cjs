// Makes the dark mode from the light styles: dark-home.css and dark-lesson.css.
// To remove dark mode, delete this file, theme.js and the two dark-….css files, and the lines in build.cjs and home.cjs that name them.
const fs = require("node:fs");
const path = require("node:path");
const out = path.join(__dirname, "../Excel Block/css");

// Colours as lightness, chroma and hue (OKLCH), so that light and dark change places and green stays green.
function toLch(hex) {
    const full = hex.length === 4 ? hex.replace(/[^#]/g, "$&$&") : hex;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    const [l, m, s] = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]].map(([x, y, z]) => Math.cbrt(x * r + y * g + z * b));
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const c = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, c), Math.atan2(c, a)];
}
function toHex(L, C, h) {
    for (let chroma = C; ; chroma -= 0.004) {
        const [a, b] = [Math.max(chroma, 0) * Math.cos(h), Math.max(chroma, 0) * Math.sin(h)];
        const [l, m, s] = [L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
        const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
        if (chroma > 0 && rgb.some((v) => v < -0.001 || v > 1.001)) continue; // not a colour that a screen can show
        return `#${rgb.map((v) => Math.min(Math.max(v, 0), 1)).map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)).map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
    }
}
function dark(hex) {
    const [L, C, h] = toLch(hex);
    return C < 0.012 ? toHex(0.2 + (1 - L) * 0.92, 0.01, 2.7) : toHex(0.2 + (1 - L) * 0.92, Math.min(C, 0.13), h);
}

const COLOURED = /^(color|background(-color|-image)?|border(-(top|right|bottom|left))?(-(color|width|style))?|outline(-color)?|box-shadow|fill|stroke|caret-color)$/;
const HEX = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;
function split(text, mark) {
    const parts = [""];
    let depth = 0;
    let quote = "";
    for (const letter of text) {
        if (quote) quote = letter === quote ? "" : quote;
        else if (letter === '"') quote = letter;
        else if (letter === "(") depth += 1;
        else if (letter === ")") depth -= 1;
        if (letter === mark && !depth && !quote) parts.push("");
        else parts[parts.length - 1] += letter;
    }
    return parts.map((part) => part.trim()).filter(Boolean);
}

// Every rule that sets a colour, again in dark. :where() keeps the weight of the selector, so the same rule wins as before.
function convert(css) {
    const text = css.replace(/\/\*[^]*?\*\//g, "");
    let at = 0;
    const block = () => {
        const rules = [];
        while (at < text.length) {
            const open = text.indexOf("{", at);
            const close = text.indexOf("}", at);
            if (open === -1 || (close !== -1 && close < open)) {
                at = close + 1 || text.length;
                break;
            }
            const head = text.slice(at, open).trim();
            at = open + 1;
            if (/^@(media|supports)/.test(head)) {
                const inner = block();
                if (inner && !/print/.test(head)) rules.push(`${head} {\n${inner}\n}`);
                continue;
            }
            if (head.startsWith("@")) {
                block();
                continue;
            }
            const end = text.indexOf("}", at);
            const own = split(text.slice(at, end), ";").map((line) => [line.slice(0, line.indexOf(":")).trim(), line.slice(line.indexOf(":") + 1).trim()]).filter(([name]) => COLOURED.test(name));
            at = end + 1;
            if (!own.length) continue;
            // White text on a strong colour, such as a green button, stays as it is.
            const background = own.find(([name]) => /^background/.test(name))?.[1].match(HEX)?.[0];
            const strong = background && toLch(background)[1] > 0.07 && toLch(background)[0] < 0.62 && own.some(([name, value]) => name === "color" && value === "#fff");
            const lines = own.map(([name, value]) => `${name}: ${strong ? value : value.replace(HEX, dark)};`);
            rules.push(`${split(head, ",").map((one) => `:where([data-theme="dark"]) ${one}`).join(", ")} { ${lines.join(" ")} }`);
        }
        return rules.join("\n");
    };
    return block();
}

const page = dark("#ffffff");
const shared = `
html[data-theme="dark"] { color-scheme: dark; background: ${page}; --ref1: #7fb2f5; --ref2: #ff9a9f; --ref3: #d3a5ee; --ref4: #83cf9f; --ref5: #eab068; --ref6: #6fcadb; --bar: #2d5f44; }
/* A cell with its own colour keeps it, so its text must be dark. */
[data-theme="dark"] .xl-grid td[style*="background-color"] { color: #13241a; }
[data-theme="dark"] .xl-grid td.selected:not(.active) { box-shadow: inset 0 0 0 60rem rgb(255 255 255 / 0.14); }
[data-theme="dark"] .xl-frame.spill { border-color: #6f9fea; box-shadow: 0 1px 12px rgb(0 0 0 / 0.7); }
[data-theme="dark"] .chart [stroke="#fff"] { stroke: ${page}; }
[data-theme="dark"] .chart [stroke="#0b3d22"], [data-theme="dark"] .chart [stroke="#46574c"] { stroke: #dfe9e3; }
[data-theme="dark"] .chart [fill="#b9dcc7"] { fill: #2d5f44; }
[data-theme="dark"] .chart [fill="#107c41"] { fill: #35a566; }
[data-theme="dark"] .chart [stroke="#107c41"] { stroke: #35a566; }
[data-theme="dark"] .chart .mark:hover { filter: brightness(1.15); }
/* The switch: a track with a knob that moves to the right in dark mode */
.theme-button { flex: none; padding: 0.5rem; color: inherit; background: none; border: 0; cursor: pointer; }
.theme-button .track { display: block; box-sizing: border-box; width: 3.4rem; height: 1.8rem; padding: 2px; background: var(--track); border: 2px solid var(--edge); border-radius: 1rem; }
.theme-button .knob { display: grid; place-items: center; width: calc(1.8rem - 8px); height: calc(1.8rem - 8px); color: var(--sign); background: var(--knob); border-radius: 50%; }
.theme-button svg { width: 72%; height: 72%; }
.theme-button:hover .track { box-shadow: 0 0 0 3px color-mix(in srgb, var(--edge) 35%, transparent); }
[data-theme="dark"] .theme-button .knob { transform: translateX(1.6rem); }
html:not([data-theme="dark"]) .theme-button .moon, [data-theme="dark"] .theme-button .sun { display: none; }
@media (prefers-reduced-motion: no-preference) { .theme-button .knob { transition: transform 0.2s; } }`;

const home = `
html[data-theme="dark"] { --band: #0c5b30; --dark: #07301a; --ink: ${dark("#13241a")}; --soft-ink: ${dark("#46574c")}; --link: ${dark("#0b5c30")}; --pale: ${dark("#d5eedd")}; --line: ${dark("#cfe3d6")}; --paper: ${page}; }
[data-theme="dark"] body { background: ${page}; }
[data-theme="dark"] :is(.stage, .paths ul, .project-list ol, .progress progress) { border-color: #3f7d5a; }
[data-theme="dark"] :is(.paths li, .stage li[data-lesson], .project-list li):hover { background: ${dark("#edf6f0")}; }
[data-theme="dark"] .progress progress::-webkit-progress-value { background: #35a566; }
[data-theme="dark"] .progress progress::-moz-progress-bar { background: #35a566; }
[data-theme="dark"] :is(.formula-bar, .active-cell:has(.cell:not([hidden]))) { background: ${page}; }
[data-theme="dark"] .start { color: #07301a; background: #d5eedd; }
[data-theme="dark"] .cell input::placeholder { color: #9db0a5; }
[data-theme="dark"] #finder button:not(:hover) { background: ${page}; border-color: #3f7d5a; }
[data-theme="dark"] input[type="checkbox"] { accent-color: #35a566; }
.site .theme-button { --track: var(--dark); --edge: #fff; --knob: #fff; --sign: #0b3d22; margin-right: -0.5rem; }
@media (min-width: 56.01rem) { .site nav { margin-left: auto; margin-right: 0; } }
@media (max-width: 56rem) {
    .site .theme-button { order: 1; }
    .site nav { order: 2; width: 100%; margin-left: -0.9rem; }
    .site .brand { margin-right: auto; }
}
@media (max-width: 40rem) { .site nav { width: 100vw; margin-left: -1.25rem; } }`;

const lesson = `
.course .theme-button { --track: #e2f3e8; --edge: #0b5c30; --knob: #107c41; --sign: #fff; margin: 0 0.3rem 0 auto; }
[data-theme="dark"] .course .theme-button { --track: ${dark("#e2f3e8")}; --edge: #83cf9f; --knob: #83cf9f; --sign: #13241a; }
[data-theme="dark"] main > section > svg, [data-theme="dark"] main svg[viewBox="0 0 720 330"] { filter: brightness(0.88); }
@media (max-width: 40rem) { .course .theme-button { position: sticky; right: -0.4rem; z-index: 1; margin: 0 -0.4rem 0 auto; background: #fff; } [data-theme="dark"] .course .theme-button { background: ${page}; } }`;

module.exports = () => {
    const read = (file) => fs.readFileSync(path.join(out, file), "utf8").replace(/\r/g, "");
    const note = "/* Built by tools/dark.cjs from the light styles. Change those, not this file. */\n";
    const sheet = convert(read("sheet.css"));
    fs.writeFileSync(path.join(out, "dark-home.css"), `${note}@media screen {\n${sheet}\n${shared}\n${home}\n}\n`);
    fs.writeFileSync(path.join(out, "dark-lesson.css"), `${note}@media screen {\n${convert(read("lesson.css"))}\n${sheet}\n${shared}\n${lesson}\n}\n`);
};
