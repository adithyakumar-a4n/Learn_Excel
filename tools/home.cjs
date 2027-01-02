// The home page of the course.
module.exports = ({ xl, stages, parts, ready, lessons, indent, paths, projects, count, interview }) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="A free Excel course for beginners and for anyone revising: short lessons, sheets you can use on the page, checked tasks and real workbooks.">
    <title>Learn Excel</title>
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://adithyakumar-a4n.github.io/Learn_Excel/">
    <meta property="og:title" content="Learn Excel">
    <meta property="og:description" content="A free Excel course for data analysis, for beginners and for anyone revising: 51 short lessons, sheets you can use on the page, 10 projects and real workbooks.">
    <meta property="og:image" content="https://adithyakumar-a4n.github.io/Learn_Excel/assets/preview.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="A green Excel sheet with the words Learn Excel in the selected cell">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="theme-color" content="#107c41">
    <link rel="icon" href="../assets/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/sheet.css">
    <link rel="stylesheet" href="css/dark-home.css">
    <noscript><style>#tip, #ideas, #playground figure, .selection { display: none; }</style></noscript>
    <script src="js/theme.js"></script>
    <script src="js/search.js" defer></script>
    <script src="js/progress.js" defer></script>
    <script src="js/engine.js" defer></script>
    <script src="js/functions.js" defer></script>
    <script src="js/help.js" defer></script>
    <script src="js/sheet.js" defer></script>
    <script src="js/hub.js" defer></script>
</head>
<body>
    <a class="skip" href="#content">Skip to the content</a>

    <div class="top">
        <header class="site">
            <a class="brand" href="index.html" aria-current="page">Learn Excel</a>
            <form class="search-bar" role="search">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                <input type="search" placeholder="Search" aria-label="Search any topic, term or function" title="Alt + Q" autocomplete="off" spellcheck="false" enterkeyhint="go">
                <kbd aria-hidden="true">Alt + Q</kbd>
            </form>
            <nav aria-label="Main">
                <a href="#lessons">Lessons</a>
                <a href="#playground">Playground</a>
                <a href="51-Projects/index.html">Projects</a>
                <a href="cheat-sheet.html">Cheat sheet</a>
                <a href="glossary.html">Glossary</a>
                <a href="business-terms.html">Business terms</a>
                <a href="revise.html">Revise</a>
            </nav>
        </header>

        <div class="formula-bar" aria-hidden="true">
            <span class="name-box" id="name-box"></span>
            <i>fx</i>
            <span id="typed"></span>
            <span class="tip" id="tip">Click a cell to see its formula</span>
        </div>

        <section class="page-sheet" id="page-sheet" data-at="name" aria-labelledby="title">
            <div class="fade" aria-hidden="true"></div>
            ${[..."ABCDEFGHIJ"].map((letter, i) => `<span class="col" style="--n: ${i + 1}" aria-hidden="true">${letter}</span>`).join("")}
            ${Array.from({ length: 21 }, (_, i) => `<span class="row" style="--n: ${i + 1}" aria-hidden="true">${i + 1}</span>`).join("")}
            <h1 id="title">Learn Excel by using it</h1>
            <p class="hint" id="name-hint" role="status"></p>
            <div class="begin" data-cell="progress">
                <p id="about">Learn Excel by using it: sheets that calculate on the page, tasks that check your formula, and workbooks for your own Excel.</p>
                <p id="so-far" hidden></p>
                <span class="data-bar" id="data-bar" aria-hidden="true" hidden><i></i></span>
                <a class="start" id="start" href="${ready[0].folder}/index.html">Start with lesson ${Number(ready[0].number)}</a>
            </div>
            <div class="quote" id="quote" data-cell="quote" hidden>
                <figure>
                    <blockquote id="quote-words" aria-live="polite"></blockquote>
                    <figcaption><span id="quote-who"></span><cite id="quote-work"></cite></figcaption>
                </figure>
                <button type="button" id="new-quote">New quote</button>
            </div>
${parts.map(({ title, id, count, lessons: inside }, i) => `            <div class="part" data-cell="part${i + 1}">
                <a href="#${id}">${title}</a>
                <span class="part-count">${count} lessons</span>
                <span class="lesson-cells" aria-hidden="true">${inside.map((lesson) => `<a href="${lesson.folder}/index.html" tabindex="-1" data-cell-of="${Number(lesson.number)}" data-name="${lesson.title}">${Number(lesson.number)}</a>`).join("")}</span>
                <span class="data-bar" aria-hidden="true"><i></i></span>
            </div>`).join("\n")}
            <a class="cue" href="#content">Where should I begin?<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></a>
            <span class="selection" id="selection" aria-hidden="true"></span>
        </section>
    </div>
    <script src="js/quotes.js"></script>
    <script src="js/welcome.js"></script>

    <main id="content">
        <section class="paths" aria-labelledby="paths-title">
            <h2 id="paths-title">Where should I begin?</h2>
            <ul>
                <li>
                    <a href="00-Getting-Started/index.html">I am new to Excel</a>
                    <p>Begin with lesson 0 and go in order. You need no experience.</p>
                </li>
                <li>
                    <a href="06-Cell-References/index.html">I can write a simple formula</a>
                    <p>Begin with lesson 6, and learn to copy formulas without mistakes.</p>
                </li>
                <li>
                    <a href="revise.html">I am revising</a>
                    <p>Search for a topic, or test yourself with questions from the lessons.</p>
                </li>
            </ul>
        </section>

        <section class="lessons" id="lessons" aria-labelledby="lessons-title">
            <h2 id="lessons-title">Lessons</h2>
            <div class="controls">
                <p id="path-choice" hidden>
                    <label for="path">Your goal</label>
                    <select id="path">
                        <option value="" data-note="${ready.length} lessons">Learn everything</option>
${paths.map(({ name, about, lessons: numbers, projects: own }) => `                        <option value="${numbers.join(" ")}" data-note="${numbers.length} lessons" data-about="${about} ${own.length > 1 ? "Projects" : "Project"}: ${own.map((number) => projects[Number(number) - 1].title).join(", ")}.">${name}</option>`).join("\n")}
                    </select>
                    <strong id="locked-goal" hidden></strong>
                    <button type="button" id="help" aria-expanded="false" aria-controls="finder">Help me choose</button>
                    <button type="button" id="lock" hidden>Lock this goal</button>
                </p>
                <div class="progress" id="progress" hidden>
                    <label for="bar" id="progress-text">0 of ${ready.length} done</label>
                    <progress id="bar" max="${ready.length}" value="0"></progress>
                    <button type="button" id="reset">Clear progress</button>
                    <p id="saved-where">Saved only in this browser. <a href="#keep">Back up, or move to another device</a></p>
                </div>
            </div>
            <div id="finder" hidden>
                <h3 id="finder-title">Which sentence fits you best?</h3>
                <ul aria-labelledby="finder-title">
${paths.map(({ name, fits }) => `                    <li><button type="button" data-goal="${name}">${fits}</button></li>`).join("\n")}
                    <li><button type="button" data-goal="">I don't know yet.</button></li>
                </ul>
            </div>
            <p id="path-about" role="status" hidden></p>

${stages}

            <div class="keep" id="keep" hidden>
                <h3>Back up or move your progress</h3>
                <p id="keep-text">Your progress is only in this browser. Clearing the browser data deletes it, and other devices can't see it. Save it as a file to keep a copy, or load the file on another device.</p>
                <button type="button" id="save">Save my progress</button>
                <button type="button" id="load">Load my progress</button>
                <input type="file" id="file" accept=".json,application/json" hidden>
                <p id="keep-result" role="status"></p>
            </div>
        </section>

        <section class="project-list" id="projects" aria-labelledby="projects-title">
            <h2 id="projects-title">Projects</h2>
            <p>Join what you learned. Each project has a starter workbook, results to compare and a solution.</p>
            <ol>
${projects.filter((project) => project.ready).map((project) => `                <li value="${Number(project.number)}">
                    <a href="51-Projects/${project.folder}/index.html">${project.title}</a>
                    <p>${project.about}</p>
                    <small>${project.level}, after lesson ${project.after}</small>
                </li>`).join("\n")}
            </ol>
        </section>

        <section class="interview" id="interview" aria-labelledby="interview-title" data-id="${interview.id}" data-tasks="${interview.tasks}">
            <h2 id="interview-title">Interview practice</h2>
            <p>${interview.tasks} common Excel questions for analysts. Solve them on the page, then compare how you would explain your answer.</p>
            <p><a class="second" href="${interview.folder}/index.html">Start practising</a></p>
        </section>

        <section class="playground" id="playground" aria-labelledby="playground-title">
            <h2 id="playground-title">Playground</h2>
            <p>An open sheet for your own ideas. Nothing here can break.</p>
            <p id="data-choice" hidden>
                <label for="data">Begin with</label>
                <select id="data"></select>
            </p>
            <p class="ideas" id="ideas">Try <code>=SUM(E2:E6)</code> in an empty cell.</p>
${indent(xl({
        title: "Playground",
        tools: "copy steps search formulas",
        start: "G2",
        copyRight: true,
        sheets: { Sheet1: { rows: "Item | City | Price | Sold | Income\nTea | Hyderabad | 20 | 40 | =C2*D2\nCoffee | Delhi | 35 | 25 | =C3*D3\nSamosa | Hyderabad | 15 | 60 | =C4*D4\nCake | Delhi | 60 | 12 | =C5*D5\nJuice | Mumbai | 50 | 18 | =C6*D6", formats: { "C2:C6": "₹#,##0", "E2:E6": "₹#,##0" }, size: [14, 8] } },
    }), 12)}
            <noscript><p>The playground and saved progress need JavaScript. You can still read all lessons, the cheat sheet and the glossary without it.</p></noscript>
            <p>This is a practice sheet, not the complete Excel. It knows ${count} functions. <a href="https://excel.cloud.microsoft/">Excel for the web</a> is free with a Microsoft account.</p>
        </section>
    </main>

    <footer class="site-footer">
        <section class="maker" aria-labelledby="maker-title">
            <img src="../assets/adithya-kumar.webp" alt="Portrait of Adithya Kumar" width="400" height="400" loading="lazy">
            <div class="about-maker">
                <h2 id="maker-title">Adithya Kumar</h2>
                <p>I'm the one behind these sheets, and I made this course. I study Computer Science Engineering, specialising in AI and Machine Learning, and I enjoy turning ideas into practical solutions.</p>
                <p>Away from the coursework, I'm interested in data analysis, AI engineering, software development and 3D animation.</p>
                <ul class="find">
                    <li><a href="https://github.com/adithyakumar-a4n"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg><span><strong>GitHub</strong> adithyakumar-a4n</span></a></li>
                    <li><a href="https://www.linkedin.com/in/adithyakumar07/"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z"/></svg><span><strong>LinkedIn</strong> adithyakumar07</span></a></li>
                </ul>
            </div>
            <div class="others">
                <h2>My other courses</h2>
                <ul>
                    <li><a href="https://adithyakumar-a4n.github.io/Learn_Web_Development/"><strong>Learn Web Development</strong> HTML, CSS, JavaScript and how the web works</a></li>
                    <li><a href="https://adithyakumar-a4n.github.io/Learn_Python/"><strong>Learn Python</strong> The language, data, charts and automation</a></li>
                </ul>
            </div>
        </section>
        <div class="base">
            <p>This course is free to use, change and share.</p>
            <p><a href="https://github.com/adithyakumar-a4n/Learn_Excel/issues">Report a mistake</a></p>
        </div>
    </footer>
</body>
</html>
`;
