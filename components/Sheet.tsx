"use client";

import { useCallback, useEffect, useState } from "react";
import { T } from "@/lib/text";
import { Icon } from "./ui";

const EXIT_MS = 150;

/** A panel that slides up from the bottom. Tap outside or press Escape to close. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  // Leaving is softer than arriving: a short fade and a small drop, then the sheet is removed.
  const [leaving, setLeaving] = useState(false);
  const leave = useCallback(() => setLeaving(true), []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(onClose, EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && leave();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leave]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        aria-label={T.common.close}
        onClick={leave}
        className={`absolute inset-0 animate-fade bg-navy/50 transition-opacity duration-150 ease-out ${leaving ? "opacity-0" : ""}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[92dvh] w-full max-w-[430px] animate-rise overflow-y-auto rounded-t-[2rem] bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 transition-[translate,opacity] duration-150 ease-out ${
          leaving ? "translate-y-3 opacity-0" : ""
        }`}
      >
        <div aria-hidden className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button onClick={leave} aria-label={T.common.close} className="-mr-2 flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-150 active:bg-mist">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
