"use client";

import { ArrowDownLeft, ArrowUpRight, LucideIcon, Share2, ShoppingCart, Sparkles, Trophy, Turtle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/Field";
import { ProductPic } from "@/components/ProductPic";
import { btnPrimary, card, PageTitle, tag } from "@/components/ui";
import { bestSellers, dailySales, formatDay, formatNaira, PeriodKey, ProductStat, projection, RankBy, restockList, slowSellers } from "@/lib/calc";
import { useApp } from "@/lib/store";
import { T } from "@/lib/text";
import { useReport } from "@/lib/useReport";

const PERIODS: PeriodKey[] = ["today", "week", "month", "custom"];

export default function ReportsPage() {
  const { setReport } = useApp();
  const { state, now, report, valid, range, totals, stats } = useReport();
  const [by, setBy] = useState<RankBy>("qty");

  const best = bestSellers(stats, by);
  const slow = slowSellers(state, stats, by);
  const restock = restockList(state, range, now);
  const bars = dailySales(state, range, now);
  const peak = Math.max(1, ...bars.map((b) => b.total));
  const estimate = projection(state, now);
  const headline = totals.made > 0 ? T.reports.made : totals.made < 0 ? T.reports.lost : T.reports.even;

  return (
    <div className="flex flex-col gap-5">
      <PageTitle>{T.reports.title}</PageTitle>

      <div role="group" aria-label={T.reports.title} className="grid grid-cols-4 gap-1 rounded-2xl bg-mist p-1">
        {PERIODS.map((key) => (
          <button
            key={key}
            onClick={() => setReport({ key })}
            aria-pressed={report.key === key}
            className={`min-h-12 rounded-xl px-1 text-sm font-bold leading-tight ${report.key === key ? "bg-navy text-white" : "text-muted"}`}
          >
            {T.reports.periods[key]}
          </button>
        ))}
      </div>

      {report.key === "custom" && (
        <div className="grid grid-cols-2 gap-3">
          <Field label={T.reports.from} kind="date" value={report.from} onChange={(from) => setReport({ from })} />
          <Field label={T.reports.to} kind="date" value={report.to} onChange={(to) => setReport({ to })} />
          {!valid && (
            <p role="alert" className="col-span-2 font-semibold">
              {T.reports.badDates}
            </p>
          )}
        </div>
      )}

      <section aria-label={headline} className={`rounded-[2rem] p-5 ${totals.made < 0 ? "border-2 border-navy bg-white" : "bg-navy text-white"}`}>
        <p className={totals.made < 0 ? "text-muted" : "text-blue-line"}>{headline}</p>
        <p className="text-5xl font-extrabold tracking-tight tabular-nums">{formatNaira(Math.abs(totals.made))}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          <div className={`rounded-2xl p-3 ${totals.made < 0 ? "bg-mist" : "bg-white/10"}`}>
            <dt className="flex items-center gap-1 text-sm opacity-80">
              <ArrowDownLeft aria-hidden className="h-4 w-4" />
              {T.reports.moneyIn}
            </dt>
            <dd className="text-xl font-extrabold tabular-nums">{formatNaira(totals.moneyIn)}</dd>
          </div>
          <div className={`rounded-2xl p-3 ${totals.made < 0 ? "bg-mist" : "bg-white/10"}`}>
            <dt className="flex items-center gap-1 text-sm opacity-80">
              <ArrowUpRight aria-hidden className="h-4 w-4" />
              {T.reports.moneyOut}
            </dt>
            <dd className="text-xl font-extrabold tabular-nums">{formatNaira(totals.moneyOut)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm opacity-80">
          {T.reports.outStock} {formatNaira(totals.costOfSold)} · {T.reports.outOther} {formatNaira(totals.otherOut)}
        </p>
      </section>

      <Link href="/reports/share" className={btnPrimary}>
        <Share2 aria-hidden className="h-5 w-5" />
        {T.reports.share}
      </Link>

      <section aria-labelledby="time-title" className={`${card} !p-6`}>
        <h2 id="time-title" className="text-lg font-extrabold">
          {T.reports.overTime}
        </h2>
        <div className="mt-5 flex h-40 items-end gap-1.5" role="img" aria-label={bars.map((b) => `${formatDay(b.day)}: ${formatNaira(b.total)}`).join(", ")}>
          {bars.map((b) => (
            <div key={b.day} className="flex h-full flex-1 items-end rounded-t bg-mist">
              <div className="w-full rounded-t bg-blue" style={{ height: `${Math.round((b.total / peak) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-sm text-muted">
          <span>{formatDay(bars[0].day)}</span>
          <span className="font-bold text-navy">{formatNaira(peak === 1 ? 0 : peak)}</span>
          <span>{formatDay(bars[bars.length - 1].day)}</span>
        </div>
      </section>

      <div role="group" aria-label={T.reports.best} className="grid grid-cols-2 gap-1 rounded-2xl bg-mist p-1">
        {(["qty", "made"] as const).map((key) => (
          <button key={key} onClick={() => setBy(key)} aria-pressed={by === key} className={`min-h-12 rounded-xl font-bold ${by === key ? "bg-navy text-white" : "text-muted"}`}>
            {key === "qty" ? T.reports.byQty : T.reports.byMade}
          </button>
        ))}
      </div>
      <Ranking icon={Trophy} title={T.reports.best} rows={best} by={by} strong />
      <Ranking icon={Turtle} title={T.reports.slow} rows={slow} by={by} />

      <section aria-labelledby="restock-title" className={`${card} !p-6`}>
        <h2 id="restock-title" className="flex items-center gap-2 text-xl font-extrabold">
          <ShoppingCart aria-hidden className="h-6 w-6 text-blue-deep" />
          {T.reports.restock}
        </h2>
        {restock.length === 0 ? (
          <p className="mt-1 text-muted">{T.reports.restockNone}</p>
        ) : (
          <ul className="mt-2">
            {restock.map((row) => (
              <li key={row.product.id} className="flex items-center gap-4 border-b border-line py-5 last:border-0 last:pb-0">
                <ProductPic pic={row.product.pic} className="h-14 w-14" />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-lg font-bold">{row.product.name}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {row.status === "out" ? T.stock.out : T.stock.left(row.product.qty)} · {row.perDay > 0 ? T.reports.perDay(row.perDay.toFixed(1)) : T.reports.notSelling}
                  </span>
                </span>
                <span className={`${tag} bg-blue text-navy`}>{T.reports.buy(row.suggested)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="estimate-title" className="rounded-3xl border-2 border-dashed border-blue-line bg-blue-soft p-6">
        <h2 id="estimate-title" className="flex items-center gap-2 font-extrabold">
          <Sparkles aria-hidden className="h-5 w-5 text-blue-deep" />
          {T.reports.projection}
        </h2>
        <p className="mt-3 text-xl font-semibold leading-snug">
          {estimate.projected >= 0 ? T.reports.projectionLine(formatNaira(estimate.projected)) : T.reports.projectionLoss(formatNaira(-estimate.projected))}
        </p>
        <p className="mt-3 text-sm text-muted">{T.reports.estimate}</p>
      </section>
    </div>
  );
}

function Ranking({ icon: Glyph, title, rows, by, strong }: { icon: LucideIcon; title: string; rows: ProductStat[]; by: RankBy; strong?: boolean }) {
  const peak = Math.max(1, ...rows.map((r) => Math.abs(r[by])));
  return (
    <section aria-label={title} className={`${card} !p-6`}>
      <h2 className="flex items-center gap-2 text-xl font-extrabold">
        <Glyph aria-hidden className="h-6 w-6 text-blue-deep" />
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="mt-1 text-muted">{T.reports.nothingSold}</p>
      ) : (
        <ol className="mt-5 flex flex-col gap-6">
          {rows.map((row) => (
            <li key={row.id}>
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-3 text-lg font-semibold">
                  <ProductPic pic={row.pic} className="h-9 w-9" />
                  <span className="truncate">{row.name}</span>
                </span>
                <span className="shrink-0 text-lg font-extrabold tabular-nums">{by === "qty" ? T.reports.sold(row.qty) : formatNaira(row.made)}</span>
              </div>
              <div aria-hidden className="mt-2.5 h-3 overflow-hidden rounded-full bg-mist">
                <div className={`h-full rounded-full ${strong ? "bg-blue" : "bg-blue-line"}`} style={{ width: `${Math.max(2, Math.round((Math.abs(row[by]) / peak) * 100))}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
