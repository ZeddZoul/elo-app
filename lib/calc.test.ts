// Run with: npm test
import assert from "node:assert/strict";
import test from "node:test";
import * as calc from "./calc.ts";
import type { AppState, Product, Sale } from "./types.ts";

const at = (day: number, hour = 12) => new Date(2026, 5, day, hour).getTime(); // June 2026, 30 days
const NOW = at(10, 15);

const product = (id: string, qty: number, lowLevel = 5): Product => ({ id, name: id, pic: "📦", qty, cost: 100, price: 150, lowLevel });
const sale = (id: string, when: number, productId: string, qty: number, price = 150, customerId: string | null = null): Sale => ({
  id,
  at: when,
  customerId,
  items: [{ productId, name: productId, pic: "📦", qty, price, cost: 100 }],
});

const state: AppState = {
  pictures: [],
  products: [product("rice", 0), product("soap", 3), product("milk", 40)],
  sales: [
    sale("s1", at(10, 9), "rice", 2, 150, "c1"), // today: in 300, cost 200
    sale("s2", at(9), "soap", 4, 125), // yesterday, negotiated: in 500, cost 400
    sale("s3", at(2), "rice", 10, 150, "c1"), // earlier this month: in 1500, cost 1000
    sale("s4", new Date(2026, 4, 28, 12).getTime(), "milk", 5), // last month
  ],
  moneyOut: [
    { id: "o1", at: at(10, 8), category: "transport", amount: 250 },
    { id: "o2", at: at(3), category: "rent", amount: 400 },
  ],
  customers: [
    { id: "c1", name: "Ada", since: at(2) },
    { id: "c2", name: "Bayo", since: new Date(2026, 4, 1).getTime() },
  ],
  goals: { sales: 6000, customers: 3, budget: 500 },
  tipSeenWeek: null,
};

test("formatNaira adds separators and a minus sign", () => {
  assert.equal(calc.formatNaira(1234567), "₦1,234,567");
  assert.equal(calc.formatNaira(-500), "−₦500");
});

test("today: made is money in minus cost of sold minus other money out", () => {
  const s = calc.summary(state, calc.rangeFor("today", NOW));
  assert.deepEqual(
    { in: s.moneyIn, cost: s.costOfSold, other: s.otherOut, out: s.moneyOut, fromSales: s.madeFromSales, made: s.made, items: s.itemsSold },
    { in: 300, cost: 200, other: 250, out: 450, fromSales: 100, made: -150, items: 2 },
  );
  assert.equal(s.made, s.moneyIn - s.moneyOut);
});

test("month leaves out last month's sale", () => {
  const s = calc.summary(state, calc.rangeFor("month", NOW));
  assert.equal(s.moneyIn, 2300);
  assert.equal(s.made, 2300 - 1600 - 650);
  assert.equal(s.salesCount, 3);
});

test("custom range includes both end dates", () => {
  const range = calc.customRange("2026-06-02", "2026-06-09");
  assert.ok(range);
  assert.equal(calc.summary(state, range).moneyIn, 2000);
  assert.equal(calc.customRange("2026-06-09", "2026-06-02"), null);
});

test("best and slow sellers", () => {
  const stats = calc.productStats(state, calc.rangeFor("month", NOW));
  assert.deepEqual(calc.bestSellers(stats, "qty").map((s) => s.id), ["rice", "soap"]);
  assert.deepEqual(calc.bestSellers(stats, "made").map((s) => [s.id, s.made]), [["rice", 600], ["soap", 100]]);
  assert.deepEqual(calc.slowSellers(state, stats, "qty").map((s) => s.id), ["milk", "soap", "rice"]);
});

test("restock list: out first, suggestion covers 14 days at the period's pace", () => {
  const rows = calc.restockList(state, calc.rangeFor("month", NOW), NOW);
  assert.deepEqual(rows.map((r) => [r.product.id, r.status]), [["rice", "out"], ["soap", "low"]]);
  // rice: 12 sold in 10 days = 1.2 a day, 14 days = 17 (rounded up), nothing left
  assert.equal(rows[0].suggested, 17);
  // soap: 0.4 a day = 6, but never below twice the low level (10), minus the 3 left
  assert.equal(rows[1].suggested, 7);
});

test("projection carries the daily average to month end", () => {
  const p = calc.projection(state, NOW);
  assert.equal(p.daysElapsed, 10);
  assert.equal(p.daysInMonth, 30);
  assert.equal(p.madeSoFar, 50);
  assert.equal(p.projected, 200); // 5 a day for 30 days is 150, shown to the nearest 100
});

test("sales goal: behind, with what is needed per day", () => {
  const g = calc.salesGoal(state, NOW);
  assert.equal(g.soFar, 2300);
  assert.equal(g.remaining, 3700);
  assert.equal(g.daysLeft, 21);
  assert.equal(g.perDayNeeded, Math.ceil(3700 / 21));
  assert.equal(g.expectedByNow, 2000);
  assert.equal(g.ahead, true);
  assert.equal(calc.salesGoal({ ...state, goals: { ...state.goals, sales: 9000 } }, NOW).ahead, false);
});

test("budget, customers and attention", () => {
  const b = calc.budgetStatus(state, NOW);
  assert.deepEqual([b.spent, b.left, b.over], [650, -150, true]);
  assert.deepEqual(calc.newCustomersThisMonth(state, NOW).map((c) => c.name), ["Ada"]);
  const [top] = calc.customerStats(state, NOW);
  assert.deepEqual([top.customer.name, top.purchases, top.spent, top.isNew], ["Ada", 2, 1800, true]);
  assert.equal(calc.attention(state, NOW).kind, "out");
  const noOut = { ...state, products: [product("soap", 3), product("milk", 40)] };
  assert.equal(calc.attention(noOut, NOW).kind, "low");
  const behind = { ...state, products: [product("milk", 40)], goals: { ...state.goals, sales: 9000 } };
  assert.equal(calc.attention(behind, NOW).kind, "goal");
});

test("daily bars cover each day so far", () => {
  const bars = calc.dailySales(state, calc.rangeFor("month", NOW), NOW);
  assert.equal(bars.length, 10);
  assert.deepEqual([bars[1].total, bars[8].total, bars[9].total], [1500, 500, 300]);
});
