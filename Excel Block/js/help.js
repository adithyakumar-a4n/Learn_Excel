// Function help for the practice sheets: what each function does, and what each of its parts means.
// tools/build.cjs stops if a function or a part has no text here.
(() => {
    "use strict";
    const FUNCTIONS = {
        ABS: "A number without its minus sign",
        ADDRESS: "Writes a cell address from a row and a column number",
        AGGREGATE: "Totals that can skip errors and hidden rows",
        AND: "TRUE if all tests are true",
        AVERAGE: "The average of numbers",
        AVERAGEIF: "The average of cells that meet one condition",
        AVERAGEIFS: "The average of cells that meet several conditions",
        BYCOL: "Calculates once for each column",
        BYROW: "Calculates once for each row",
        CHAR: "The character with this code number",
        CHOOSE: "Picks a value by its position in a list",
        CHOOSECOLS: "Keeps only the columns you choose",
        CHOOSEROWS: "Keeps only the rows you choose",
        CLEAN: "Removes characters that cannot be printed",
        CODE: "The code number of the first character",
        COLUMN: "The column number of a cell",
        COLUMNS: "Counts the columns of a range",
        CONCAT: "Joins texts",
        CONCATENATE: "Joins texts; CONCAT is the newer form",
        CORREL: "How closely two lists move together, from -1 to 1",
        COUNT: "Counts cells with numbers",
        COUNTA: "Counts cells that are not empty",
        COUNTBLANK: "Counts empty cells",
        COUNTIF: "Counts cells that meet one condition",
        COUNTIFS: "Counts rows that meet several conditions",
        "COVARIANCE.P": "How two complete lists vary together",
        "COVARIANCE.S": "How two samples vary together",
        DATE: "Makes a date from a year, a month and a day",
        DATEDIF: "Full years, months or days between two dates",
        DAY: "The day of a date, 1 to 31",
        DAYS: "The number of days between two dates",
        DAYS360: "Days between dates, in a year of 360 days",
        DROP: "Removes rows or columns from the start or the end",
        EDATE: "The same day, some months earlier or later",
        EOMONTH: "The last day of a month",
        EXACT: "TRUE if two texts are the same, capitals included",
        EXPAND: "Makes a table larger",
        FILTER: "Keeps only the rows that meet a condition",
        FIND: "The position of a text; capitals matter",
        "FORECAST.LINEAR": "Predicts a value from a straight line",
        FORMULATEXT: "Shows the formula of a cell as text",
        FREQUENCY: "Counts how many values fall into each group",
        FV: "What savings or a loan will be worth later",
        GROUPBY: "Totals for each group, without a PivotTable",
        HLOOKUP: "Finds a value in the top row and returns one below it",
        HOUR: "The hour of a time, 0 to 23",
        HSTACK: "Puts tables beside each other",
        IF: "One result if a test is true, another if it is false",
        IFERROR: "Your own result instead of an error",
        IFNA: "Your own result instead of #N/A",
        IFS: "Several tests; the first true one gives the result",
        INDEX: "The value at a row and column of a range",
        INDIRECT: "Turns a text such as \"B2\" into a reference",
        INT: "Rounds down to a whole number",
        INTERCEPT: "The value of the trend line where x is 0",
        IPMT: "The interest in one loan payment",
        IRR: "The return of regular payments, for each period",
        ISBLANK: "TRUE if a cell is empty",
        ISERROR: "TRUE if a value is an error",
        ISNA: "TRUE if a value is #N/A",
        ISNUMBER: "TRUE if a value is a number",
        ISOMITTED: "TRUE if a part of a LAMBDA was left out",
        ISOWEEKNUM: "The week number used in Europe",
        ISTEXT: "TRUE if a value is text",
        KURT: "How heavy the ends of a distribution are",
        LAMBDA: "Makes your own function",
        LARGE: "The largest, second largest and so on",
        LEFT: "The first characters of a text",
        LEN: "Counts the characters of a text",
        LET: "Gives names to parts of a formula",
        LOOKUP: "Finds a value in a sorted list",
        LOWER: "Small letters only",
        MAKEARRAY: "Builds a table of any size with a formula",
        MAP: "Calculates once for each value",
        MATCH: "The position of a value in a list",
        MAX: "The largest number",
        MAXIFS: "The largest number that meets conditions",
        MEDIAN: "The middle number",
        MID: "Characters from the middle of a text",
        MIN: "The smallest number",
        MINIFS: "The smallest number that meets conditions",
        MINUTE: "The minute of a time, 0 to 59",
        MOD: "What is left after a division",
        "MODE.MULT": "All of the most frequent numbers",
        "MODE.SNGL": "The most frequent number",
        MONTH: "The month of a date, 1 to 12",
        NETWORKDAYS: "Working days between two dates",
        "NETWORKDAYS.INTL": "Working days, with your own weekend",
        "NORM.S.DIST": "The chance of a value up to z",
        NOT: "Turns TRUE into FALSE, and FALSE into TRUE",
        NOW: "The date and time now",
        NPER: "How many payments a loan needs",
        NPV: "What later payments are worth today",
        NUMBERVALUE: "Turns a text such as 1.234,50 into a number",
        OFFSET: "A range some rows and columns away",
        OR: "TRUE if at least one test is true",
        "PERCENTILE.EXC": "The value below which a share lies, ends not included",
        "PERCENTILE.INC": "The value below which a share of the list lies",
        PIVOTBY: "Totals by row and column groups",
        PMT: "The regular payment of a loan",
        POWER: "A number raised to a power",
        PPMT: "The part of a payment that pays back the loan",
        PRODUCT: "Multiplies numbers",
        PROPER: "A capital at the start of each word",
        PV: "What regular payments are worth today",
        "QUARTILE.EXC": "The border of a quarter, ends not included",
        "QUARTILE.INC": "The border of a quarter of the list",
        RAND: "A random number from 0 up to 1",
        RANDARRAY: "A table of random numbers",
        RANDBETWEEN: "A random whole number between two numbers",
        "RANK.AVG": "The rank in a list; ties share the average",
        "RANK.EQ": "The rank in a list; ties get the same rank",
        RATE: "The interest rate of each period",
        REDUCE: "Goes through a list and keeps one final result",
        REGEXEXTRACT: "Takes out the text that fits a pattern",
        REGEXREPLACE: "Replaces the text that fits a pattern",
        REGEXTEST: "TRUE if a text contains a pattern",
        REPLACE: "Replaces characters at a position",
        REPT: "Repeats a text",
        RIGHT: "The last characters of a text",
        ROUND: "Rounds a number",
        ROUNDDOWN: "Rounds towards zero",
        ROUNDUP: "Rounds away from zero",
        ROW: "The row number of a cell",
        ROWS: "Counts the rows of a range",
        SCAN: "Goes through a list and shows each result",
        SEARCH: "The position of a text; capitals do not matter",
        SECOND: "The second of a time, 0 to 59",
        SEQUENCE: "A list of numbers such as 1, 2, 3",
        SKEW: "Which side of a distribution is longer",
        SLOPE: "How much y rises for each step of x",
        SMALL: "The smallest, second smallest and so on",
        SORT: "Sorts a table by one of its columns",
        SORTBY: "Sorts a table by other lists",
        SQRT: "The square root",
        "STDEV.P": "How spread out a complete list is",
        "STDEV.S": "How spread out a sample is",
        SUBSTITUTE: "Replaces one text with another",
        SUBTOTAL: "Totals of the rows a filter leaves visible",
        SUM: "Adds numbers",
        SUMIF: "Adds cells that meet one condition",
        SUMIFS: "Adds cells that meet several conditions",
        SUMPRODUCT: "Multiplies lists, then adds the results",
        SWITCH: "Compares one value with a list and returns its partner",
        "T.TEST": "The chance that two groups differ only by luck",
        TAKE: "Keeps rows or columns from the start or the end",
        TEXT: "Shows a number or date as text, in a format",
        TEXTAFTER: "The text after a sign or word",
        TEXTBEFORE: "The text before a sign or word",
        TEXTJOIN: "Joins texts with a sign between them",
        TEXTSPLIT: "Splits a text into cells",
        TIME: "Makes a time from hours, minutes and seconds",
        TOCOL: "Turns a table into one column",
        TODAY: "The date today",
        TOROW: "Turns a table into one row",
        TRANSPOSE: "Turns rows into columns",
        TREND: "Values on a straight trend line",
        TRIM: "Removes extra spaces",
        TRUNC: "Cuts off the decimals",
        UNIQUE: "Each different value once",
        UPPER: "Capital letters only",
        VALUE: "Turns text into a number",
        "VAR.P": "The variance of a complete list",
        "VAR.S": "The variance of a sample",
        VLOOKUP: "Finds a value in the first column and returns one to its right",
        VSTACK: "Puts tables below each other",
        WEEKDAY: "The day of the week as a number",
        WEEKNUM: "The week number in the year",
        WORKDAY: "The date some working days later",
        "WORKDAY.INTL": "The date some working days later, with your own weekend",
        WRAPCOLS: "Turns a list into columns",
        WRAPROWS: "Turns a list into rows",
        XIRR: "The yearly return of payments on any dates",
        XLOOKUP: "Finds a value and returns its partner",
        XMATCH: "The position of a value in a list",
        XNPV: "What payments on any dates are worth today",
        XOR: "TRUE if an odd number of tests are true",
        YEAR: "The year of a date",
    };

    // The same part means the same thing in most functions. Exceptions stand below, under FUNCTION.part.
    const PARTS = {
        abs_num: "1 writes $B$2, 2 writes B$2, 3 writes $B2, 4 writes B2.",
        argument: "The part of the LAMBDA to test.",
        array: "The range or table to work with.",
        average_range: "The cells to average.",
        bins_array: "The upper border of each group.",
        bottom: "The smallest possible number.",
        by_array: "The list to sort by, as long as the table.",
        calculation_or_name: "The final calculation, or another name.",
        case_sensitivity: "0 capitals matter (normal), 1 they do not.",
        col_delimiter: "The sign that starts a new column, such as \",\".",
        col_fields: "The column whose groups go across the top.",
        col_index_num: "Which column of the table to return: 1 is the first.",
        col_num: "The number of a column to keep.",
        cols: "How many columns.",
        column_num: "The number of the column: 1 is the first.",
        columns: "How many columns.",
        criteria: "The condition, such as \"Tea\", \">50\" or a cell.",
        criteria_range: "The cells to test.",
        cumulative: "TRUE for the chance up to z, FALSE for the height of the curve.",
        data_array: "The numbers to count.",
        date: "A date, or a cell with one.",
        dates: "The date of each payment.",
        day: "The day, 1 to 31.",
        days: "How many working days. A minus goes back.",
        decimal_separator: "The decimal sign in the text, such as \",\".",
        delimiter: "The sign or word to look for, such as \"@\".",
        divisor: "The number to divide by.",
        end_date: "The last date.",
        expression: "The value to compare.",
        field_headers: "3 if your ranges have headings and you want to see them.",
        find_text: "The text to look for.",
        format_text: "The format, such as \"dd mmm yyyy\" or \"0.0%\".",
        function: "How to summarise, such as SUM or AVERAGE.",
        function_num: "9 is SUM, 1 AVERAGE, 2 COUNT, 4 MAX, 5 MIN.",
        fv: "What should be left after the last payment. Normally 0.",
        group_separator: "The sign between thousands in the text, such as \".\".",
        guess: "Your guess at the result. Normally you can leave it out.",
        height: "How many rows the new range has.",
        holidays: "A range with dates that are not working days.",
        hour: "The hour, 0 to 23.",
        if_empty: "What to show when no row fits.",
        if_not_found: "What to show when nothing is found.",
        ignore: "1 leaves out empty cells, 2 errors, 3 both.",
        ignore_empty: "TRUE skips empty values, FALSE keeps them.",
        include: "The test for each row, such as B2:B9=\"Delhi\".",
        index_num: "Which value to pick: 1 is the first.",
        initial_value: "The value to start with, often 0.",
        instance_num: "Which one, if there are several. 1 is the first.",
        k: "Which one: 1 is the first.",
        known_xs: "The x values you know.",
        known_ys: "The y values you know.",
        lambda: "The calculation, such as LAMBDA(x, x*2).",
        lambda_or_array: "The LAMBDA, or another range.",
        logical: "A test, such as B2>50.",
        logical_test: "A test, such as B2>50.",
        lookup_array: "The cells to search in.",
        lookup_value: "The value to find.",
        lookup_vector: "The sorted cells to search in.",
        match_end: "1 lets the end of the text count as a match. Normally 0.",
        match_mode: "0 exact (normal), -1 exact or next smaller, 1 exact or next larger, 2 wildcards.",
        match_type: "0 exact, 1 next smaller in a sorted list (normal), -1 next larger.",
        max: "The largest possible number.",
        max_range: "The cells to take the largest number from.",
        min: "The smallest possible number.",
        min_range: "The cells to take the smallest number from.",
        minute: "The minute, 0 to 59.",
        month: "The month, 1 to 12.",
        months: "How many months later. A minus goes back.",
        name: "A name for a value, such as total.",
        name_value: "The value that gets the name before it.",
        new_text: "The text to put in.",
        new_xs: "The x values to predict for.",
        nper: "The number of payments.",
        num_chars: "How many characters.",
        num_digits: "How many decimals. 0 gives a whole number, -2 rounds to hundreds.",
        number: "A number, a cell or a range.",
        number_times: "How often to repeat it.",
        occurrence: "Which one to replace. 0 replaces all (normal).",
        old_text: "The text to replace.",
        options: "6 skips errors, 5 hidden rows, 7 both.",
        order: "0 the largest is first (normal), 1 the smallest is first.",
        pad_with: "What to put into cells that stay empty.",
        parameter_or_calculation: "Names first, then the calculation as the last part.",
        pattern: "The pattern, such as \"[0-9]+\" for digits.",
        per: "Which payment: 1 is the first.",
        pmt: "The payment of each period. Money you pay is negative.",
        power: "How often to multiply the number by itself.",
        pv: "The amount today, such as the loan.",
        quart: "1 the first quarter, 2 the middle, 3 the third quarter.",
        range: "The cells to test.",
        range_lookup: "FALSE exact match. TRUE or nothing: nearest in a sorted table.",
        rate: "The interest for each period. For months, divide the yearly rate by 12.",
        ref: "The numbers to compare with. Lock them with $.",
        ref_text: "A text with a cell address.",
        reference: "A cell or a range.",
        replacement: "The text to put in.",
        result: "What to return if the value before it fits.",
        result_vector: "The cells to return from.",
        return_array: "The cells to return from.",
        return_mode: "0 the first match (normal), 1 all, 2 the groups in brackets.",
        return_type: "1 the week starts on Sunday (normal), 2 on Monday.",
        row_delimiter: "The sign that starts a new row.",
        row_fields: "The column whose groups go down the side.",
        row_index_num: "Which row of the table to return: 1 is the first.",
        row_num: "The number of the row: 1 is the first.",
        rows: "How many rows.",
        scan_by_column: "TRUE goes down each column, FALSE goes along each row.",
        search_mode: "1 from the first (normal), -1 from the last.",
        second: "The second, 0 to 59.",
        serial_number: "A date or time, or a cell with one.",
        sort_index: "Which column to sort by: 1 is the first.",
        sort_order: "1 from small to large (normal), -1 from large to small.",
        start: "The first number. Normally 1.",
        start_date: "The first date.",
        start_num: "The position to start at: 1 is the first character.",
        step: "How much to add each time. Normally 1.",
        sum_range: "The cells to add.",
        table_array: "The whole table. Lock it with $.",
        tails: "1 if you expect a direction, 2 if you do not.",
        text: "A text, or a cell with one.",
        top: "The largest possible number.",
        total_depth: "0 no total, 1 a total at the end.",
        type: "0 pay at the end of each period (normal), 1 at the start.",
        unit: "\"Y\" full years, \"M\" full months, \"D\" days.",
        value: "A value, a cell or a range.",
        value_if_error: "What to show instead of an error.",
        value_if_false: "The result if the test is false.",
        value_if_na: "What to show instead of #N/A.",
        value_if_true: "The result if the test is true.",
        values: "The numbers to work with.",
        vector: "A single row or column.",
        weekend: "1 Saturday and Sunday (normal), 11 only Sunday, 7 Friday and Saturday.",
        whole_number: "TRUE for whole numbers, FALSE for decimals.",
        width: "How many columns the new range has.",
        within_text: "The text to look in.",
        wrap_count: "How many values before a new row or column starts.",
        x: "The x value to predict for.",
        year: "The year, such as 2026.",
        z: "How many standard deviations from the average.",
    };
    const OWN = {
        "AVERAGEIF.average_range": "The cells to average, if they are not the tested ones.",
        "CHAR.number": "A code number, 1 to 255.",
        "CHOOSE.value": "A value to choose from.",
        "CHOOSEROWS.row_num": "The number of a row to keep.",
        "DROP.rows": "How many rows to remove. A minus removes from the end.",
        "DROP.columns": "How many columns to remove. A minus removes from the end.",
        "EDATE.start_date": "The date to start from.",
        "EOMONTH.start_date": "The date to start from.",
        "EOMONTH.months": "0 is the same month, 1 the next one, -1 the one before.",
        "EXPAND.rows": "How many rows the result has.",
        "EXPAND.columns": "How many columns the result has.",
        "FV.pv": "The amount at the start. Money you pay in is negative.",
        "GROUPBY.values": "The column to summarise.",
        "PIVOTBY.values": "The column to summarise.",
        "GROUPBY.sort_order": "The column to sort by. A minus sorts from large to small.",
        "INDEX.row_num": "The row inside the range: 1 is the first.",
        "INDEX.column_num": "The column inside the range: 1 is the first.",
        "IFERROR.value": "The calculation that could give an error.",
        "IFNA.value": "The calculation that could give #N/A.",
        "NPV.value": "The payments, from the first period on.",
        "IRR.values": "The payments. What you pay in is negative.",
        "XIRR.values": "The payments. What you pay in is negative.",
        "XNPV.values": "The payments. What you pay in is negative.",
        "XNPV.rate": "The yearly interest, such as 8%.",
        "OFFSET.reference": "The cell to start from.",
        "OFFSET.rows": "How many rows down. A minus goes up.",
        "OFFSET.cols": "How many columns to the right. A minus goes left.",
        "PERCENTILE.EXC.k": "The share, such as 0.9 for 90%.",
        "PERCENTILE.INC.k": "The share, such as 0.9 for 90%.",
        "AGGREGATE.k": "Which one, for LARGE, SMALL and percentiles.",
        "SUBTOTAL.function_num": "9 adds, 1 averages, 2 counts numbers, 3 counts cells.",
        "SUBTOTAL.ref": "The cells to total.",
        "SUMIF.sum_range": "The cells to add, if they are not the tested ones.",
        "SWITCH.value": "A value to compare with. If it stands alone at the end, it is the result for everything else.",
        "T.TEST.type": "1 pairs, 2 equal spread, 3 different spread.",
        "TAKE.rows": "How many rows to keep. A minus keeps the last ones.",
        "TAKE.columns": "How many columns to keep. A minus keeps the last ones.",
        "TEXT.value": "A number or a date.",
        "TEXTAFTER.match_mode": "0 capitals matter (normal), 1 they do not.",
        "TEXTBEFORE.match_mode": "0 capitals matter (normal), 1 they do not.",
        "TEXTSPLIT.match_mode": "0 capitals matter (normal), 1 they do not.",
        "TEXTAFTER.instance_num": "Which one, if there are several. -1 is the last.",
        "TEXTBEFORE.instance_num": "Which one, if there are several. -1 is the last.",
        "TEXTJOIN.delimiter": "The sign between the texts, such as \", \".",
        "TEXTSPLIT.ignore_empty": "TRUE leaves out empty pieces.",
        "SUBSTITUTE.instance_num": "Which one to replace. Leave it out to replace all.",
        "WORKDAY.start_date": "The date to start from.",
        "WORKDAY.INTL.start_date": "The date to start from.",
        "XLOOKUP.search_mode": "1 from the first (normal), -1 from the last, 2 or -2 for sorted lists.",
        "XMATCH.search_mode": "1 from the first (normal), -1 from the last, 2 or -2 for sorted lists.",
    };

    const plainName = (part) => part.replace(/[[\]]/g, "").replace(/\d+$/, "");

    // The parts to show. A list such as SUM(number1, [number2], ...) grows while you add to it.
    function partsOf(func, name, current) {
        const parts = [...func.args];
        const more = func.max === Infinity;
        if (more && name !== "LAMBDA") {
            const first = parts.filter((part) => /1\]?$/.test(part)).length;
            const pairs = !parts.some((part) => /2\]?$/.test(part)) && first > 1;
            while (parts.length <= current) {
                const at = parts.length;
                const twin = pairs ? parts[at - first] : parts[at - 1];
                parts.push(name === "LET" ? (at % 2 ? `[name_value${(at + 1) / 2}]` : `[calculation_or_name${at / 2 + 1}]`)
                    : `[${twin.replace(/[[\]]/g, "").replace(/\d+$/, (n) => Number(n) + 1)}]`);
            }
        }
        const on = name === "LAMBDA" ? 0 : current;
        return { parts, on: parts[on] ? on : -1, more };
    }
    const explain = (name, part) => OWN[`${name}.${plainName(part)}`] ?? PARTS[plainName(part)];

    // ---------- On the page ----------

    let count = 0;
    class Helper {
        constructor(sheet) {
            this.sheet = sheet;
            this.names = [];
            this.at = 0;
            this.open = false; // the list opens only while you type a name
            const make = (tag, className) => Object.assign(document.createElement(tag), { className, hidden: true });
            this.list = make("ul", "xl-names");
            this.list.id = `names-${count += 1}`;
            this.list.setAttribute("role", "listbox");
            this.list.setAttribute("aria-label", "Functions");
            this.tip = make("p", "xl-tip");
            sheet.figure.append(this.list, this.tip);
            sheet.bar.setAttribute("aria-autocomplete", "list");
            // A tap on a name must not close the keyboard of a phone.
            for (const type of ["pointerdown", "mousedown"]) this.list.addEventListener(type, (event) => event.preventDefault());
            this.list.addEventListener("click", (event) => {
                const item = event.target.closest("li");
                if (item) this.insert(item.dataset.name);
            });
            // The parts lie over some cells. They fade when the mouse needs those cells.
            sheet.grid.addEventListener("pointermove", ({ clientX: x, clientY: y }) => {
                if (this.tip.hidden) return;
                const { left, right, top, bottom } = this.tip.getBoundingClientRect();
                this.tip.classList.toggle("faded", x > left - 8 && x < right + 8 && y > top - 8 && y < bottom + 8);
            });
            const follow = () => { if (!this.list.hidden || !this.tip.hidden) this.place(); };
            addEventListener("scroll", follow, { capture: true, passive: true });
            addEventListener("resize", follow);
            globalThis.visualViewport?.addEventListener("resize", follow);
        }

        typed() {
            this.open = true;
            this.at = 0;
        }
        // The unfinished name in front of the cursor, or null inside a text, a reference or a table name.
        word() {
            const { value, selectionStart: caret } = this.sheet.bar;
            const before = value.slice(0, caret).replace(/"[^"]*("|$)/g, (text) => (text.length > 1 && text.endsWith('"') ? "_".repeat(text.length) : '"'));
            if (/\[[^\]]*$/.test(before) || /^[\w.(]/.test(value.slice(caret))) return null;
            return /(?:^|[^\w.$!:'"\]])([A-Za-z][A-Za-z0-9.]*)$/.exec(before)?.[1] ?? null;
        }
        insert(name) {
            const { bar } = this.sheet;
            const word = this.word() ?? "";
            this.open = false;
            bar.focus();
            bar.setRangeText(`${name}(`, bar.selectionStart - word.length, bar.selectionStart, "end");
            this.sheet.pointing = null;
            this.sheet.render();
        }
        // As in Excel: the arrows choose, Tab inserts, Esc closes the list. Enter still finishes the formula.
        key(event) {
            if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) this.open = false;
            if (this.list.hidden || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return false;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                this.at = (this.at + (event.key === "ArrowDown" ? 1 : -1) + this.names.length) % this.names.length;
            } else if (event.key === "Tab") {
                event.preventDefault();
                this.insert(this.names[this.at]);
                return true;
            } else if (event.key === "Escape") this.open = false;
            else return false;
            event.preventDefault();
            this.sheet.render();
            return true;
        }

        // Draws the help for the formula in the formula bar. The result is false when there is nothing to explain.
        show() {
            const { sheet, list, tip } = this;
            const { bar, hint, figure } = sheet;
            const active = sheet.editing && bar.value.startsWith("=") && bar.selectionStart === bar.selectionEnd;
            if (!active) this.open = false;
            const word = active && this.open ? this.word()?.toUpperCase() : null;
            this.names = word ? Object.keys(FUNCTIONS).filter((name) => name.startsWith(word)).sort() : [];
            list.hidden = !this.names.length;
            if (!list.hidden) {
                list.replaceChildren(...this.names.map((name, i) => {
                    const item = document.createElement("li");
                    item.id = `${list.id}-${i}`;
                    item.dataset.name = name;
                    item.setAttribute("role", "option");
                    item.setAttribute("aria-selected", String(i === this.at));
                    const title = document.createElement("b");
                    title.textContent = name;
                    item.append(title, " ", FUNCTIONS[name]);
                    return item;
                }));
                bar.setAttribute("aria-controls", list.id);
                bar.setAttribute("aria-activedescendant", `${list.id}-${this.at}`);
            } else bar.removeAttribute("aria-activedescendant");

            const call = active ? globalThis.Engine.callAt(bar.value, bar.selectionStart) : null;
            const narrow = figure.clientWidth < 600 || figure.classList.contains("xl-short"); // the parts stand in the line above the cells
            const grows = Boolean(call) && narrow;
            const moved = hint.classList.contains("parts") !== grows;
            hint.classList.toggle("parts", grows);
            tip.hidden = !call || narrow || !list.hidden;
            if (call) {
                const { parts, on, more } = partsOf(call, call.name, call.part);
                const bold = document.createElement("strong");
                const line = [`${call.name}(`, ...parts.flatMap((part, i) => {
                    if (i === on) bold.textContent = part;
                    return [i ? ", " : "", i === on ? bold : part];
                }), more ? ", ...)" : ")"];
                const about = on >= 0 ? explain(call.name, parts[on])
                    : parts.length ? `${call.name} has no more parts. Close it with ).` : `${FUNCTIONS[call.name]}. Close it with ).`;
                if (narrow) {
                    const row = document.createElement("span");
                    row.append(...line);
                    const text = document.createElement("span");
                    text.textContent = about;
                    hint.replaceChildren(row, text);
                    row.scrollLeft = bold.offsetLeft - row.offsetLeft - 60; // the current part stays in view
                } else {
                    tip.replaceChildren(...line);
                    const part = document.createElement("strong");
                    part.textContent = on >= 0 ? plainName(parts[on]) : "";
                    hint.replaceChildren(part, on >= 0 ? `: ${about}` : about);
                }
            } else if (!list.hidden) {
                hint.textContent = matchMedia("(pointer: coarse)").matches ? "Tap a function to insert it." : "Tab inserts the function. The arrow keys choose another one.";
            }
            if (moved && sheet.full) sheet.reveal(); // the line above the cells changed its height
            if (!list.hidden || !tip.hidden) this.place();
            return Boolean(call) || !list.hidden;
        }

        // Below the cell, or above it when there is no room.
        place() {
            const { sheet, list, tip } = this;
            const box = list.hidden ? tip : list;
            const cell = sheet.cells.get(`${sheet.active.r},${sheet.active.c}`).getBoundingClientRect();
            const sheetBox = sheet.scroller.getBoundingClientRect();
            const view = globalThis.visualViewport;
            const [viewTop, viewEnd] = view ? [view.offsetTop, view.offsetTop + view.height] : [0, innerHeight];
            const [first, last] = [Math.max(sheetBox.top, viewTop), Math.min(sheetBox.bottom, viewEnd)];
            const away = cell.bottom <= first || cell.top >= last || cell.right <= sheetBox.left || cell.left >= sheetBox.right;
            tip.classList.toggle("away", away);
            tip.classList.remove("faded");
            list.style.maxHeight = "";
            const { offsetWidth: width, offsetHeight: height } = box;
            const [above, below] = [cell.top - first - 3, viewEnd - cell.bottom - 7];
            let top = cell.bottom + 3;
            let room = below;
            if (away || (Math.max(above, below) < 90 && box === list)) {
                top = first + 2;
                room = viewEnd - first - 6;
            } else if (below < height && above > below) {
                room = above;
                top = cell.top - 3 - Math.min(height, above);
            }
            if (box === list) {
                list.style.maxHeight = `min(15rem, ${Math.max(room, 60)}px)`;
                const item = list.children[this.at];
                if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
                else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
            }
            box.style.top = `${top}px`;
            box.style.left = `${Math.max(8, Math.min(cell.left, document.documentElement.clientWidth - width - 8))}px`;
        }
    }

    const Help = { FUNCTIONS, PARTS, OWN, explain, partsOf, plainName, Helper };
    if (typeof module === "object") module.exports = Help;
    else globalThis.FunctionHelp = Help;
})();
