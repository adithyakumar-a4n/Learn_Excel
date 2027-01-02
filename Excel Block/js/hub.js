document.addEventListener("DOMContentLoaded", () => {
    // Playground: other sets of data to begin with. Each idea has a free place in the sheet.
    const DATA = {
        "Toy shop": { ideas: { G2: "=SUM(E2:E6)", G4: '=SUMIF(B2:B6,"Delhi",E2:E6)', A9: "=SORT(A2:C6,3,-1)" } }, // its table is in the page
        "Class marks": {
            rows: ["Roll no.|Maths|Science|English|Average", "1|78|85|69|=AVERAGE(B2:D2)", "2|45|52|60|=AVERAGE(B3:D3)", "3|91|88|94|=AVERAGE(B4:D4)", "4|33|47|51|=AVERAGE(B5:D5)", "5|66|71|58|=AVERAGE(B6:D6)"],
            formats: { 5: "0.0" },
            ideas: { G2: '=IF(E2>=50,"Pass","Repeat")', G4: "=MAX(B2:B6)", G6: "=XLOOKUP(3,A2:A6,E2:E6)" },
        },
        "Monthly expenses": {
            rows: ["Date|Category|Amount", "1|Food|450", "3|Travel|120", "7|Food|380", "12|Books|650", "18|Travel|90", "25|Food|520"],
            formats: { 3: "₹#,##0" },
            ideas: { E2: '=SUMIF(B2:B7,"Food",C2:C7)', G2: "=UNIQUE(B2:B7)", A10: "=FILTER(A2:C7,C2:C7>400)" },
        },
        "Empty sheet": { rows: [], formats: {}, ideas: { B2: "=2+3*4", B4: '="Hello "&"Excel"', B6: "=SEQUENCE(5)" } },
    };
    const playground = document.querySelector(".playground .xl").sheet;
    const choice = document.querySelector("#data");
    const ideas = document.querySelector("#ideas");
    const [firstStart, firstLooks] = [playground.start, playground.startLooks];

    function showIdeas() {
        ideas.replaceChildren("Put a formula in the sheet:", ...Object.entries(DATA[choice.value].ideas).map(([place, input]) => {
            const button = Object.assign(document.createElement("button"), { type: "button", textContent: input });
            button.addEventListener("click", () => {
                const { r, c } = Engine.fromA1(place);
                playground.stopEditing();
                playground.change([{ r, c, input }]);
                playground.select(r, c);
                if (!playground.message.textContent) playground.say(`The formula is in ${place}. Change a value, and watch the result.`);
            });
            return button;
        }));
    }

    for (const name of Object.keys(DATA)) choice.append(new Option(name, name));
    document.querySelector("#data-choice").hidden = false;
    choice.addEventListener("change", () => {
        const data = DATA[choice.value];
        if (data.rows) {
            const cells = data.rows.flatMap((row, r) => row.split("|").map((input, c) => ({
                r: r + 1, c: c + 1, input, bold: r === 0, format: r ? data.formats[c + 1] ?? "" : "",
            })));
            playground.load([{ name: "Sheet1", rows: 14, cols: 8, cells }]);
        } else {
            [playground.start, playground.startLooks] = [firstStart, firstLooks];
        }
        playground.reset();
        showIdeas();
    });
    showIdeas();

    // Progress: finished lessons and solved tasks. progress.js keeps them in this browser.
    const items = [...document.querySelectorAll("[data-lesson]")];
    const others = [...document.querySelectorAll("[data-id]:not([data-lesson])")]; // checkpoints and interview practice
    const stages = [...document.querySelectorAll(".stage")];
    const parts = [...document.querySelectorAll(".part")]; // one for each stage
    parts.forEach((part, i) => part.querySelector("a").addEventListener("click", (event) => {
        if (stages[i].hidden) event.preventDefault(); // this part has no lessons for the chosen goal
        else stages[i].open = true;
    }));
    const start = document.querySelector("#start");
    const nextNote = document.createElement("span");
    nextNote.className = "next-note";
    nextNote.textContent = "Next lesson";
    const isDone = (item) => Progress.lesson(item.dataset.id).done;
    const lessonCount = (count) => `${count} ${count === 1 ? "lesson" : "lessons"}`;

    // The first version of the course saved only the numbers of finished lessons.
    try {
        const old = JSON.parse(localStorage.getItem("learn-excel-lessons"));
        if (Array.isArray(old)) {
            for (const item of items) if (old.includes(item.dataset.lesson)) Progress.setDone(item.dataset.id, true);
            if (Progress.canSave()) localStorage.removeItem("learn-excel-lessons");
        }
    } catch {
        // Storage is blocked, or the old list is damaged.
    }

    // A learning path shows only its own lessons. “All lessons” brings the others back.
    const path = document.querySelector("#path");
    const PATH_KEY = "learn-excel-path";
    const onPath = (item) => !path.value || path.value.split(" ").includes(item.dataset.lesson);
    try {
        const saved = localStorage.getItem(PATH_KEY);
        const option = [...path.options].find(({ text }) => text === saved);
        if (option) option.selected = true;
    } catch {
        // No saved path.
    }
    // A locked goal shows its name instead of the list, so that nobody changes it by accident.
    const LOCK_KEY = "learn-excel-path-locked";
    const [help, lock, finder, lockedGoal] = ["#help", "#lock", "#finder", "#locked-goal"].map((id) => document.querySelector(id));
    let locked = false;
    try {
        locked = Boolean(path.value) && localStorage.getItem(LOCK_KEY) === "yes";
    } catch {
        // The goal is not locked.
    }
    function setLock(value) {
        locked = value;
        try {
            if (locked) localStorage.setItem(LOCK_KEY, "yes");
            else localStorage.removeItem(LOCK_KEY);
        } catch {
            // The lock still works until the page is closed.
        }
        showPath();
    }
    function openFinder(open) {
        finder.hidden = !open;
        help.setAttribute("aria-expanded", String(open));
        help.textContent = open ? "Close the list" : "Help me choose";
    }
    help.addEventListener("click", () => openFinder(finder.hidden));
    lock.addEventListener("click", () => {
        setLock(!locked);
        openFinder(false);
        (locked ? lock : path).focus();
    });
    for (const button of finder.querySelectorAll("button")) button.addEventListener("click", () => {
        [...path.options].find((option) => (option.value ? option.text : "") === button.dataset.goal).selected = true;
        path.dispatchEvent(new Event("change"));
        openFinder(false);
        (path.value ? lock : help).focus();
        if (path.value) return;
        const about = document.querySelector("#path-about");
        about.textContent = "Begin with lessons 0 to 10. They belong to every goal, so you can decide later and lose nothing.";
        about.hidden = false;
    });

    function showPath() {
        const about = document.querySelector("#path-about");
        const count = items.filter(onPath).length;
        about.textContent = path.value ? `${path.selectedOptions[0].dataset.about} ${items.length - count} other lessons are hidden.` : "";
        about.hidden = !path.value;
        path.hidden = help.hidden = locked;
        lockedGoal.hidden = !locked;
        lockedGoal.textContent = path.selectedOptions[0].text;
        lock.hidden = !path.value;
        lock.textContent = locked ? "Change goal" : "Lock this goal";
        items.forEach((item) => { item.hidden = !onPath(item); });
        stages.forEach((stage) => { stage.hidden = !stage.querySelector("[data-lesson]:not([hidden])"); });
    }
    path.addEventListener("change", () => {
        try {
            localStorage.setItem(PATH_KEY, path.selectedOptions[0].text);
        } catch {
            // The path still works until the page is closed.
        }
        showPath();
        update();
        openCurrent();
    });
    document.querySelector("#path-choice").hidden = false;

    const findNext = () => items.find((item) => !isDone(item) && onPath(item));

    function update() {
        for (const item of [...items, ...others]) {
            const { done, solved } = Progress.lesson(item.dataset.id);
            item.classList.toggle("done", done);
            if (item.dataset.lesson) item.querySelector("input").checked = done;
            const tasks = Number(item.dataset.tasks);
            const count = solved.filter((task) => task <= tasks).length;
            item.querySelector(".solved-tasks").textContent = count ? `${count} of ${tasks} ${tasks === 1 ? "task" : "tasks"} solved` : "";
        }

        const wanted = items.filter(onPath);
        const count = wanted.filter(isDone).length;
        document.querySelector("#progress-text").textContent = `${count} of ${wanted.length} done`;
        document.querySelector("#bar").max = wanted.length;
        document.querySelector("#bar").value = count;
        const empty = Object.keys(Progress.all()).length === 0;
        document.querySelector("#reset").hidden = empty;
        document.querySelector("#save").disabled = empty;

        for (const stage of stages) {
            const inside = [...stage.querySelectorAll("[data-lesson]")].filter(onPath);
            const ready = inside.filter(isDone).length;
            stage.querySelector(".count").textContent = `${ready} of ${inside.length} done`;

            // The same part as a cell at the top of the page
            const part = parts[stages.indexOf(stage)];
            const title = stage.querySelector("h3").textContent;
            part.querySelector(".part-count").textContent = !inside.length ? "Not needed for your goal" : ready ? `${ready} of ${inside.length} done` : lessonCount(inside.length);
            part.querySelector("i").style.width = `${inside.length ? (100 * ready) / inside.length : 0}%`;
            part.dataset.formula = `=SUMIFS(Lessons[Done],Lessons[Part],"${title}")&" of "&COUNTIFS(Lessons[Part],"${title}")&" done"`;
        }

        const next = findNext();
        items.forEach((item) => item.classList.toggle("next", item === next));
        for (const item of items) { // the small cells in row 3, which need a tall screen
            const small = document.querySelector(`[data-cell-of="${item.dataset.lesson}"]`);
            small.hidden = !onPath(item);
            small.classList.toggle("done", isDone(item));
            small.classList.toggle("next", item === next);
        }
        if (next) next.append(nextNote);
        else nextNote.remove();

        // The line below the name: how far this learner is, and what comes next.
        const soFar = document.querySelector("#so-far");
        soFar.hidden = !Welcome.name();
        const bar = document.querySelector("#data-bar");
        bar.hidden = soFar.hidden || count === 0;
        bar.firstChild.style.width = `${(100 * count) / wanted.length}%`;
        soFar.dataset.formula = "";
        if (count === 0) soFar.textContent = `Your first lesson is ${wanted[0].querySelector("a").textContent}. You need no experience.`;
        else if (next) {
            const solved = Object.values(Progress.all()).reduce((sum, entry) => sum + entry.solved.length, 0);
            soFar.textContent = `You have finished ${count} of ${lessonCount(wanted.length)}${solved ? ` and solved ${solved} ${solved === 1 ? "task" : "tasks"}` : ""}.`;
            soFar.dataset.formula = `="You have finished "&SUM(Lessons[Done])&" of "&ROWS(Lessons)&" lessons${solved ? ' and solved "&SUM(Lessons[Tasks])&" tasks."' : '."'}`;
        }
        else soFar.textContent = `You have finished ${wanted.length === 1 ? "your lesson" : `all ${wanted.length} lessons`}. Now show what you can do.`;

        if (count > 0 && next) {
            const link = next.querySelector("a");
            start.href = link.href;
            start.textContent = `Continue with ${link.textContent}`;
        } else if (count > 0) {
            start.href = "Excel%20Block/51-Projects/index.html";
            start.textContent = "All done. Choose a project";
        } else {
            start.href = wanted[0].querySelector("a").href;
            start.textContent = `Start with lesson ${wanted[0].dataset.lesson}`;
        }
        Welcome.showBehind();
    }

    function openCurrent() {
        const current = (findNext() ?? items.find(onPath)).closest(".stage");
        for (const stage of stages) stage.open = stage === current;
    }

    for (const item of items) {
        const label = document.createElement("label");
        const box = document.createElement("input");
        const hint = document.createElement("span");
        box.type = "checkbox";
        hint.className = "visually-hidden";
        hint.textContent = `: ${item.querySelector("a").textContent}`;
        label.append(box, " Done", hint);
        box.addEventListener("change", () => Progress.setDone(item.dataset.id, box.checked));
        item.append(label);
    }
    for (const item of [...items, ...others]) item.querySelector("p").append(" ", Object.assign(document.createElement("strong"), { className: "solved-tasks" }));

    // Save the progress as a file, and load it on another device.
    const result = document.querySelector("#keep-result");
    const picker = document.querySelector("#file");
    if (!Progress.canSave()) document.querySelector("#keep-text").textContent = "Your browser does not allow saving. Save your progress as a file before you close the page.";
    if (!Progress.canSave()) document.querySelector("#saved-where").firstChild.textContent = "Your browser does not allow saving. ";
    document.querySelector("#save").addEventListener("click", () => {
        const data = { course: "learn-excel", version: 1, goal: path.value ? path.selectedOptions[0].text : "", lessons: Progress.all() };
        if (Welcome.name()) data.name = Welcome.name();
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
        Object.assign(document.createElement("a"), { href: url, download: "learn-excel-progress.json" }).click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        result.textContent = "Saved as learn-excel-progress.json. On the other device, open this page and choose Load my progress.";
    });
    document.querySelector("#load").addEventListener("click", () => picker.click());
    picker.addEventListener("change", async () => {
        const [file] = picker.files;
        if (!file) return;
        let data = null;
        try {
            if (file.size < 1e6) data = JSON.parse(await file.text());
        } catch {
            // Not a progress file. The message below says so.
        }
        picker.value = ""; // the same file can be chosen again
        if (data?.course !== "learn-excel" || data.version !== 1) {
            result.textContent = "This is not a progress file of Learn Excel. Choose the file learn-excel-progress.json.";
            return;
        }
        // Add the file to the progress that is here already, so that nothing gets lost.
        const known = new Set([...items, ...others].map((item) => item.dataset.id));
        const loaded = Object.entries(Progress.clean(data).lessons).filter(([id]) => known.has(id));
        Progress.change((lessons) => {
            for (const [id, { solved, done }] of loaded) {
                const here = lessons[id] ?? { solved: [], done: false };
                lessons[id] = { solved: [...here.solved, ...solved], done: here.done || done };
            }
        });
        if (!Welcome.name() && Welcome.clean(data.name)) Welcome.setName(data.name);
        const goal = [...path.options].find(({ text }) => text === data.goal);
        if (goal && !path.value) {
            goal.selected = true;
            path.dispatchEvent(new Event("change"));
            setLock(true);
        }
        openCurrent();
        const [finished, tasks] = [loaded.filter(([id, entry]) => entry.done && items.some((item) => item.dataset.id === id)).length, loaded.reduce((sum, [, { solved }]) => sum + solved.length, 0)];
        result.textContent = `Loaded ${lessonCount(finished)} done and ${tasks} solved ${tasks === 1 ? "task" : "tasks"}. Your progress from before is still here too.`;
    });
    document.querySelector("#keep").hidden = false;

    document.querySelector("#reset").addEventListener("click", () => {
        if (!confirm("Clear all finished lessons and solved tasks? You cannot undo this. To keep a copy, choose Cancel and save your progress first.")) return;
        Progress.change((lessons) => { for (const id of Object.keys(lessons)) delete lessons[id]; });
        result.textContent = "";
        start.focus();
    });

    document.querySelector("#progress").hidden = false;
    Progress.onChange(update);
    document.addEventListener("namechange", update);
    showPath();
    update();

    // Open only the part with the next lesson, so that nobody has to search for it.
    openCurrent();

    // The page got shorter while the browser was already on its way to this box, so correct the place.
    if (location.hash === "#keep") addEventListener("load", () => setTimeout(() => document.querySelector("#keep").scrollIntoView({ behavior: "instant" })));
});
