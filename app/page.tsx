"use client";

import { ArrowRight, Ban, Target, ThumbsUp, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Bar, btnPrimary, card } from "@/components/ui";
import { attention, formatDay, formatNaira, rangeFor, salesGoal, summary } from "@/lib/calc";
import { useApp } from "@/lib/store";
import { T } from "@/lib/text";

export default function HomePage() {
  const { state, now } = useApp();
  const today = summary(state, rangeFor("today", now));
  const week = summary(state, rangeFor("week", now));
  const goal = salesGoal(state, now);
  const alert = attention(state, now);
  const hour = new Date(now).getHours();
  const greeting = hour < 12 ? T.home.morning : hour < 17 ? T.home.afternoon : T.home.evening;

  const weekLine = week.salesCount === 0 && week.otherOut === 0 ? T.home.weekEven : week.made >= 0 ? T.home.weekProfit(formatNaira(week.made)) : T.home.weekLoss(formatNaira(-week.made));

  const noteIcon = "h-9 w-9 shrink-0 text-blue-deep";
  const note =
    alert.kind === "out"
      ? { icon: <Ban aria-hidden className={noteIcon} />, title: T.home.out(alert.product.name), hint: T.home.outHint, href: "/stock", go: T.home.goTo.stock }
      : alert.kind === "low"
        ? { icon: <TriangleAlert aria-hidden className={noteIcon} />, title: T.home.low(alert.product.name, alert.product.qty), hint: T.home.lowHint, href: "/stock", go: T.home.goTo.stock }
        : alert.kind === "goal"
          ? { icon: <Target aria-hidden className={noteIcon} />, title: T.home.goalBehind(formatNaira(alert.goal.expectedByNow - alert.goal.soFar)), hint: T.home.goalHint(formatNaira(alert.goal.perDayNeeded)), href: "/more/goals", go: T.home.goTo.goals }
          : null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-extrabold">{greeting}</h1>
        <p className="text-muted">{formatDay(now)}</p>
      </div>

      <section aria-label={T.sell.today} className="rounded-[2rem] bg-navy p-5 text-white">
        <p className="text-blue-line">{T.home.soldToday}</p>
        <p className="text-5xl font-extrabold tracking-tight tabular-nums">{formatNaira(today.moneyIn)}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-sm text-blue-line">{T.home.madeToday}</p>
            <p className="text-2xl font-extrabold tabular-nums">{formatNaira(today.madeFromSales)}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-sm text-blue-line">{T.home.itemsToday}</p>
            <p className="text-2xl font-extrabold tabular-nums">{today.itemsSold}</p>
          </div>
        </div>
      </section>

      <Link href="/sell" className={btnPrimary}>
        <span aria-hidden className="text-2xl leading-none">
          +
        </span>
        {T.home.sell}
      </Link>

      <section aria-labelledby="attention-title" className="rounded-3xl border-2 border-blue-line bg-blue-soft p-4">
        <h2 id="attention-title" className="text-sm font-bold uppercase tracking-wide text-muted">
          {T.home.attention}
        </h2>
        {note ? (
          <Link href={note.href} className="mt-1 flex items-center gap-3">
            {note.icon}
            <span className="flex-1 leading-snug">
              <span className="block text-lg font-extrabold">{note.title}</span>
              <span className="block text-muted">{note.hint}</span>
              <span className="mt-1 flex items-center gap-1 font-bold text-blue-deep underline underline-offset-2">
                {note.go}
                <ArrowRight aria-hidden className="h-4 w-4" />
              </span>
            </span>
          </Link>
        ) : (
          <p className="mt-1 flex items-center gap-3">
            <ThumbsUp aria-hidden className={noteIcon} />
            <span className="leading-snug">
              <span className="block text-lg font-extrabold">{T.home.allGood}</span>
              <span className="block text-muted">{T.home.allGoodHint}</span>
            </span>
          </p>
        )}
      </section>

      <section aria-labelledby="goal-title" className={card}>
        <h2 id="goal-title" className="font-extrabold">
          {T.home.goal}
        </h2>
        {goal.goal > 0 ? (
          <Link href="/more/goals" className="mt-2 block">
            <Bar value={goal.progress} label={T.home.goal} />
            <span className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-lg font-extrabold tabular-nums">{T.home.goalLine(formatNaira(goal.soFar), formatNaira(goal.goal))}</span>
              <span className="text-sm text-muted">{goal.reached ? T.goals.reached : goal.ahead ? T.goals.ahead : T.goals.behind}</span>
            </span>
          </Link>
        ) : (
          <>
            <p className="mt-1 text-muted">{T.home.noGoal}</p>
            <Link href="/more/goals" className="mt-2 inline-flex min-h-12 items-center gap-1 font-bold text-blue-deep underline underline-offset-2">
              {T.home.setGoal}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </>
        )}
      </section>

      <p className="flex items-center gap-3 rounded-3xl bg-mist p-4 text-lg font-semibold leading-snug">
        {week.made >= 0 ? <TrendingUp aria-hidden className="h-6 w-6 shrink-0 text-blue-deep" /> : <TrendingDown aria-hidden className="h-6 w-6 shrink-0" />}
        {weekLine}
      </p>
    </div>
  );
}
