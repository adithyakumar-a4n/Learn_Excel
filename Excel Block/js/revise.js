// The revision page: search the topics of all lessons, or answer ten questions.
document.addEventListener("DOMContentLoaded", () => {
    "use strict";
    const { TOPICS, TERMS } = globalThis;
    const make = (tag, props = {}, ...children) => {
        const element = Object.assign(document.createElement(tag), props);
        element.append(...children);
        return element;
    };

    const search = document.querySelector("#search");
    const results = document.querySelector("#results");
    const found = document.querySelector("#found");
    function find() {
        const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
        results.replaceChildren();
        found.textContent = "";
        if (!words.length) return;
        const list = TOPICS.map((topic) => {
            const all = `${topic.title} ${topic.words} ${topic.recap.replace(/<[^>]+>/g, " ")}`.toLowerCase();
            const sections = topic.sections.filter(([title]) => words.some((word) => title.toLowerCase().includes(word)));
            const functions = topic.words.toLowerCase().split(" ");
            const score = words.reduce((sum, word) => sum + (topic.title.toLowerCase().includes(word) ? 4 : 0) + (functions.includes(word) ? 2 : 0) + sections.length + (all.includes(word) ? 1 : 0), 0);
            const fits = words.every((word) => all.includes(word) || sections.some(([title]) => title.toLowerCase().includes(word)));
            return { topic, sections, score, fits };
        }).filter(({ fits }) => fits).sort((a, b) => b.score - a.score);
        const terms = TERMS.filter(([name]) => words.every((word) => name.toLowerCase().includes(word)));
        const count = (number, word) => `${number} ${word}${number === 1 ? "" : "s"}`;
        found.textContent = [terms.length && count(terms.length, "business term"), list.length && count(list.length, "lesson")].filter(Boolean).join(", ") || "Nothing found. Try a shorter word.";
        if (terms.length) results.append(make("article", { className: "result" },
            make("h3", {}, make("a", { href: `business-terms.html#${terms[0][2]}`, textContent: "Business terms" })),
            make("ul", {}, ...terms.slice(0, 6).map(([name, meaning, id]) => make("li", {}, make("a", { href: `business-terms.html#${id}`, textContent: name }), `: ${meaning}`)))));
        for (const { topic, sections } of list) {
            const box = make("article", { className: "result" },
                make("h3", {}, make("a", { href: topic.href, textContent: `${topic.lesson}. ${topic.title}` })));
            const recap = make("div");
            recap.innerHTML = topic.recap; // made by the build script from the lessons
            box.append(recap);
            if (sections.length) box.append(make("p", {}, "Go to: ", ...sections.slice(0, 6).flatMap(([title, id], i) => [i ? ", " : "", make("a", { href: `${topic.href}#${id}`, textContent: title })])));
            results.append(box);
        }
    }
    search.addEventListener("input", find);

    const part = document.querySelector("#part");
    part.append(new Option("all lessons", ""));
    for (const name of new Set(TOPICS.map((topic) => topic.part))) part.append(new Option(name, name));
    const card = document.querySelector("#card");
    const begin = document.querySelector("#begin");
    let questions = [];
    let known = 0;
    let at = 0;
    const again = [];

    function show() {
        if (at === questions.length) {
            const lessons = [...new Map(again.map((topic) => [topic.href, topic])).values()];
            card.replaceChildren(make("p", {}, make("strong", { textContent: `You knew ${known} of ${questions.length}.` })));
            if (lessons.length) card.append(make("p", { textContent: "Look at these lessons again:" }), make("ul", {}, ...lessons.map((topic) => make("li", {}, make("a", { href: topic.href, textContent: topic.title })))));
            begin.focus();
            return;
        }
        const { topic, question, answer } = questions[at];
        const text = make("p", { className: "question" });
        text.innerHTML = question;
        const solution = make("div", { hidden: true });
        solution.innerHTML = `<p>${answer}</p>`;
        const next = (good) => () => {
            if (good) known += 1;
            else again.push(topic);
            at += 1;
            show();
            card.querySelector("button")?.focus();
        };
        const yes = make("button", { type: "button", textContent: "I knew it" });
        const no = make("button", { type: "button", textContent: "Not yet" });
        yes.addEventListener("click", next(true));
        no.addEventListener("click", next(false));
        solution.append(make("p", { className: "run" }, yes, no, make("a", { href: topic.href, textContent: `Lesson: ${topic.title}` })));
        const open = make("button", { type: "button", textContent: "Show the answer" });
        open.addEventListener("click", () => {
            solution.hidden = false;
            open.hidden = true;
            yes.focus();
        });
        card.replaceChildren(make("p", { className: "label", textContent: `Question ${at + 1} of ${questions.length}` }), text, make("p", { className: "run" }, open), solution);
    }
    begin.addEventListener("click", () => {
        const all = TOPICS.filter((topic) => !part.value || topic.part === part.value).flatMap((topic) => topic.quiz.map(([question, answer]) => ({ topic, question, answer })));
        for (let i = all.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [all[i], all[j]] = [all[j], all[i]];
        }
        questions = all.slice(0, 10);
        [known, at, again.length] = [0, 0, 0];
        show();
    });
});
