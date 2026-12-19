"use client";

import { ChevronRight, MessageCircle, RotateCcw, Target, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { btnGhost, PageTitle, useResetOnLeave } from "@/components/ui";
import { DEMO } from "@/lib/demo";
import { useApp } from "@/lib/store";
import { T } from "@/lib/text";

const LINKS = [
  { href: "/more/goals", icon: Target, title: T.more.goals, hint: T.more.goalsHint },
  { href: "/more/customers", icon: Users, title: T.more.customers, hint: T.more.customersHint },
  { href: "/more/helper", icon: MessageCircle, title: T.more.helper, hint: T.more.helperHint },
];

export default function MorePage() {
  const { resetDemo, clearAll } = useApp();
  const [confirm, setConfirm] = useState<"reset" | "clear" | null>(null);
  useResetOnLeave(() => setConfirm(null));

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>{T.more.title}</PageTitle>
      <ul className="flex flex-col gap-3">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="flex min-h-[72px] items-center gap-3 rounded-[2rem] bg-white p-4 shadow-card transition-[scale,background-color] duration-150 ease-out active:scale-[0.96] active:bg-mist">
              <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-soft text-blue-deep">
                <link.icon className="h-6 w-6" />
              </span>
              <span className="flex-1 leading-tight">
                <span className="block text-lg font-extrabold">{link.title}</span>
                <span className="block text-muted">{link.hint}</span>
              </span>
              <ChevronRight aria-hidden className="h-5 w-5 text-muted" />
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="data-title" className="mt-4">
        <h2 id="data-title" className="text-sm font-bold uppercase tracking-wide text-muted">
          {DEMO ? T.more.data : T.more.yourData}
        </h2>
        <div className="mt-2 flex flex-col gap-2">
          {DEMO && (
            <button onClick={() => setConfirm("reset")} className={`${btnGhost} justify-start py-2 text-left`}>
              <RotateCcw aria-hidden className="h-5 w-5 shrink-0" />
              <span className="leading-tight">
                {T.more.reset}
                <span className="block text-sm font-normal text-muted">{T.more.resetHint}</span>
              </span>
            </button>
          )}
          <button onClick={() => setConfirm("clear")} className={`${btnGhost} justify-start py-2 text-left`}>
            <Trash2 aria-hidden className="h-5 w-5 shrink-0" />
            <span className="leading-tight">
              {T.more.clear}
              <span className="block text-sm font-normal text-muted">{T.more.clearHint}</span>
            </span>
          </button>
        </div>
      </section>

      {confirm && (
        <Sheet title={confirm === "reset" ? T.more.reset : T.more.clear} onClose={() => setConfirm(null)}>
          <p className="text-lg">{confirm === "reset" ? T.more.resetConfirm : T.more.clearConfirm}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => setConfirm(null)} className={btnGhost}>
              {T.common.cancel}
            </button>
            <button
              onClick={() => {
                if (confirm === "reset") resetDemo();
                else clearAll();
                setConfirm(null);
              }}
              className="min-h-12 rounded-2xl bg-navy px-4 font-bold text-white"
            >
              {T.more.yes}
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
