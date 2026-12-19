// The Helper's answers. Rules only, no AI call: each answer is built from the same numbers the screens show.
import * as calc from "./calc";
import { AppState } from "./types";

export type Question = "goal" | "restock" | "slow" | "profit";

const n = calc.formatNaira;

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function answer(question: Question, state: AppState, now: number): string {
  const month = calc.rangeFor("month", now);
  const stats = calc.productStats(state, month);

  if (question === "goal") {
    const goal = calc.salesGoal(state, now);
    if (goal.goal <= 0) return "You have not set a sales goal yet. Open Goals and budget under More and set one, then I can tell you what you need each day.";
    if (goal.reached) return `You have already reached your goal of ${n(goal.goal)} this month, with ${n(goal.soFar)} sold. Well done! You could set a higher goal.`;
    const best = calc.bestSellers(stats, "qty", 2);
    const lowIds = new Set(calc.restockList(state, month, now).map((r) => r.product.id));
    const names = joinNames(best.map((b) => b.name));
    const need = `You need ${n(goal.remaining)} more this month, about ${n(goal.perDayNeeded)} a day for the next ${goal.daysLeft} days.`;
    if (best.length === 0) return `${need} Start by recording every sale so I can see what sells best.`;
    const bothLow = best.every((b) => lowIds.has(b.id));
    const someLow = best.filter((b) => lowIds.has(b.id));
    if (bothLow) return `${need} ${names} ${best.length > 1 ? "are your fastest sellers and both are" : "is your fastest seller and it is"} running low, so restock ${best.length > 1 ? "them" : "it"} first.`;
    if (someLow.length > 0) return `${need} Your fastest sellers are ${names}. ${someLow[0].name} is running low, so restock it first.`;
    return `${need} Your fastest sellers are ${names}, so keep them in stock and offer them to every customer.`;
  }

  if (question === "restock") {
    const rows = calc.restockList(state, month, now);
    if (rows.length === 0) return "Nothing is running low right now. All your products are above the level you set.";
    const parts = rows.slice(0, 3).map((r) => `${r.product.name}: ${r.product.qty} left, buy about ${r.suggested}`);
    const rest = rows.length > 3 ? ` There are ${rows.length - 3} more in the restock list in Reports.` : "";
    return `Restock these first. ${parts.join(". ")}. I worked this out from how fast each one sold this month, to cover about ${calc.COVER_DAYS} days.${rest}`;
  }

  if (question === "slow") {
    if (state.products.length === 0) return "You have no products yet. Add them in Stock first.";
    const slow = calc.slowSellers(state, stats, "qty", 3);
    const none = slow.filter((s) => s.qty === 0);
    if (none.length > 0) return `${joinNames(none.map((s) => s.name))} ${none.length > 1 ? "have" : "has"} not sold at all this month. Try a lower price, or do not buy more until what you have is gone.`;
    const parts = slow.slice(0, 2).map((s) => `${s.name} (${s.qty} sold, ${n(s.made)} made)`);
    return `Your slowest this month are ${joinNames(parts)}. Buy less of them next time and put that money into what sells fast.`;
  }

  const week = calc.summary(state, calc.rangeFor("week", now));
  const all = calc.summary(state, month);
  if (week.salesCount === 0 && all.salesCount === 0) return "I cannot tell yet, because there are no sales this month. Record your sales and ask me again.";
  const weekLine =
    week.made >= 0
      ? `Yes. This week you made ${n(week.made)}: ${n(week.moneyIn)} came in and ${n(week.moneyOut)} went out.`
      : `Not this week. ${n(week.moneyIn)} came in but ${n(week.moneyOut)} went out, so you are down ${n(-week.made)}.`;
  const monthLine = all.made >= 0 ? `This month so far you have made ${n(all.made)}.` : `This month so far you are down ${n(-all.made)}.`;
  const personal = calc.outIn(state, month).filter((o) => o.category === "personal").reduce((sum, o) => sum + o.amount, 0);
  const extra = personal > 0 ? ` ${n(personal)} of what went out this month was for personal use.` : "";
  return `${weekLine} ${monthLine}${extra}`;
}
