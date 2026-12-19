"use client";

import { addDays, customRange, formatDay, productStats, rangeFor, summary } from "./calc";
import { useApp } from "./store";
import { T } from "./text";

/** The period picked on Reports and its numbers. Reports and the share view both read this, so they always match. */
export function useReport() {
  const { state, now, report } = useApp();
  const range = report.key === "custom" ? customRange(report.from, report.to) : rangeFor(report.key, now);
  const safe = range ?? rangeFor("today", now);
  const days = `${formatDay(safe.from)} to ${formatDay(addDays(safe.to, -1))}`;
  const label = report.key === "today" ? `${T.reports.periods.today}, ${formatDay(now)}` : report.key === "custom" ? days : `${T.reports.periods[report.key]}, ${days}`;
  return { state, now, report, valid: range !== null, range: safe, label, totals: summary(state, safe), stats: productStats(state, safe) };
}
