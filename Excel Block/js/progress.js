// Saves the progress of the learner in this browser. Nothing is sent anywhere.
//
//     { version: 1, lessons: { "Lookups": { solved: [1, 2, 4], done: true } } }
//
// Lessons are saved by name, not by number, so that progress survives when lessons move.
const Progress = (() => {
    const KEY = "learn-excel-progress";
    const listeners = [];
    let memory = { version: 1, lessons: {} };
    let kept = true; // false when the browser does not allow saving

    // Keep only what has the right form. The data may come from a file, or from somebody who edited it.
    function clean(data) {
        const lessons = {};
        if (data && typeof data.lessons === "object" && data.lessons) {
            for (const [id, entry] of Object.entries(data.lessons)) {
                const solved = Array.isArray(entry?.solved) ? [...new Set(entry.solved)].filter((task) => Number.isInteger(task) && task > 0).sort((a, b) => a - b) : [];
                const done = entry?.done === true;
                if (/^[A-Za-z0-9-]+$/.test(id) && (done || solved.length)) lessons[id] = { solved, done };
            }
        }
        return { version: 1, lessons };
    }

    function read() {
        if (!kept) return memory;
        try {
            const text = localStorage.getItem(KEY);
            memory = clean(text ? JSON.parse(text) : null);
        } catch (problem) {
            if (problem instanceof SyntaxError) memory = clean(null); // damaged data: begin again
            else kept = false;
        }
        return memory;
    }

    // Read again before each change: the course may be open in a second tab.
    function change(edit) {
        const data = read();
        edit(data.lessons);
        memory = clean(data);
        try {
            localStorage.setItem(KEY, JSON.stringify(memory));
        } catch {
            kept = false; // progress still works until the page is closed
        }
        tell();
    }
    const tell = () => listeners.forEach((listener) => listener());

    const api = {
        clean,
        change,
        lesson: (id) => read().lessons[id] ?? { solved: [], done: false },
        all: () => read().lessons,
        canSave: () => (read(), kept),
        setDone: (id, done) => change((lessons) => { lessons[id] = { solved: lessons[id]?.solved ?? [], done }; }),
        onChange: (listener) => listeners.push(listener),

        // Every kind of task calls this when the answer is right.
        solve(figure) {
            figure.classList.add("solved");
            const id = document.querySelector("main").dataset.lessonId;
            const task = Number(figure.dataset.task);
            if (id && task) change((lessons) => { lessons[id] = { done: lessons[id]?.done ?? false, solved: [...(lessons[id]?.solved ?? []), task] }; });
        },
    };

    // Another tab changed something, or the Back button showed an old copy of the page.
    addEventListener("storage", (event) => { if (event.key === KEY || event.key === null) tell(); });
    addEventListener("pageshow", (event) => { if (event.persisted) tell(); });
    return api;
})();

// A lesson page: the solved tasks at the top, and the button at the end
document.addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main");
    const { lessonId: id, kind } = main.dataset; // kind: lesson, checkpoint or practice
    if (!id) return;
    const make = (tag, props = {}, ...children) => {
        const element = Object.assign(document.createElement(tag), props);
        element.append(...children);
        return element;
    };

    const tasks = [...document.querySelectorAll("figure")].filter((figure) => /^Task\b/.test(figure.querySelector("figcaption")?.textContent ?? ""));
    tasks.forEach((figure, i) => {
        figure.dataset.task = i + 1;
        figure.id = `task-${i + 1}`;
    });

    const line = make("p", { className: "tasks" });
    main.querySelector(".lead").after(line);
    const home = document.querySelector(".course a").getAttribute("href");
    const text = make("p");
    text.setAttribute("role", "status");
    const button = make("button", { type: "button" });
    main.append(make("section", { className: "finish" }, text, button));

    function show() {
        const { solved, done } = Progress.lesson(id);
        const open = tasks.filter((figure) => !solved.includes(Number(figure.dataset.task)));
        for (const figure of tasks) figure.classList.toggle("solved", !open.includes(figure));

        const count = `${tasks.length - open.length} of ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} solved`;
        line.replaceChildren(make("strong", { textContent: done ? `${kind[0].toUpperCase()}${kind.slice(1)} done, ${count}` : count }));
        if (open.length) line.append(" ", make("a", { href: `#${open[0].id}`, textContent: tasks.length === 1 ? "Go to the task" : `Go to task ${open[0].dataset.task}` }));

        text.textContent = [
            done ? `This ${kind} is done.` : open.length ? `You have solved ${tasks.length - open.length} of ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}.` : tasks.length === 1 ? "You have solved the task." : "You have solved all tasks.",
            !Progress.canSave() ? "Your browser does not allow saving, so this is lost when you close the page." : done || tasks.length > open.length ? "It is saved only in this browser." : "",
        ].filter(Boolean).join(" ");
        if (Progress.canSave() && (done || tasks.length > open.length)) text.append(" ", make("a", { href: `${home}#keep`, textContent: "Back up or move it" }));
        button.textContent = done ? "Mark as not done" : "Mark as done";
        button.classList.toggle("quiet", done);

        const lessons = Progress.all();
        for (const link of document.querySelectorAll(".menu a")) {
            link.classList.toggle("done", Boolean(lessons[link.getAttribute("href").match(/\d+-([^/]+)\//)?.[1]]?.done));
        }
    }
    button.addEventListener("click", () => Progress.setDone(id, !Progress.lesson(id).done));
    Progress.onChange(show);
    show();
});
