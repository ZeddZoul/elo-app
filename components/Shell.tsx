"use client";

import { Lightbulb } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { weekKey } from "@/lib/calc";
import { useApp } from "@/lib/store";
import { APP_NAME, T } from "@/lib/text";
import { weeklyTip } from "@/lib/tips";
import { btnPrimary } from "./ui";

const ICONS = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10",
  sell: "M4 7h16l-1.5 9.5h-13zM9 7V5.5a3 3 0 0 1 6 0V7",
  stock: "M3.5 8 12 4l8.5 4v8L12 20l-8.5-4zM3.5 8 12 12l8.5-4M12 12v8",
  reports: "M5 20V11M12 20V4M19 20v-6",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

const TABS = [
  { href: "/", key: "home" },
  { href: "/sell", key: "sell" },
  { href: "/stock", key: "stock" },
  { href: "/reports", key: "reports" },
  { href: "/more", key: "more" },
] as const;

function TabBar({ pathname }: { pathname: string }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[430px] -translate-x-1/2 grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      {TABS.map((tab) => {
        const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[13px] transition-colors duration-150 ${active ? "font-bold text-navy" : "font-medium text-muted"}`}
          >
            <span className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-150 ${active ? "bg-blue" : ""}`}>
              <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={tab.key === "more" ? 3 : 2} strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS[tab.key]} />
              </svg>
            </span>
            {T.tabs[tab.key]}
          </Link>
        );
      })}
    </nav>
  );
}

/** Once a week, on Home, until the owner dismisses it. */
function WeeklyTip() {
  const { state, now, dismissTip } = useApp();
  if (state.tipSeenWeek === weekKey(now)) return null;
  return (
    <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-3">
      <div role="dialog" aria-label={T.tip.title} className="animate-rise rounded-[2rem] bg-navy p-4 text-white shadow-float">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-line">
          <Lightbulb aria-hidden className="h-4 w-4" />
          {T.tip.title}
        </p>
        <p className="mt-1 text-[17px] leading-snug">{weeklyTip(state, now)}</p>
        <button onClick={dismissTip} className={`${btnPrimary} mt-3 min-h-12 w-full text-base`}>
          {T.tip.dismiss}
        </button>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { ready } = useApp();
  const pathname = usePathname();
  // The share view is meant for a screenshot, so it has no tab bar.
  const bare = pathname.startsWith("/reports/share");

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-white">
      {/* Pages are always rendered so Next can prepare them, but stay hidden until saved data is read. */}
      <div className={ready ? "flex flex-1 flex-col" : "hidden"}>
        {!bare && (
          <header className="flex items-center justify-between px-4 pt-3">
            <span className="text-xl font-extrabold tracking-tight text-blue-deep">{APP_NAME}</span>
          </header>
        )}
        <main className={`flex flex-1 flex-col px-4 pt-2 ${bare ? "pb-6" : "pb-28"}`}>{children}</main>
        {!bare && <TabBar pathname={pathname} />}
        {ready && pathname === "/" && <WeeklyTip />}
      </div>
    </div>
  );
}
