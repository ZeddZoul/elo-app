// The demo shop. Change the products, customers and money-out entries here.
// Sales are generated for the last three weeks counting back from today, so the
// app always looks current. The same seed gives the same pattern every time.
import { addDays, rangeFor, startOfDay, summary } from "@/lib/calc";
import { SAMPLE_PICTURES } from "../lib/pics.ts";
import { AppState, Customer, MoneyOut, OutCategory, Product, Sale } from "@/lib/types";

const DAYS_OF_SALES = 21;

/** `weight` is how often the product sells compared with the others. It is not saved. */
const PRODUCTS: (Product & { weight: number })[] = [
  { id: "rice", name: "Rice (5kg)", pic: "rice", qty: 3, cost: 9000, price: 10500, lowLevel: 5, weight: 9 },
  { id: "noodles", name: "Indomie", pic: "noodles", qty: 4, cost: 350, price: 450, lowLevel: 10, weight: 10 },
  { id: "soft-drink", name: "Soft drink", pic: "soft-drink", qty: 36, cost: 300, price: 400, lowLevel: 12, weight: 8 },
  { id: "water", name: "Bottled water", pic: "water", qty: 48, cost: 150, price: 250, lowLevel: 12, weight: 7 },
  { id: "bread", name: "Bread", pic: "bread", qty: 9, cost: 1100, price: 1400, lowLevel: 4, weight: 6 },
  { id: "soap", name: "Bar soap", pic: "soap", qty: 22, cost: 400, price: 550, lowLevel: 6, weight: 4 },
  { id: "sugar", name: "Sugar (1kg)", pic: "sugar", qty: 14, cost: 1600, price: 1900, lowLevel: 5, weight: 3 },
  { id: "milk", name: "Tin milk", pic: "milk", qty: 18, cost: 700, price: 900, lowLevel: 6, weight: 3 },
  { id: "slippers", name: "Slippers", pic: "slippers", qty: 11, cost: 1800, price: 2800, lowLevel: 3, weight: 1 },
  { id: "charger", name: "Phone charger", pic: "charger", qty: 7, cost: 1500, price: 2500, lowLevel: 3, weight: 1 },
];

/** [name, days ago they first bought] */
const CUSTOMERS: [string, number][] = [
  ["Mama Tolu", 20],
  ["Chinedu", 18],
  ["Aisha", 15],
  ["Mr Bello", 9],
  ["Funke", 5],
  ["Emeka", 2],
];

/** [days ago, category, amount] */
const MONEY_OUT: [number, OutCategory, number][] = [
  [16, "transport", 3500],
  [12, "data", 2000],
  [11, "rent", 15000],
  [9, "personal", 8000],
  [6, "transport", 4000],
  [2, "personal", 6000],
  [1, "data", 1500],
  [0, "food", 1200],
];

/** Small repeatable random number maker, so the demo is the same on every phone. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSample(now: number): AppState {
  const random = seeded(20260);
  const today = startOfDay(now);
  const hour = 60 * 60 * 1000;
  const totalWeight = PRODUCTS.reduce((sum, p) => sum + p.weight, 0);
  const pick = () => {
    let roll = random() * totalWeight;
    return PRODUCTS.find((p) => (roll -= p.weight) < 0) ?? PRODUCTS[0];
  };

  const customers: Customer[] = CUSTOMERS.map(([name, ago], i) => ({ id: `c${i + 1}`, name, since: addDays(today, -ago) + 10 * hour }));

  const sales: Sale[] = [];
  for (let ago = DAYS_OF_SALES - 1; ago >= 0; ago--) {
    const day = addDays(today, -ago);
    const weekday = new Date(day).getDay();
    // Quiet Sundays, busy Saturdays.
    const count = (weekday === 0 ? 2 : weekday === 6 ? 7 : 4) + Math.floor(random() * 3);
    for (let n = 0; n < count; n++) {
      // Today's sales are placed in the hours before now, so "today" is never empty, even early in the morning.
      const at = ago === 0 ? now - 60_000 - Math.floor(random() * Math.min(now - day, 10 * hour)) : day + 8 * hour + Math.floor(random() * 11 * hour);
      const lines = 1 + Math.floor(random() * 2.4);
      const items = new Map<string, Sale["items"][number]>();
      for (let l = 0; l < lines; l++) {
        const p = pick();
        const qty = p.price < 1000 ? 1 + Math.floor(random() * 4) : 1;
        // Now and then the price is talked down a little.
        const price = random() < 0.15 ? p.price - Math.max(50, Math.round((p.price * 0.05) / 50) * 50) : p.price;
        items.set(p.id, { productId: p.id, name: p.name, pic: p.pic, qty, price, cost: p.cost });
      }
      const known = customers.filter((c) => c.since <= at);
      const buyer = random() < 0.35 && known.length > 0 ? known[Math.floor(random() * known.length)] : null;
      if (at <= now && at >= day) sales.push({ id: `s${ago}-${n}`, at, items: [...items.values()], customerId: buyer?.id ?? null });
    }
  }
  // Each customer's first visit is a sale, so nobody on the list has bought nothing.
  customers.forEach((c, i) => {
    const p = PRODUCTS[i % 5];
    sales.push({ id: `first-${c.id}`, at: c.since, customerId: c.id, items: [{ productId: p.id, name: p.name, pic: p.pic, qty: 1, price: p.price, cost: p.cost }] });
  });

  const moneyOut: MoneyOut[] = MONEY_OUT.map(([ago, category, amount], i) => ({ id: `o${i}`, at: addDays(today, -ago) + 9 * hour, category, amount })).filter(
    (o) => o.at <= now,
  );

  const state: AppState = {
    products: PRODUCTS.map(({ weight: _weight, ...product }) => product),
    pictures: SAMPLE_PICTURES,
    sales,
    moneyOut,
    customers,
    goals: { sales: 0, customers: 8, budget: 60000 },
    tipSeenWeek: null,
  };

  // The sales goal is set a little above the current pace, so the demo owner is slightly behind.
  const month = rangeFor("month", now);
  const dayOfMonth = new Date(now).getDate();
  const daysInMonth = Math.round((month.to - month.from) / (24 * hour));
  const pace = (summary(state, month).moneyIn / dayOfMonth) * daysInMonth;
  state.goals.sales = Math.max(50000, Math.ceil((pace * 1.12) / 10000) * 10000);
  return state;
}
