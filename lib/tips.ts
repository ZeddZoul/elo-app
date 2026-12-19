// The weekly money tip. Eight tips, one per week in turn. Each one uses the owner's
// own numbers when they have something to say, and plain advice when they do not.
import * as calc from "./calc";
import { AppState } from "./types";

const n = calc.formatNaira;
const WEEK = 7 * 24 * 60 * 60 * 1000;

type Tip = (state: AppState, now: number) => string;

const TIPS: Tip[] = [
  (state, now) => {
    const week = calc.rangeFor("week", now);
    const personal = calc.outIn(state, week).filter((o) => o.category === "personal").reduce((sum, o) => sum + o.amount, 0);
    const made = calc.summary(state, week).madeFromSales;
    return personal > made && personal > 0
      ? `You took more out for personal use (${n(personal)}) than the shop made this week (${n(made)}). Try paying yourself one fixed amount.`
      : "Pay yourself one fixed amount each week. Leave the rest in the shop so it can grow.";
  },
  (state, now) => {
    const month = calc.rangeFor("month", now);
    const [best] = calc.bestSellers(calc.productStats(state, month), "qty", 1);
    const low = best && calc.restockList(state, month, now).find((r) => r.product.id === best.id);
    return low
      ? `${best.name} is your best seller and only ${low.product.qty} are left. Restock it before it finishes.`
      : "Restock your best sellers before they finish. An empty shelf makes no money.";
  },
  (state, now) => {
    const stats = calc.productStats(state, calc.rangeFor("month", now));
    const [slow] = calc.slowSellers(state, stats, "qty", 1);
    return slow && state.products.length > 1
      ? `${slow.name} has sold only ${slow.qty} this month. Buy less of it next time and put the money into what sells fast.`
      : "Money sitting in goods that do not sell is money you cannot use. Buy less of slow goods.";
  },
  (state, now) => {
    const budget = calc.budgetStatus(state, now);
    if (budget.limit <= 0) return "Set a monthly spending limit under More. It is easier to stop when you can see the line.";
    return budget.over
      ? `You have spent ${n(budget.spent)} this month, over your limit of ${n(budget.limit)}. Hold back on spending until month end.`
      : `You have spent ${n(budget.spent)} of your ${n(budget.limit)} limit this month. ${n(budget.left)} is left.`;
  },
  (state, now) => {
    const goal = calc.salesGoal(state, now);
    if (goal.goal <= 0) return "Set a monthly sales goal under More. A clear number is easier to chase.";
    return goal.reached
      ? `You have passed your goal of ${n(goal.goal)} this month. Set the next one a little higher.`
      : `You need about ${n(goal.perDayNeeded)} a day to reach your goal this month. Check it each morning.`;
  },
  (state, now) => {
    const week = calc.summary(state, calc.rangeFor("week", now));
    return week.salesCount > 0
      ? `You recorded ${week.salesCount} sales this week. Keep recording every one, even the small ones, so your numbers stay true.`
      : "Record every sale, even the small ones. Small sales you forget add up to money you cannot find.";
  },
  (state, now) => {
    const [top] = calc.customerStats(state, now);
    return top && top.purchases > 1
      ? `${top.customer.name} has bought from you ${top.purchases} times. A small thank-you keeps a good customer coming back.`
      : "Ask your regular customers for their name when they buy. Customers you know come back more often.";
  },
  (state, now) => {
    const week = calc.summary(state, calc.rangeFor("week", now));
    return week.moneyIn > 0
      ? `Of the ${n(week.moneyIn)} that came in this week, ${n(week.costOfSold)} must go back into stock. Only ${n(week.madeFromSales)} is yours to plan with.`
      : "Not all the money in your hand is yours. Part of it must buy the next stock. Keep that part aside.";
  },
];

/** The tip for this week. A new one each week, going round the list. */
export function weeklyTip(state: AppState, now: number): string {
  const week = Math.floor(calc.startOfWeek(now) / WEEK);
  return TIPS[((week % TIPS.length) + TIPS.length) % TIPS.length](state, now);
}

export const TIP_COUNT = TIPS.length;
