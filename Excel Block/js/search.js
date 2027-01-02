// The search box at the top of every page. The list of everything that can be found is search-data.js.
// It is made by tools/build.cjs and loaded when somebody uses the box for the first time.
(() => {
    "use strict";
    const base = new URL("..", document.currentScript.src); // the folder "Excel Block"
    const SMALL = new Set("a an and are can do does for how i in is my of on or the to what with".split(" "));
    const BONUS = { Function: 8, Page: 7, Lesson: 16, "Business term": 5, Project: 4, Practice: 4, Section: 2, Word: 1 };
    const LIMIT = 8;

    const wordsOf = (text) => {
        const all = text.toLowerCase().replace(/[“”"?!,()=-]/g, " ").split(/\s+/).filter(Boolean);
        const main = all.filter((word) => !SMALL.has(word));
        return main.length ? main : all;
    };
    // Where a word stands in a text: 2 at the beginning of a word, 1 inside, 0 nowhere
    const place = (text, word) => {
        for (let at = text.indexOf(word), inside = 0; ; at = text.indexOf(word, at + 1)) {
            if (at === -1) return inside;
            if (at === 0 || !/[a-z0-9]/.test(text[at - 1])) return 2;
            inside = 1;
        }
    };
    function rate({ kind, title, text }, words, whole) {
        const name = title.toLowerCase().replaceAll("-", " ");
        const more = text.toLowerCase();
        let points = 0;
        for (const word of words) {
            const here = place(name, word);
            const there = here ? 0 : place(more, word);
            if (!here && there < 2) return 0;
            points += here * 15 + there * 3;
        }
        if (name === whole) points += 100;
        else if (name.startsWith(whole)) points += 40;
        return points + BONUS[kind.startsWith("Lesson") ? "Lesson" : kind] - name.length / 100;
    }
    function search(list, text) {
        const words = wordsOf(text);
        if (!words.length) return [];
        const whole = text.toLowerCase().replace(/[-\s]+/g, " ").trim();
        const find = (all) => list.map((item) => [rate(item, all, whole), item]).filter(([points]) => points).sort((a, b) => b[0] - a[0]).map(([, item]) => item);
        const single = words.map((word) => word.replace(/(?<=...)s$/, "")); // margins: margin
        const found = [...new Set([...find(words), ...find(single)])];
        // No result has all the words: show those with one of them in the name.
        return found.length || words.length === 1 ? found : [...new Set(single.flatMap((word) => find([word]).filter(({ title }) => place(title.toLowerCase(), word) === 2)))];
    }

    let loading;
    const load = () => loading ??= new Promise((done, failed) => {
        const script = document.createElement("script");
        script.src = new URL("js/search-data.js", base);
        script.onload = () => done(globalThis.SEARCH.map(([kind, title, about, href]) => ({ kind, title, text: about, href })));
        script.onerror = () => { loading = undefined; script.remove(); failed(new Error("search-data.js")); };
        document.head.append(script);
    });

    document.addEventListener("DOMContentLoaded", () => {
        // On a phone the menu slides sideways: show the name of the open page.
        const open = document.querySelector(".course [aria-current]");
        if (open) open.parentElement.scrollLeft = open.offsetLeft + open.offsetWidth / 2 - open.parentElement.clientWidth / 2;

        const form = document.querySelector(".search-bar");
        const input = form.querySelector("input");
        const box = document.createElement("div");
        box.className = "find-box";
        box.hidden = true;
        const list = document.createElement("div");
        list.id = "find-list";
        list.setAttribute("role", "listbox");
        list.setAttribute("aria-label", "Results");
        const note = document.createElement("p");
        note.setAttribute("role", "status");
        box.append(list, note);
        form.append(box);
        for (const [name, value] of Object.entries({ role: "combobox", "aria-expanded": "false", "aria-controls": "find-list", "aria-autocomplete": "list" })) input.setAttribute(name, value);

        // The box says what you can search for, with the longest text that fits.
        const HINTS = ["Search any topic, term or function", "Topic, term or function", "Topic or term", "Search"];
        const key = form.querySelector("kbd");
        const pen = document.createElement("canvas").getContext("2d");
        const fitHint = () => {
            const style = getComputedStyle(input);
            pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const room = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - (key.offsetWidth ? key.offsetWidth + 8 : 0) - 4;
            input.placeholder = HINTS.find((hint) => pen.measureText(hint).width <= room) ?? "Search";
        };
        fitHint();
        new ResizeObserver(fitHint).observe(form);

        let chosen = -1;
        const choose = (at) => {
            chosen = at;
            [...list.children].forEach((item, i) => item.setAttribute("aria-selected", String(i === at)));
            const item = list.children[at];
            if (item) {
                input.setAttribute("aria-activedescendant", item.id);
                item.scrollIntoView({ block: "nearest" });
            } else input.removeAttribute("aria-activedescendant");
        };
        const show = (on) => {
            box.hidden = !on;
            input.setAttribute("aria-expanded", String(on));
            if (!on) return;
            box.style.left = "0"; // on a phone, move the list so that it stays on the screen
            box.style.left = `${Math.min(0, document.documentElement.clientWidth - 12 - box.getBoundingClientRect().right)}px`;
        };
        const marked = (title, words) => { // the found letters in bold
            const at = words.map((word) => [title.toLowerCase().indexOf(word), word.length]).filter(([start]) => start >= 0).sort((a, b) => a[0] - b[0])[0];
            if (!at) return [title];
            const bold = document.createElement("b");
            bold.textContent = title.slice(at[0], at[0] + at[1]);
            return [title.slice(0, at[0]), bold, title.slice(at[0] + at[1])];
        };
        async function update() {
            const text = input.value.trim();
            if (!text) return show(false);
            let all;
            try {
                all = await load();
            } catch {
                list.replaceChildren();
                note.textContent = "The search could not load. Reload the page and try again.";
                return show(true);
            }
            if (input.value.trim() !== text) return; // somebody typed on
            const found = search(all, text);
            const words = wordsOf(text);
            list.replaceChildren(...found.slice(0, LIMIT).map((item, i) => {
                const link = document.createElement("a");
                link.id = `find-${i}`;
                link.tabIndex = -1;
                link.setAttribute("role", "option");
                link.href = new URL(item.href, base);
                const [name, kind, about] = ["strong", "small", "span"].map((tag) => document.createElement(tag));
                name.append(...marked(item.title, words));
                kind.textContent = item.kind === "Word" ? "Glossary" : item.kind;
                about.textContent = item.text;
                link.append(name, kind, about);
                return link;
            }));
            note.textContent = !found.length ? "Nothing found. Try one shorter word, such as “filter” or “margin”."
                : found.length > LIMIT ? `The best ${LIMIT} of ${found.length} results. Add a word to see fewer.` : `${found.length} ${found.length === 1 ? "result" : "results"}`;
            choose(found.length ? 0 : -1);
            show(true);
            box.scrollTop = 0;
        }

        input.addEventListener("focus", () => { load().catch(() => {}); if (input.value.trim()) update(); });
        input.addEventListener("input", update);
        input.addEventListener("keydown", (event) => {
            const count = list.children.length;
            if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !box.hidden && count) {
                event.preventDefault();
                choose((chosen + (event.key === "ArrowDown" ? 1 : -1) + count) % count);
            } else if (event.key === "Escape") {
                event.preventDefault();
                if (box.hidden) input.value = "";
                show(false);
            }
        });
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            await update(); // Enter can be faster than the list
            const link = list.children[Math.max(chosen, 0)];
            if (link && !box.hidden) link.click();
        });
        list.addEventListener("click", (event) => { if (event.target.closest("a") && !event.ctrlKey && !event.metaKey) { show(false); input.blur(); } });
        document.addEventListener("pointerdown", (event) => { if (!form.contains(event.target)) show(false); });
        form.addEventListener("focusout", (event) => { if (event.relatedTarget && !form.contains(event.relatedTarget)) show(false); });
        addEventListener("pageshow", (event) => { if (event.persisted) { input.value = ""; show(false); } });

        // Alt + Q, as in Excel. A sheet in full screen covers the box, so there it does nothing.
        addEventListener("keydown", (event) => {
            if (!event.altKey || event.ctrlKey || event.metaKey || event.code !== "KeyQ" || document.querySelector(".xl-full")) return;
            event.preventDefault();
            event.stopPropagation();
            input.scrollIntoView({ block: "center" });
            input.focus({ preventScroll: true });
            input.select();
        }, true);
    });
})();

// On a wide screen, the list of contents stays open beside the text.
{
    const contents = document.querySelector(".toc");
    if (contents && matchMedia("(min-width: 80rem)").matches) contents.open = true;
}
