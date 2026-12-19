// Every number the app shows comes from this file, so all screens agree.
// Pure functions only: no React, no storage, no reading the clock. `now` is always passed in.
import type { AppState, Customer, Product, Range, Sale } from "./types.ts";

const DAY = 24 * 60 * 60 * 1000;
/** A restock suggestion aims to cover this many days of selling. */
export const COVER_DAYS = 14;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ---------- money and dates ----------

export function formatNaira(amount: number): string {
  const digits = Math.abs(Math.round(amount)).toLocaleString("en-US");
  return `${amount < 0 ? "−" : ""}₦${digits}`;
}

export function startOfDay(at: number): number {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function addDays(at: number, days: number): number {
  const d = new Date(at);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** The week starts on Monday. */
export function startOfWeek(at: number): number {
  const d = new Date(startOfDay(at));
  return addDays(d.getTime(), -((d.getDay() + 6) % 7));
}

export function startOfMonth(at: number): number {
  const d = new Date(startOfDay(at));
  d.setDate(1);
  return d.getTime();
}

export function startOfNextMonth(at: number): number {
  const d = new Date(startOfMonth(at));
  d.setMonth(d.getMonth() + 1);
  return d.getTime();
}

/** Whole days from one moment's day to another's. Rounding keeps it right across clock changes. */
export function daysBetween(from: number, to: number): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY);
}

export function formatDay(at: number): string {
  const d = new Date(at);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function formatTime(at: number): string {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** yyyy-mm-dd in local time, the format date inputs use. */
export function toDateInput(at: number): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Names one week. Used to show the money tip once a week. */
export function weekKey(now: number): string {
  return toDateInput(startOfWeek(now));
}

export type PeriodKey = "today" | "week" | "month" | "custom";

export function rangeFor(key: Exclude<PeriodKey, "custom">, now: number): Range {
  if (key === "today") return { from: startOfDay(now), to: addDays(startOfDay(now), 1) };
  if (key === "week") return { from: startOfWeek(now), to: addDays(startOfWeek(now), 7) };
  return { from: startOfMonth(now), to: startOfNextMonth(now) };
}

/** Both dates are included. Returns null when the dates are missing or the wrong way round. */
export function customRange(fromDate: string, toDate: string): Range | null {
  const from = new Date(`${fromDate}T00:00:00`).getTime();
  const last = new Date(`${toDate}T00:00:00`).getTime();
  if (Number.isNaN(from) || Number.isNaN(last) || last < from) return null;
  return { from, to: addDays(last, 1) };
}

const inRange = (at: number, range: Range) => at >= range.from && at < range.to;

/** Days of the range that have happened so far, at least 1. */
export function elapsedDays(range: Range, now: number): number {
  const end = Math.min(range.to, addDays(startOfDay(now), 1));
  return Math.max(1, Math.round((end - range.from) / DAY));
}

// ---------- sales ----------

export const saleTotal = (sale: Sale) => sale.items.reduce((sum, i) => sum + i.price * i.qty, 0);
export const saleCost = (sale: Sale) => sale.items.reduce((sum, i) => sum + i.cost * i.qty, 0);
export const saleQty = (sale: Sale) => sale.items.reduce((sum, i) => sum + i.qty, 0);

export function salesIn(state: AppState, range: Range): Sale[] {
  return state.sales.filter((s) => inRange(s.at, range)).sort((a, b) => b.at - a.at);
}

export interface Summary {
  /** Everything customers paid. */
  moneyIn: number;
  /** What the sold items cost the owner. */
  costOfSold: number;
  /** Transport, rent, data and other money-out entries. */
  otherOut: number;
  /** costOfSold + otherOut. */
  moneyOut: number;
  /** moneyIn − costOfSold. "Made" on a single sale or a single day. */
  madeFromSales: number;
  /** moneyIn − moneyOut. Negative means a loss. */
  made: number;
  itemsSold: number;
  salesCount: number;
}

export function summary(state: AppState, range: Range): Summary {
  const sales = salesIn(state, range);
  const moneyIn = sales.reduce((sum, s) => sum + saleTotal(s), 0);
  const costOfSold = sales.reduce((sum, s) => sum + saleCost(s), 0);
  const otherOut = outIn(state, range).reduce((sum, o) => sum + o.amount, 0);
  return {
    moneyIn,
    costOfSold,
    otherOut,
    moneyOut: costOfSold + otherOut,
    madeFromSales: moneyIn - costOfSold,
    made: moneyIn - costOfSold - otherOut,
    itemsSold: sales.reduce((sum, s) => sum + saleQty(s), 0),
    salesCount: sales.length,
  };
}

export function outIn(state: AppState, range: Range) {
  return state.moneyOut.filter((o) => inRange(o.at, range)).sort((a, b) => b.at - a.at);
}

// ---------- products ----------

export type StockStatus = "out" | "low" | "ok";

export function stockStatus(product: Product): StockStatus {
  if (product.qty <= 0) return "out";
  return product.qty <= product.lowLevel ? "low" : "ok";
}

export interface ProductStat {
  id: string;
  name: string;
  pic: string;
  /** Quantity sold in the period. */
  qty: number;
  moneyIn: number;
  /** Money in minus what those items cost. */
  made: number;
}

/** One row per product the shop has now (zero if unsold), plus deleted products that sold in the period. */
export function productStats(state: AppState, range: Range): ProductStat[] {
  const rows = new Map<string, ProductStat>();
  for (const p of state.products) rows.set(p.id, { id: p.id, name: p.name, pic: p.pic, qty: 0, moneyIn: 0, made: 0 });
  for (const sale of salesIn(state, range)) {
    for (const item of sale.items) {
      const row = rows.get(item.productId) ?? { id: item.productId, name: item.name, pic: item.pic, qty: 0, moneyIn: 0, made: 0 };
      row.qty += item.qty;
      row.moneyIn += item.price * item.qty;
      row.made += (item.price - item.cost) * item.qty;
      rows.set(item.productId, row);
    }
  }
  return [...rows.values()];
}

export type RankBy = "qty" | "made";

/** Best sellers: highest first, only products that sold. */
export function bestSellers(stats: ProductStat[], by: RankBy, count = 5): ProductStat[] {
  return stats
    .filter((s) => s.qty > 0)
    .sort((a, b) => b[by] - a[by] || a.name.localeCompare(b.name))
    .slice(0, count);
}

/** Slow sellers: lowest first, only products the shop still lists. */
export function slowSellers(state: AppState, stats: ProductStat[], by: RankBy, count = 5): ProductStat[] {
  const listed = new Set(state.products.map((p) => p.id));
  return stats
    .filter((s) => listed.has(s.id))
    .sort((a, b) => a[by] - b[by] || a.name.localeCompare(b.name))
    .slice(0, count);
}

export interface RestockRow {
  product: Product;
  status: "out" | "low";
  /** Average sold per day in the period. */
  perDay: number;
  /** How many to buy to cover COVER_DAYS at that pace, and never less than twice the low level. */
  suggested: number;
}

export function restockList(state: AppState, range: Range, now: number): RestockRow[] {
  const days = elapsedDays(range, now);
  const sold = new Map(productStats(state, range).map((s) => [s.id, s.qty]));
  return state.products
    .filter((p) => stockStatus(p) !== "ok")
    .map((product) => {
      const perDay = (sold.get(product.id) ?? 0) / days;
      const target = Math.max(Math.ceil(perDay * COVER_DAYS), product.lowLevel * 2);
      return {
        product,
        status: stockStatus(product) as "out" | "low",
        perDay,
        suggested: Math.max(1, target - Math.max(product.qty, 0)),
      };
    })
    .sort((a, b) => a.product.qty - b.product.qty || b.perDay - a.perDay);
}

// ---------- over time ----------

export interface DayBar {
  day: number;
  total: number;
}

/** Money in for each day of the range that has happened, most recent 31 days at most. */
export function dailySales(state: AppState, range: Range, now: number): DayBar[] {
  const days = elapsedDays(range, now);
  const shown = Math.min(days, 31);
  const first = addDays(range.from, days - shown);
  const bars: DayBar[] = Array.from({ length: shown }, (_, i) => ({ day: addDays(first, i), total: 0 }));
  for (const sale of state.sales) {
    const index = daysBetween(first, sale.at);
    if (inRange(sale.at, range) && index >= 0 && index < shown) bars[index].total += saleTotal(sale);
  }
  return bars;
}

export interface Projection {
  madeSoFar: number;
  perDay: number;
  /** An estimate: the average daily "made" so far, carried to the end of the month, to the nearest ₦100. */
  projected: number;
  daysElapsed: number;
  daysInMonth: number;
}

export function projection(state: AppState, now: number): Projection {
  const month = rangeFor("month", now);
  const daysElapsed = elapsedDays(month, now);
  const daysInMonth = daysBetween(month.from, month.to);
  const madeSoFar = summary(state, month).made;
  const perDay = madeSoFar / daysElapsed;
  return { madeSoFar, perDay, projected: Math.round((perDay * daysInMonth) / 100) * 100, daysElapsed, daysInMonth };
}

// ---------- goals, budget, customers ----------

export interface GoalStatus {
  goal: number;
  soFar: number;
  /** 0 to 1. */
  progress: number;
  remaining: number;
  /** Days left this month, counting today. */
  daysLeft: number;
  perDayNeeded: number;
  /** Where sales should be by today to finish on the goal. */
  expectedByNow: number;
  ahead: boolean;
  reached: boolean;
}

export function salesGoal(state: AppState, now: number): GoalStatus {
  const month = rangeFor("month", now);
  const daysInMonth = daysBetween(month.from, month.to);
  const daysElapsed = elapsedDays(month, now);
  const goal = state.goals.sales;
  const soFar = summary(state, month).moneyIn;
  const remaining = Math.max(0, goal - soFar);
  const daysLeft = daysInMonth - daysElapsed + 1;
  const expectedByNow = (goal * daysElapsed) / daysInMonth;
  return {
    goal,
    soFar,
    progress: goal > 0 ? Math.min(1, soFar / goal) : 0,
    remaining,
    daysLeft,
    perDayNeeded: Math.ceil(remaining / daysLeft),
    expectedByNow,
    ahead: soFar >= expectedByNow,
    reached: goal > 0 && soFar >= goal,
  };
}

export function newCustomersThisMonth(state: AppState, now: number): Customer[] {
  const month = rangeFor("month", now);
  return state.customers.filter((c) => inRange(c.since, month));
}

export interface BudgetStatus {
  limit: number;
  spent: number;
  progress: number;
  left: number;
  over: boolean;
}

/** The budget covers money-out entries (transport, rent and so on), not stock. */
export function budgetStatus(state: AppState, now: number): BudgetStatus {
  const limit = state.goals.budget;
  const spent = summary(state, rangeFor("month", now)).otherOut;
  return { limit, spent, progress: limit > 0 ? Math.min(1, spent / limit) : 0, left: limit - spent, over: limit > 0 && spent > limit };
}

export interface CustomerStat {
  customer: Customer;
  purchases: number;
  spent: number;
  isNew: boolean;
}

export function customerStats(state: AppState, now: number): CustomerStat[] {
  const fresh = new Set(newCustomersThisMonth(state, now).map((c) => c.id));
  return state.customers
    .map((customer) => {
      const sales = state.sales.filter((s) => s.customerId === customer.id);
      return { customer, purchases: sales.length, spent: sales.reduce((sum, s) => sum + saleTotal(s), 0), isNew: fresh.has(customer.id) };
    })
    .sort((a, b) => b.spent - a.spent || a.customer.name.localeCompare(b.customer.name));
}

// ---------- what needs attention ----------

export type Attention =
  | { kind: "out"; product: Product }
  | { kind: "low"; product: Product }
  | { kind: "goal"; goal: GoalStatus }
  | { kind: "ok" };

/** One thing only, by priority: run out, then running low, then a goal that is behind. */
export function attention(state: AppState, now: number): Attention {
  const out = state.products.find((p) => stockStatus(p) === "out");
  if (out) return { kind: "out", product: out };
  const low = [...state.products].sort((a, b) => a.qty - b.qty).find((p) => stockStatus(p) === "low");
  if (low) return { kind: "low", product: low };
  const goal = salesGoal(state, now);
  if (goal.goal > 0 && !goal.ahead && !goal.reached) return { kind: "goal", goal };
  return { kind: "ok" };
}
