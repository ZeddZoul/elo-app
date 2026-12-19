"use client";

import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Camera } from "lucide-react";
import Link from "next/link";
import { ProductPic } from "@/components/ProductPic";
import { btnGhost } from "@/components/ui";
import { bestSellers, formatDay, formatNaira } from "@/lib/calc";
import { APP_NAME, T } from "@/lib/text";
import { useReport } from "@/lib/useReport";

/** A clean summary of the picked period, laid out for a screenshot. */
export default function ShareReportPage() {
  const { now, label, totals, stats } = useReport();
  const top = bestSellers(stats, "qty", 3);
  const headline = totals.made > 0 ? T.reports.made : totals.made < 0 ? T.reports.lost : T.reports.even;

  return (
    <div className="flex flex-1 flex-col gap-4 pt-4">
      <article className="rounded-[2rem] border-2 border-navy p-5">
        <header className="flex items-baseline justify-between">
          <span className="text-2xl font-extrabold tracking-tight text-blue-deep">{APP_NAME}</span>
          <span className="text-sm text-muted">{formatDay(now)}</span>
        </header>
        <p className="mt-4 font-semibold text-muted">{label}</p>
        <p className="mt-2 text-lg">{headline}</p>
        <p className="text-5xl font-extrabold tracking-tight tabular-nums">{formatNaira(Math.abs(totals.made))}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-blue-soft p-3">
            <dt className="flex items-center gap-1 text-sm text-muted">
              <ArrowDownLeft aria-hidden className="h-4 w-4" />
              {T.reports.moneyIn}
            </dt>
            <dd className="text-xl font-extrabold tabular-nums">{formatNaira(totals.moneyIn)}</dd>
          </div>
          <div className="rounded-2xl bg-mist p-3">
            <dt className="flex items-center gap-1 text-sm text-muted">
              <ArrowUpRight aria-hidden className="h-4 w-4" />
              {T.reports.moneyOut}
            </dt>
            <dd className="text-xl font-extrabold tabular-nums">{formatNaira(totals.moneyOut)}</dd>
          </div>
        </dl>

        <p className="mt-3 text-muted">
          {T.sell.items(totals.itemsSold)} · {totals.salesCount} {totals.salesCount === 1 ? "sale" : "sales"}
        </p>

        {top.length > 0 && (
          <>
            <h2 className="mt-5 font-extrabold">{T.reports.shareTop}</h2>
            <ol className="mt-1">
              {top.map((row, i) => (
                <li key={row.id} className="flex items-center gap-2 border-t border-line py-2">
                  <span className="w-5 font-bold text-muted">{i + 1}</span>
                  <ProductPic pic={row.pic} className="h-9 w-9" />
                  <span className="flex-1 font-semibold">{row.name}</span>
                  <span className="font-bold tabular-nums">{T.reports.sold(row.qty)}</span>
                </li>
              ))}
            </ol>
          </>
        )}
        <p className="mt-4 text-center text-sm text-muted">
          {T.reports.shareMade} {APP_NAME}
        </p>
      </article>

      <p className="flex items-center justify-center gap-2 text-center text-muted">
        <Camera aria-hidden className="h-5 w-5 shrink-0" />
        {T.reports.shareHint}
      </p>
      <Link href="/reports" className={btnGhost}>
        <ArrowLeft aria-hidden className="h-5 w-5" />
        {T.common.back}
      </Link>
    </div>
  );
}
