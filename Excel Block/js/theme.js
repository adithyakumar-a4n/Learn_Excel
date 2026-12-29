// Dark mode. This runs before the page is drawn, so that a dark page never flashes white.
(() => {
    const KEY = "learn-excel-theme";
    const root = document.documentElement;
    const read = () => {
        try {
            return localStorage.getItem(KEY) === "dark";
        } catch {
            return false; // no saved choice: light
        }
    };
    const use = (dark) => {
        if (dark) root.dataset.theme = "dark";
        else delete root.dataset.theme;
    };
    use(read());

    document.addEventListener("DOMContentLoaded", () => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "theme-button";
        button.setAttribute("role", "switch");
        button.setAttribute("aria-label", "Dark mode");
        // The knob shows a sun or a moon. The styles are in tools/dark.cjs.
        button.innerHTML = `<span class="track"><span class="knob">
            <svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
            <svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.8 8.8 0 0 1 9.8 3.5a8.8 8.8 0 1 0 10.7 10.7Z" fill="currentColor"/></svg>
        </span></span>`;
        const label = () => {
            button.setAttribute("aria-checked", String(Boolean(root.dataset.theme)));
            button.title = root.dataset.theme ? "Switch to light mode" : "Switch to dark mode";
        };
        button.addEventListener("click", () => {
            use(!root.dataset.theme);
            label();
            try {
                localStorage.setItem(KEY, root.dataset.theme ? "dark" : "light");
            } catch {
                // The choice still works on this page.
            }
        });
        const again = () => { use(read()); label(); };
        addEventListener("storage", (event) => { if (event.key === KEY) again(); });
        addEventListener("pageshow", (event) => { if (event.persisted) again(); });
        label();
        document.querySelector(".site, .course").append(button);
    });
})();
