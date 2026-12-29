// Small helpers of the lessons: steps to click through, quick questions, and answers to compare.
// Without JavaScript, all steps and answers are simply visible.
document.addEventListener("DOMContentLoaded", () => {
    "use strict";
    const { make, button } = globalThis.Sheet;

    // Steps: the list on one side, the state after the chosen step on the other.
    for (const box of document.querySelectorAll(".walk")) {
        const steps = [...box.querySelectorAll(".walk-steps > li")];
        const lines = [...box.querySelectorAll(".walk-code > span")];
        const stage = make("div", { className: "walk-stage" });
        const count = make("span");
        const names = steps.map((step, i) => button(step.querySelector("strong").textContent, () => show(i)));
        const states = steps.map((step) => step.querySelector(".walk-state"));
        let now = 0;
        const back = button("Back", () => show(now - 1));
        const next = button("Next step", () => show(now + 1));
        function show(i) {
            now = i;
            names.forEach((name, n) => name.setAttribute("aria-pressed", String(n === i)));
            stage.replaceChildren(states[i]);
            const marked = (steps[i].dataset.lines ?? "").split(",").filter(Boolean).flatMap((part) => {
                const [from, to = from] = part.split("-").map(Number);
                return Array.from({ length: to - from + 1 }, (_, n) => from + n);
            });
            lines.forEach((line, n) => line.classList.toggle("now", marked.includes(n + 1)));
            back.disabled = i === 0;
            next.disabled = i === steps.length - 1;
            count.textContent = `${i + 1} of ${steps.length}`;
        }
        steps.forEach((step, i) => step.replaceChildren(names[i]));
        stage.setAttribute("aria-live", "polite");
        box.querySelector(".walk-steps").after(stage);
        box.append(make("div", { className: "run" }, next, back, count));
        box.classList.add("ready");
        show(0);
    }

    // Questions with one right answer. Every answer explains itself.
    for (const box of document.querySelectorAll(".choice")) {
        const result = make("p", { className: "xl-message" });
        result.setAttribute("role", "status");
        const items = [...box.querySelectorAll("li")];
        items.forEach((item) => {
            const why = item.querySelector(".why");
            why.remove();
            const right = item.hasAttribute("data-right");
            const pick = button("", () => {
                items.forEach((other) => other.classList.toggle("picked", other === item));
                result.textContent = `${right ? "Yes. " : "Not quite. "}${why.textContent}`;
                result.className = `xl-message ${right ? "right" : "wrong"}`;
            });
            pick.append(...item.childNodes);
            item.replaceChildren(pick);
        });
        box.append(result);
        box.classList.add("ready");
    }

    // Projects: compare your own results.
    for (const box of document.querySelectorAll(".checkpoints")) {
        const inputs = [...box.querySelectorAll("input")];
        const result = make("p", { className: "xl-message" });
        result.setAttribute("role", "status");
        const check = button("Check my results", () => {
            let right = 0;
            for (const input of inputs) {
                const { answer, text } = input.dataset;
                const mine = input.value.trim();
                const number = globalThis.Engine.parts.readNumber(mine.replace(/^₹/, ""));
                const wanted = Number(answer);
                const good = text === undefined ? number !== null && Math.abs(number - wanted) <= Math.max(Math.abs(wanted) * 0.001, Number(input.dataset.near ?? 0.006))
                    : mine.toLowerCase() === text.toLowerCase();
                input.classList.toggle("good", good);
                input.classList.toggle("bad", !good && mine !== "");
                input.setAttribute("aria-invalid", String(!good && mine !== ""));
                if (good) right += 1;
            }
            result.textContent = right === inputs.length ? "All results are right. Well done." : `${right} of ${inputs.length} are right. Look again at the ones with a red border.`;
            result.className = `xl-message ${right === inputs.length ? "right" : ""}`;
        });
        box.append(make("div", { className: "run" }, check), result);
    }
});
