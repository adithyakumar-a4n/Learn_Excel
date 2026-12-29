// The Tea House: one business for the whole course. The numbers are invented, and always the same.
const Engine = require("../Excel Block/js/engine.js");
const day = (text) => Engine.readDate(text).value;

const PRODUCTS = [
    ["P10", "Tea", "Drinks", 20, 8], ["P20", "Coffee", "Drinks", 35, 14], ["P50", "Juice", "Drinks", 50, 27],
    ["P30", "Samosa", "Snacks", 15, 7], ["P60", "Sandwich", "Snacks", 80, 38], ["P70", "Dosa", "Snacks", 60, 25],
    ["P40", "Cake", "Sweets", 60, 31], ["P80", "Ladoo", "Sweets", 25, 11], ["P90", "Jalebi", "Sweets", 40, 16],
];
const CITIES = [["Hyderabad", 4], ["Delhi", 3], ["Mumbai", 3], ["Pune", 2]];

// Random numbers that are the same every time
function random(seed) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}
function sales(count, from, to, seed) {
    const next = random(seed);
    const cities = CITIES.flatMap(([city, weight]) => Array(weight).fill(city));
    const [a, b] = [day(from), day(to)];
    const dates = Array.from({ length: count }, () => a + Math.floor(next() ** 0.85 * (b - a + 1))).sort((x, y) => x - y);
    return dates.map((date, i) => {
        const [, item, category, price] = PRODUCTS[Math.floor(next() * PRODUCTS.length)];
        const quantity = 2 + Math.floor(next() ** 2 * 28);
        return [1001 + i, date, cities[Math.floor(next() * cities.length)], category, item, quantity, price, quantity * price];
    });
}
const fields = ["Order", "Date", "City", "Category", "Item", "Quantity", "Price", "Amount"];
const small = { fields, rows: sales(24, "2026-01-01", "2026-06-30", 7) };
const large = { fields, rows: sales(600, "2025-01-01", "2026-12-31", 42) };
const years = { fields, rows: sales(60, "2025-01-01", "2026-12-31", 11) };

// The same kind of orders as a tired person would type them: repeated rows, spellings, spaces, texts and gaps
function messy() {
    const next = random(5);
    const pick = (list) => list[Math.floor(next() * list.length)];
    const spellings = { Hyderabad: ["Hyderabad", "hyderabad", "Hyderabad ", "Hyd"], Delhi: ["Delhi", "DELHI", "Delhi", "New Delhi"], Mumbai: ["Mumbai", "mumbai ", "Bombay", "Mumbai"], Pune: ["Pune", "Pune", " pune", "PUNE"] };
    const rows = sales(80, "2026-01-01", "2026-03-31", 21).map(([order, date, city, , item, quantity, price]) => {
        const text = Engine.format(date, "yyyy-mm-dd");
        const [y, m, d] = text.split("-");
        const chance = next();
        return [String(order), chance < 0.12 ? `'${d}.${m}.${y}` : text, pick(spellings[city]), chance > 0.85 ? item.toUpperCase() : chance > 0.75 ? ` ${item}` : item,
            chance > 0.4 && chance < 0.45 ? "" : chance > 0.45 && chance < 0.5 ? `'${quantity} pcs` : String(quantity), chance > 0.5 && chance < 0.53 ? String(price * 100) : String(price)];
    });
    for (const at of [12, 37, 58]) rows.splice(at, 0, [...rows[at - 1]]);
    return { fields: ["Order", "Day", "City", "Item", "Quantity", "Price"], rows };
}

// Forty days with temperature, juices sold and the menu of the day
function juice() {
    const next = random(3);
    const rows = Array.from({ length: 40 }, (_, i) => {
        const menu = i % 2 ? "B" : "A";
        const temperature = 24 + Math.round(next() * 15);
        const sold = Math.round(temperature * 1.9 - 18 + (menu === "B" ? 6 : 0) + (next() - 0.5) * 14);
        return [i + 1, temperature, i === 26 ? 118 : sold, menu];
    });
    return { fields: ["Day", "Temperature", "Juices", "Menu"], rows };
}

// The same 600 orders as a star: one fact table and three dimension tables
const SHOPS = [["S1", "Hyderabad", "South", 2015], ["S2", "Delhi", "North", 2018], ["S3", "Mumbai", "West", 2019], ["S4", "Pune", "West", 2022]];
const facts = { fields: ["Order", "Date", "Shop", "Code", "Quantity"], rows: large.rows.map(([order, date, city, , item, quantity]) => [order, date, SHOPS.find((shop) => shop[1] === city)[0], PRODUCTS.find((product) => product[1] === item)[0], quantity]) };
const products = { fields: ["Code", "Item", "Category", "Price", "Cost"], rows: PRODUCTS };
const shops = { fields: ["Shop", "City", "Region", "Opened"], rows: SHOPS };
const dates = { fields: ["Date", "Year", "Quarter", "Month", "Month number"], rows: Array.from({ length: 730 }, (_, i) => {
    const date = day("2025-01-01") + i;
    const [year, month] = Engine.format(date, "yyyy-mm").split("-").map(Number);
    return [date, year, `Q${Math.ceil(month / 3)}`, Engine.format(date, "mmm"), month];
}) };

module.exports = { facts, products, shops, dates, juice: juice(), messy: messy(), PRODUCTS, random, day, fields, small, large, years };

// ---------- Files for Power Query ----------
const iso = (value) => Engine.format(value, "yyyy-mm-dd");
const csv = (rows, separator = ",") => `${rows.map((row) => row.join(separator)).join("\r\n")}\r\n`;
const month = (number) => {
    const text = String(number).padStart(2, "0");
    return sales(30, `2026-${text}-01`, `2026-${text}-${number === 5 ? 31 : 30}`, 60 + number).map((row, i) => [number * 1000 + i + 1, iso(row[1]), row[2], row[4], row[5], row[6]]);
};
const monthFields = ["Order", "Date", "City", "Item", "Quantity", "Price"];
const codeOf = Object.fromEntries(PRODUCTS.map(([code, item]) => [item, code]));
// What the bank says about the orders of April: two are missing, one has another amount, and one is unknown.
const bank = () => month(4).filter((_, i) => i !== 6 && i !== 19).map(([order, , , , quantity, price], i) => [order, i === 11 ? quantity * price - 100 : quantity * price]).concat([[4099, 450]]);
const wide = () => {
    const next = random(9);
    return PRODUCTS.slice(0, 6).map(([, item]) => [item, ...Array.from({ length: 6 }, () => 20 + Math.floor(next() * 80))]);
};
module.exports.files = {
    "orders.csv": () => csv([fields, ...small.rows.map((row) => row.map((value, i) => (i === 1 ? iso(value) : value)))]),
    "messy-orders.csv": () => csv([["Tea House export", "", "", "", "", ""], ["Printed on 31.03.2026", "", "", "", "", ""], ...[messy().fields, ...messy().rows].map((row) => row.map((value) => String(value).replace(/^'/, "")))]),
    "sold-per-month.csv": () => csv([["Item", "Jan", "Feb", "Mar", "Apr", "May", "Jun"], ...wide()]),
    "products.csv": () => csv([["Code", "Item", "Category", "Price", "Cost"], ...PRODUCTS]),
    "bank.csv": () => csv([["Reference", "Paid"], ...bank()]),
    ...Object.fromEntries([4, 5, 6].map((number) => [`sales-2026-0${number}.csv`, () => csv([monthFields, ...month(number)])])),
};
Object.assign(module.exports, { month, bank, wide, codeOf });

// ---------- Data of the projects ----------
const pickOf = (next) => (list) => list[Math.floor(next() * list.length)];
const between = (next, low, high) => low + Math.floor(next() * (high - low + 1));

// 01 The marks of two classes. A missing mark means that the student was absent.
function marks() {
    const next = random(101);
    const rows = Array.from({ length: 32 }, (_, i) => {
        const level = 40 + next() * 45;
        const mark = (bonus) => String(Math.max(12, Math.min(100, Math.round(level + bonus + (next() - 0.5) * 30))));
        const row = [101 + i, i < 16 ? "A" : "B", mark(-4), mark(2), mark(6), mark(0), `${Math.min(100, Math.round(66 + level * 0.3 + next() * 14))}%`];
        if (i === 6) row[3] = "";
        if (i === 21) row[2] = "";
        return row;
    });
    return { fields: ["Roll number", "Class", "Maths", "Science", "English", "History", "Attendance"], rows };
}

// 02 Six months of one household
function money() {
    const next = random(202);
    const pick = pickOf(next);
    const rows = [];
    for (let month = 1; month <= 6; month++) {
        const at = (date) => day(`2026-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`);
        rows.push([at(1), "Salary", "Income", 52000], [at(3), "Rent", "Home", 15000], [at(5), "Electricity", "Home", between(next, 9, 19) * 100], [at(7), "Phone and internet", "Bills", 999]);
        for (let i = 0; i < 4; i++) rows.push([at(between(next, 2, 28)), pick(["Vegetables", "Supermarket", "Milk and bread"]), "Food", between(next, 6, 34) * 50]);
        for (let i = 0; i < 2; i++) rows.push([at(between(next, 2, 28)), pick(["Bus pass", "Fuel", "Taxi"]), "Transport", between(next, 4, 24) * 50]);
        rows.push([at(between(next, 8, 27)), pick(["Cinema", "Dinner out", "Books"]), "Leisure", between(next, 6, 40) * 50]);
        if (month === 2) rows.push([at(14), "Dentist", "Health", 3500]);
        if (month === 4) rows.push([at(10), "New chair", "Home", 6200], [at(21), "Weekend trip", "Leisure", 7800]);
        if (month === 5) rows.push([at(16), "Sold old phone", "Income", 6000]);
    }
    return { fields: ["Date", "What", "Category", "Amount"], rows: rows.sort((a, b) => a[0] - b[0]) };
}

// 03 The store of the Tea House: items, suppliers and every movement of June
const stock = { fields: ["Code", "Item", "Supplier", "Opening stock", "Cost"], rows: [
    ["M01", "Tea leaves (kg)", "V1", 24, 420], ["M02", "Coffee beans (kg)", "V1", 18, 760], ["M03", "Sugar (kg)", "V2", 60, 44], ["M04", "Milk (l)", "V3", 80, 58],
    ["M05", "Rice (kg)", "V2", 90, 62], ["M06", "Potatoes (kg)", "V3", 70, 28], ["M07", "Flour (kg)", "V2", 65, 38], ["M08", "Oil (l)", "V2", 40, 135],
    ["M09", "Oranges (kg)", "V3", 55, 90], ["M10", "Paper cups (100)", "V4", 35, 120], ["M11", "Napkins (100)", "V4", 30, 45], ["M12", "Takeaway boxes (100)", "V4", 22, 310],
] };
const suppliers = { fields: ["Supplier", "City", "Days to deliver", "Smallest order"], rows: [["V1", "Hyderabad", 10, 10], ["V2", "Hyderabad", 4, 25], ["V3", "Pune", 2, 20], ["V4", "Delhi", 14, 20]] };
function movements() {
    const next = random(303);
    const rows = [];
    const left = Object.fromEntries(stock.rows.map(([code, , , opening]) => [code, opening]));
    const date = (number) => day(`2026-06-${String(number).padStart(2, "0")}`);
    for (let number = 1; number <= 30; number++) for (const [code, , , opening] of stock.rows) {
        // A delivery comes some days after the store is getting empty.
        if (left[code] < opening * 0.35 && next() < 0.12) {
            const quantity = Math.ceil(opening / 14) * 10;
            left[code] += quantity;
            rows.push([date(number), code, "In", quantity]);
        }
        const quantity = Math.min(left[code], between(next, 1, Math.ceil(opening / 9)));
        if (next() < 0.42 && quantity) {
            left[code] -= quantity;
            rows.push([date(number), code, "Out", quantity]);
        }
    }
    return { fields: ["Date", "Code", "Type", "Quantity"], rows };
}

// 05 A company with 160 employees. The departments were typed by several people.
function people() {
    const next = random(505);
    const pick = pickOf(next);
    const teams = [["Sales", 34, 0.34], ["Kitchen", 26, 0.22], ["Delivery", 24, 0.4], ["Office", 45, 0.1], ["IT", 62, 0.16]];
    const spell = { Sales: ["Sales", "Sales", "Sales", "sales", "Sales "], Kitchen: ["Kitchen", "Kitchen", "KITCHEN", "Kitchen"], Delivery: ["Delivery", "Delivery", "delivery", "Delivery "], Office: ["Office", "Office", "Office", "OFFICE"], IT: ["IT", "IT", "IT", "it"] };
    const rows = Array.from({ length: 160 }, (_, i) => {
        const [team, pay, risk] = pick([...teams, teams[0], teams[1], teams[2]]);
        const joined = day("2018-01-01") + Math.floor(next() ** 0.7 * 3190);
        const age = (day("2026-12-31") - joined) / 365;
        const rating = Math.max(1, Math.min(5, Math.round(3.3 + (next() - 0.5) * 3)));
        const left = next() < risk * (rating < 3 ? 1.5 : 0.8) && joined < day("2026-06-01") ? joined + Math.floor(120 + next() ** 1.4 * (day("2026-12-20") - joined - 120)) : "";
        const salary = Math.round(pay * (1 + age * 0.035 + (next() - 0.4) * 0.35)) * 1000;
        return [`E${1001 + i}`, pick(spell[team]), Engine.format(joined, "yyyy-mm-dd"), left && Engine.format(left, "yyyy-mm-dd"), i === 88 ? 412000 : salary, rating];
    });
    return { fields: ["Employee", "Department", "Joined", "Left", "Salary", "Rating"], rows };
}

// 06 Half a year of campaigns
function campaigns() {
    const next = random(606);
    const kinds = [["Search", 9, 0.045, 0.052, 640], ["Social", 2.6, 0.021, 0.021, 520], ["Email", 0.7, 0.032, 0.061, 560], ["Video", 3.4, 0.009, 0.026, 610]];
    const rows = [];
    for (const month of ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]) for (const [channel, price, clickRate, orderRate, basket] of kinds) {
        const shown = between(next, 30, 110) * 1000;
        const clicks = Math.round(shown * clickRate * (0.8 + next() * 0.4));
        const orders = Math.round(clicks * orderRate * (0.75 + next() * 0.5));
        const cost = Math.round((channel === "Search" ? clicks * price : channel === "Email" ? shown * 0.12 : shown * price / 25) / 100) * 100;
        rows.push([`${channel} ${month}`, channel, month, shown, clicks, orders, cost, Math.round(orders * basket * (0.9 + next() * 0.2) / 10) * 10]);
    }
    return { fields: ["Campaign", "Channel", "Month", "Shown", "Clicks", "Orders", "Cost", "Income"], rows };
}

// 08 One target for each shop and month: a second fact table, by month and not by day
const targets = { fields: ["Shop", "Date", "Target"], rows: SHOPS.flatMap(([shop, city], n) => Array.from({ length: 24 }, (_, i) => {
    const base = { Hyderabad: 3700, Delhi: 2900, Mumbai: 2900, Pune: 1900 }[city];
    return [shop, day(`${2025 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, "0")}-01`), Math.round(base * (0.9 + i * 0.012 + (n % 2) * 0.02) / 50) * 50];
})) };

// 09 What the bank has received for the orders of April, May and June
const invoices = { fields: ["Order", "Date", "City", "Amount"], rows: [4, 5, 6].flatMap((number) => month(number).map(([order, date, city, , quantity, price]) => [order, day(date), city, quantity * price])) };
function payments() {
    const next = random(909);
    const rows = [];
    invoices.rows.forEach(([order, date, , amount], i) => {
        if ([7, 23, 40, 58, 77].includes(i)) return; // not paid
        rows.push([date + between(next, 1, 24), `TH-${order}`, i === 15 ? amount - 50 : i === 49 ? amount / 2 : amount]);
        if (i === 66) rows.push([date + 27, `TH-${order}`, amount]); // paid twice
    });
    rows.push([day("2026-06-11"), "TH-9999", 730]);
    return { fields: ["Date", "Reference", "Paid"], rows: rows.sort((a, b) => a[0] - b[0]) };
}

// 10 A year of raw orders from three systems, with returns
function raw() {
    const next = random(1010);
    const pick = pickOf(next);
    const spell = { Hyderabad: ["Hyderabad", "Hyderabad", "hyderabad", "Hyd"], Delhi: ["Delhi", "Delhi", "DELHI ", "New Delhi"], Mumbai: ["Mumbai", "Mumbai", "mumbai", "Bombay"], Pune: ["Pune", "Pune", "Pune ", "PUNE"] };
    const rows = sales(420, "2026-01-01", "2026-12-31", 77).map(([order, date, city, , sold, quantity, cost]) => {
        // The finding of this project: Delhi sells many sandwiches, and many of them come back.
        const [item, price] = city === "Delhi" && next() < 0.3 ? ["Sandwich", 80] : [sold, cost];
        const weak = city === "Delhi" && item === "Sandwich" ? 0.42 : 0.03;
        return [order, Engine.format(date, "yyyy-mm-dd"), pick(spell[city]), next() < 0.12 ? ` ${item.toUpperCase()}` : item, next() < 0.02 ? "" : String(quantity), price, pick(["Shop", "Shop", "Online", "Phone"]), next() < weak ? "Yes" : "No"];
    });
    for (const at of [51, 160, 288, 370]) rows.splice(at, 0, [...rows[at - 1]]);
    return { fields: ["Order", "Day", "City", "Item", "Quantity", "Price", "Channel", "Returned"], rows };
}
Object.assign(module.exports, { marks: marks(), money: money(), stock, suppliers, movements: movements(), people: people(), campaigns: campaigns(), targets, invoices, payments: payments(), raw: raw() });

// 07 One file for each shop, and each shop exports in its own way
const shopFile = (city, seed, build) => () => {
    const next = random(seed);
    return build(sales(45, "2026-01-01", "2026-06-30", seed).map(([, date, , , item, quantity, price], i) => ({ order: `${city[0]}${201 + i}`, date: iso(date), item, quantity, price, chance: next() })));
};
const lines = (rows) => `${rows.join("\r\n")}\r\n`;
Object.assign(module.exports.files, {
    "hyderabad.csv": shopFile("Hyderabad", 71, (rows) => lines(["Order,Date,Item,Quantity,Price", ...rows.map((r) => [r.order, r.date, r.item, r.quantity, r.price].join(","))])),
    "delhi.csv": shopFile("Delhi", 72, (rows) => lines(["Order,Date,Item,Quantity,Price", ...rows.flatMap((r, i) => { const line = [r.order, r.date, r.chance < 0.2 ? r.item.toUpperCase() : r.item, r.quantity, r.price].join(","); return i === 9 || i === 30 ? [line, line] : [line]; })])),
    "mumbai.csv": shopFile("Mumbai", 73, (rows) => lines(["Order,Date,Item,Quantity,Price", ...rows.map((r) => [r.order, r.date, r.chance < 0.2 ? ` ${r.item} ` : r.item, r.chance > 0.95 ? "" : r.quantity, r.price].join(","))])),
    "pune.csv": shopFile("Pune", 74, (rows) => lines(["Order,Date,Item,Quantity,Price", ...rows.map((r) => [r.order, r.date, r.item, r.quantity, r.price].join(",")), "Total,,,," + rows.reduce((sum, r) => sum + r.quantity * r.price, 0)])),
});
