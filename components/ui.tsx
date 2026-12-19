"use client";

import Link from "next/link";
import { useEffect } from "react";
import { T } from "@/lib/text";

// Shared looks. Blue fills carry navy text, because white on Dodger Blue is too faint to read.
export const btnPrimary =
  "flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-blue px-5 text-lg font-bold text-navy transition-transform duration-150 ease-out active:scale-[0.96] disabled:bg-line disabled:text-muted";
export const btnGhost =
  "flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-4 font-bold text-navy transition-[scale,background-color] duration-150 ease-out active:scale-[0.96] active:bg-mist";
// Outer radius = inner radius + padding: 16px inner surfaces sit 16px inside a 32px card.
export const card = "rounded-[2rem] bg-white p-4 shadow-card";
export const tag = "inline-flex items-center rounded-full px-2.5 py-1 text-sm font-bold";

export function PageTitle({ children, back }: { children: React.ReactNode; back?: string }) {
  return (
    <div className="flex items-center gap-2">
      {back && (
        <Link href={back} aria-label={T.common.back} className="-ml-2 flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-150 active:bg-mist">
          <Icon name="back" />
        </Link>
      )}
      <h1 className="text-2xl font-extrabold">{children}</h1>
    </div>
  );
}

const ICON_PATHS = { back: "M19 12H5m6-6-6 6 6 6", close: "M6 6l12 12M18 6 6 18" };

/** Line icons drawn in the text colour, at the same 2px weight as the tab bar. */
export function Icon({ name }: { name: keyof typeof ICON_PATHS }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

/** A plain horizontal bar. `value` is 0 to 1. */
export function Bar({ value, label, strong }: { value: number; label: string; strong?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-3 w-full overflow-hidden rounded-full bg-blue-soft">
      <div className={`h-full rounded-full transition-[width] duration-300 ${strong ? "bg-navy" : "bg-blue"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/**
 * Next keeps a screen alive while the owner is on another tab. This closes sheets
 * and clears half-finished input when the screen is hidden, so it is clean on return.
 */
export function useResetOnLeave(reset: () => void) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => reset, []);
}

/** Reads a typed amount. Empty or bad input gives 0. */
export function toNumber(text: string): number {
  const value = Math.round(Number(text));
  return Number.isFinite(value) && value > 0 ? value : 0;
}
