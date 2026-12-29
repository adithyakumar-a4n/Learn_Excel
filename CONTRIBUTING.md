# Contributing

Thank you for helping. Small fixes, such as a typo or a wrong number, are as welcome as new examples.

## Report a problem

[Open an issue](https://github.com/adithyakumar-a4n/Learn_Excel/issues). Say:

- which page and which task or sheet it is
- what you typed or clicked
- what you saw, and what you expected
- your browser. For a workbook, your version of Excel too

Don't put private or company data into an issue. Everybody can read it.

## Corrections

You don't need an issue first for a typo, a broken link, a wrong result or an unclear sentence. [Suggest the change](#suggest-a-change) directly. For a wrong result, say what Excel shows, and in which version.

## Improvements

For anything larger, such as a new task, lesson, function or design, open an issue first. Say who it helps and what is missing today. That way, you don't do work that doesn't fit the course.

These are especially useful:

- Places where you got stuck as a beginner
- Clearer explanations and better examples
- Problems with keyboards, screen readers, phones or other browsers
- Differences between the practice sheet and Excel

## Suggest a change

1. Fork the repository.
2. Create a branch from `main`. Give it a short name that describes the change, such as `fix-date-example`.
3. Make one change at a time, in the [right file](#where-to-make-the-change).
4. Build the pages with `node tools/build.cjs`. You need [Node.js](https://nodejs.org/) 24 or newer.
5. Open the changed pages in your browser. Solve the changed tasks, and look at them in dark mode and in a narrow window.
6. Run the [tests](tools/README.md#test) that fit your change. Some need Excel for Windows. If you can't run them, say so.
7. Open a pull request into `main` that explains the change. Include the built files.

## Where to make the change

**Don't edit the pages or README files in the numbered folders of `Excel Block`.** They are built from the files in `tools`, and the next build replaces them.

| To change | Edit |
|---|---|
| The text, sheets and tasks of a lesson | `tools/content/lessons/NN.md` |
| A project | `tools/content/projects/NN.md` |
| A checkpoint or the interview practice | `tools/content/checkpoints/N.md`, `tools/content/interview.md` |
| The cheat sheet, the glossary or the business terms | `tools/content/cheat-sheet.md`, `tools/content/glossary.md`, `tools/content/business-terms.md` |
| A quote on the home page | `tools/content/quotes.txt`, always with its source |
| Titles, parts and goals | `tools/course.cjs` |
| The home page | `tools/home.cjs` |
| The explanation of a function while you type | `Excel Block/js/help.js` |
| The practice sheet and the design | The scripts in `Excel Block/js` and the styles in `Excel Block/css` |
| This guide or the main README | The file itself. The lists of goals, lessons and projects in the README are built |

[tools/README.md](tools/README.md) explains every file and the format of a lesson.

## Style

- Write for someone who sees the topic for the first time. Use short sentences, and explain new terms.
- Show the idea on a live sheet first. Then explain it.
- Invent no people. Use codes, such as roll numbers or employee numbers.
- Teach Microsoft 365 first, and name the way for older versions where there is one.
- Put details that beginners can skip under "In depth".
- Don't use real personal or company data.
- Give every image a text alternative and every form control a label.
- Keep the pages free of frameworks, libraries and outside services. They must work offline.
- Add only media that you made or that has an open licence. State the source in your pull request.
