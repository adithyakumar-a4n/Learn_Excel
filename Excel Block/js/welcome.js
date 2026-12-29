// The greeting and the quote at the top of the home page, which looks like a sheet of Excel.
// The name stays in this browser. Nothing is sent anywhere.
const Welcome = (() => {
    const NAME = "learn-excel-name";
    const ORDER = "learn-excel-quotes";
    const get = (id) => document.getElementById(id);
    const [title, hint] = [get("title"), get("name-hint")];
    let name = "";
    let kept = true; // false when the browser does not allow saving

    const read = (key) => {
        try {
            return localStorage.getItem(key);
        } catch {
            kept = false;
            return null;
        }
    };
    const write = (key, value) => {
        try {
            if (value) localStorage.setItem(key, value);
            else localStorage.removeItem(key);
        } catch {
            kept = false;
        }
    };
    const clean = (text) => (typeof text === "string" ? text.replace(/\s+/g, " ").trim().slice(0, 30).trim() : "");

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning," : hour < 17 ? "Good afternoon," : "Good evening,";
    // The same greeting as a formula of Excel, for the formula bar.
    const GREETING = '=IF(HOUR(NOW())<12,"Good morning,",IF(HOUR(NOW())<17,"Good afternoon,","Good evening,"))';
    const make = (tag, props = {}, ...children) => {
        const element = Object.assign(document.createElement(tag), props);
        element.append(...children);
        return element;
    };
    const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

    // The name is a cell of the heading. While you type, it looks like a cell of Excel; after Enter, it is part of the text.
    const input = make("input", { type: "text", id: "name", placeholder: "Your name", maxLength: 30, autocomplete: "given-name", spellcheck: false, enterKeyHint: "done" });
    input.setAttribute("aria-label", "Your name");
    input.setAttribute("aria-describedby", "name-hint");
    const enter = make("button", { type: "button", title: "Save name", innerHTML: icon("M5 13l5 5L20 6") });
    enter.setAttribute("aria-label", "Save name");
    const cell = make("span", { className: "cell" }, input, enter);
    const text = make("span");
    const change = make("button", { type: "button", title: "Change name", innerHTML: icon("M4 20l1-5L16 4l4 4L9 19z") });
    change.setAttribute("aria-label", "Change name");
    const result = make("span", { className: "name" }, text, " ", change);
    title.replaceChildren(make("span", { className: "greeting" }, greeting), " ", make("span", { className: "active-cell" }, cell, result));
    title.querySelector(".greeting").dataset.cell = "greeting";
    title.querySelector(".active-cell").dataset.cell = "name";
    let editing = false;

    // A click on a cell selects it. The formula bar then shows what is behind the text, as in Excel.
    const sheet = get("page-sheet");
    const frame = get("selection");
    const behind = {
        greeting: () => GREETING,
        name: () => (editing ? input.value : name),
        progress: () => (name && get("so-far").dataset.formula) || (name ? get("so-far") : get("about")).textContent,
        quote: () => "=INDEX(Quotes,RANDBETWEEN(1,ROWS(Quotes)))",
    };
    const inSheet = (selector) => [...sheet.querySelectorAll(selector)].filter((head) => head.offsetWidth).map((head) => ({ head, box: head.getBoundingClientRect() }));
    let blank = null; // the letter and the number of an empty cell, when one is selected

    // Finds the selected cells on the grid, so that this works for each screen size.
    function place() {
        const [cols, rows] = [inSheet(".col"), inSheet(".row")];
        const cell = sheet.querySelector(`[data-cell="${sheet.dataset.at}"]`)?.getBoundingClientRect();
        const chosen = (heads, start, end, name) => heads.filter(({ head, box }) => {
            const middle = (box[start] + box[end]) / 2;
            const on = cell ? middle > cell[start] && middle < cell[end] : head.textContent === name;
            head.classList.toggle("on", on);
            return on;
        });
        const across = chosen(cols, "left", "right", blank?.letter);
        const down = chosen(rows, "top", "bottom", blank?.number);
        if (!across.length || !down.length) return;
        get("name-box").textContent = across[0].head.textContent + down[0].head.textContent;
        const outer = sheet.getBoundingClientRect();
        const [left, top] = [across[0].box.left, down[0].box.top];
        Object.assign(frame.style, {
            left: `${left - outer.left}px`,
            top: `${top - outer.top}px`,
            width: `${Math.min(across.at(-1).box.right, outer.right - 6) - left}px`,
            height: `${down.at(-1).box.bottom - top}px`,
        });
    }
    function showBehind() {
        const at = sheet.dataset.at;
        get("typed").textContent = behind[at] ? behind[at]() : sheet.querySelector(`[data-cell="${at}"]`)?.dataset.formula ?? "";
        place();
    }
    const watch = new ResizeObserver(place); // the cells move when the window or a quote gets larger
    for (const cell of [sheet, ...sheet.querySelectorAll("[data-cell]")]) watch.observe(cell);

    function select(at, empty = null) {
        if (at === sheet.dataset.at && empty?.letter === blank?.letter && empty?.number === blank?.number) return;
        const from = frame.getBoundingClientRect();
        sheet.dataset.at = at;
        blank = empty;
        showBehind();
        get("typed").scrollLeft = 0;
        if (at !== "name") get("tip").hidden = true;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const to = frame.getBoundingClientRect(); // the frame slides from the old cell to the new one
        const start = { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)`, width: `${from.width}px`, height: `${from.height}px` };
        frame.animate([start, { transform: "none", width: `${to.width}px`, height: `${to.height}px` }], { duration: 160, easing: "ease-out" });
    }
    const selectCell = (event) => {
        const at = event.target.closest("[data-cell]")?.dataset.cell;
        if (at) return select(at);
        if (event.type !== "click" || event.target.closest("a, button")) return;
        const col = inSheet(".col").find(({ box }) => event.clientX >= box.left && event.clientX < box.right);
        const row = inSheet(".row").find(({ box }) => event.clientY >= box.top && event.clientY < box.bottom);
        if (col && row) select("blank", { letter: col.head.textContent, number: row.head.textContent });
    };
    sheet.addEventListener("click", selectCell);
    sheet.addEventListener("focusin", selectCell);

    function show(edit = !name) {
        editing = edit;
        cell.hidden = !edit;
        result.hidden = edit;
        text.textContent = name;
        input.value = name;
        input.size = Math.max(name.length, 9);
        enter.hidden = !name;
        hint.textContent = !edit ? "" : name ? "Press Enter to save. Leave it empty to remove your name." : "Type your name and press Enter. It stays in this browser.";
        get("about").hidden = Boolean(name); // who gave a name knows the course
        showBehind();
        document.dispatchEvent(new Event("namechange"));
    }
    function setName(value) {
        name = clean(value);
        write(NAME, name);
        show();
    }
    function save() {
        const before = name;
        setName(input.value);
        if (!name) return;
        if (!kept) hint.textContent = "Your browser does not allow saving, so your name is lost when you close the page.";
        if (name === before) return;
        const active = title.querySelector(".active-cell");
        active.classList.remove("entered");
        void active.offsetWidth; // so that the light appears again for the next name
        active.classList.add("entered");
    }
    input.addEventListener("input", () => {
        input.size = Math.max(input.value.length, 9);
        showBehind(); // like the formula bar of Excel, which shows what you type
        enter.hidden = !clean(input.value);
    });
    input.addEventListener("keydown", (event) => {
        if (event.isComposing || !["Enter", "Escape"].includes(event.key)) return;
        event.preventDefault();
        if (event.key === "Enter") save();
        else show();
        if (name) change.focus();
    });
    input.addEventListener("blur", () => { // like Excel, a click somewhere else enters the value
        if (!editing) return;
        if (clean(input.value)) save();
        else show();
    });
    title.addEventListener("click", (event) => { // anywhere in the empty cell starts typing
        if (editing && event.target.closest(".active-cell")) input.focus();
    });
    enter.addEventListener("pointerdown", (event) => event.preventDefault()); // the cell keeps the focus until the click
    enter.addEventListener("click", () => {
        save();
        if (name) change.focus();
    });
    const edit = () => {
        show(true);
        input.focus();
        input.select();
    };
    change.addEventListener("click", edit);
    title.addEventListener("dblclick", (event) => { // as in Excel, a double-click edits the cell
        if (!editing && event.target.closest(".active-cell")) edit();
    });
    addEventListener("storage", (event) => { // another tab changed the name
        if (event.key !== NAME && event.key !== null) return;
        name = clean(read(NAME));
        show();
    });

    // A new quote for each visit. The quotes are shuffled like cards, so none comes back before all were shown.
    function nextQuote() {
        let cards = [];
        let last = -1;
        try {
            const saved = JSON.parse(read(ORDER));
            if (saved?.count === QUOTES.length && Array.isArray(saved.cards)) {
                cards = saved.cards.filter((card) => Number.isInteger(card) && card >= 0 && card < QUOTES.length);
                last = saved.last;
            }
        } catch {
            // The saved order is damaged: shuffle again.
        }
        if (!cards.length) {
            cards = QUOTES.map((_, i) => i).filter((i) => i !== last);
            for (let i = cards.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [cards[i], cards[j]] = [cards[j], cards[i]];
            }
        }
        const card = cards.pop();
        write(ORDER, JSON.stringify({ count: QUOTES.length, last: card, cards }));
        return QUOTES[card];
    }
    function showQuote() {
        const [words, who, work] = nextQuote();
        get("quote-words").textContent = `“${words}”`;
        get("quote-who").textContent = who;
        get("quote-work").textContent = work ? `, ${work}` : "";
    }
    showQuote();
    get("new-quote").addEventListener("click", showQuote);

    name = clean(read(NAME));
    show();
    get("quote").hidden = false;
    return { clean, setName, showBehind, name: () => name };
})();
