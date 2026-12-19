"use client";

import { Hourglass, PartyPopper, Target, ThumbsUp, TriangleAlert, Users, Wallet } from "lucide-react";
import { Field } from "@/components/Field";
import { Bar, card, PageTitle, toNumber } from "@/components/ui";
import { budgetStatus, formatNaira, newCustomersThisMonth, salesGoal } from "@/lib/calc";
import { useApp } from "@/lib/store";
import { T } from "@/lib/text";

const shown = (value: number) => (value > 0 ? String(value) : "");

export default function GoalsPage() {
  const { state, now, setGoals } = useApp();
  const goal = salesGoal(state, now);
  const budget = budgetStatus(state, now);
  const fresh = newCustomersThisMonth(state, now).length;
  const wanted = state.goals.customers;

  return (
    <div className="flex flex-col gap-4">
      <PageTitle back="/more">{T.goals.title}</PageTitle>

      <section className={card}>
        <Field icon={<Target aria-hidden className="h-5 w-5 shrink-0 text-blue-deep" />} label={T.goals.sales} kind="money" value={shown(state.goals.sales)} onChange={(v) => setGoals({ sales: toNumber(v) })} />
        {goal.goal > 0 ? (
          <div className="mt-3">
            <Bar value={goal.progress} label={T.goals.sales} />
            <p className="mt-2 text-xl font-extrabold tabular-nums">{T.goals.soFar(formatNaira(goal.soFar), formatNaira(goal.goal))}</p>
            <p className="flex items-center gap-2 font-semibold">
              {goal.reached ? <PartyPopper aria-hidden className="h-5 w-5 shrink-0 text-blue-deep" /> : goal.ahead ? <ThumbsUp aria-hidden className="h-5 w-5 shrink-0 text-blue-deep" /> : <Hourglass aria-hidden className="h-5 w-5 shrink-0" />}
              {goal.reached ? T.goals.reached : goal.ahead ? T.goals.ahead : T.goals.behind}
            </p>
            {!goal.reached && <p className="text-muted">{T.goals.need(formatNaira(goal.perDayNeeded), goal.daysLeft)}</p>}
          </div>
        ) : (
          <p className="mt-2 text-muted">{T.goals.notSet}</p>
        )}
      </section>

      <section className={card}>
        <Field icon={<Users aria-hidden className="h-5 w-5 shrink-0 text-blue-deep" />} label={T.goals.customers} kind="count" value={shown(wanted)} onChange={(v) => setGoals({ customers: toNumber(v) })} />
        {wanted > 0 ? (
          <div className="mt-3">
            <Bar value={fresh / wanted} label={T.goals.customers} />
            <p className="mt-2 text-xl font-extrabold">{T.goals.customersLine(fresh, wanted)}</p>
            {fresh >= wanted && (
              <p className="flex items-center gap-2 font-semibold">
                <PartyPopper aria-hidden className="h-5 w-5 shrink-0 text-blue-deep" />
                {T.goals.reached}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-2 text-muted">{T.goals.notSet}</p>
        )}
      </section>

      <section className={card}>
        <Field icon={<Wallet aria-hidden className="h-5 w-5 shrink-0 text-blue-deep" />} label={T.goals.budget} kind="money" value={shown(state.goals.budget)} hint={T.goals.budgetHint} onChange={(v) => setGoals({ budget: toNumber(v) })} />
        {budget.limit > 0 ? (
          <div className="mt-3">
            <Bar value={budget.progress} label={T.goals.budget} strong={budget.over} />
            <p className="mt-2 text-xl font-extrabold tabular-nums">{T.goals.spent(formatNaira(budget.spent), formatNaira(budget.limit))}</p>
            <p className={budget.over ? "flex items-center gap-2 font-bold" : "text-muted"}>
              {budget.over && <TriangleAlert aria-hidden className="h-5 w-5 shrink-0" />}
              {budget.over ? T.goals.over(formatNaira(-budget.left)) : T.goals.left(formatNaira(budget.left))}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-muted">{T.goals.notSet}</p>
        )}
      </section>
    </div>
  );
}
