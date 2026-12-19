"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { buildSample } from "@/data/sample";
import { DEMO } from "./demo";
import { PeriodKey, toDateInput, startOfMonth, weekKey } from "./calc";
import * as change from "./mutations";
import { loadState, saveState } from "./storage";
import { AppState, EMPTY_STATE, Goals, MoneyOut, OutCategory, Picture, Sale } from "./types";

/** The period picked on Reports. Kept here so the share view shows the same one. */
export interface ReportChoice {
  key: PeriodKey;
  from: string;
  to: string;
}

interface AppContext {
  state: AppState;
  /** False until saved data has been read. */
  ready: boolean;
  /** The current time, refreshed every minute. Screens read this instead of the clock while drawing. */
  now: number;
  report: ReportChoice;
  setReport: (choice: Partial<ReportChoice>) => void;
  addProduct: (input: change.ProductInput) => void;
  updateProduct: (id: string, input: change.ProductInput) => void;
  deleteProduct: (id: string) => void;
  addPicture: (src: string) => Picture;
  deletePicture: (id: string) => void;
  addStock: (id: string, qty: number, costEach: number) => void;
  saveSale: (lines: change.CartLine[], customerName: string) => Sale | null;
  undoSale: (id: string) => void;
  addMoneyOut: (category: OutCategory, amount: number) => MoneyOut;
  removeMoneyOut: (id: string) => void;
  setGoals: (goals: Partial<Goals>) => void;
  dismissTip: () => void;
  resetDemo: () => void;
  clearAll: () => void;
}

const Ctx = createContext<AppContext | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  const [report, setReportState] = useState<ReportChoice>({ key: "week", from: "", to: "" });

  useEffect(() => {
    const started = Date.now();
    // First visit: an empty shop, or the sample shop when trying the app locally.
    setState(loadState() ?? (DEMO ? buildSample(started) : { ...EMPTY_STATE, tipSeenWeek: weekKey(started) }));
    setNow(started);
    setReportState((r) => ({ ...r, from: toDateInput(startOfMonth(started)), to: toDateInput(started) }));
    setReady(true);
    const tick = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    if (ready) saveState(state);
  }, [state, ready]);

  const actions = useMemo(() => {
    /** Runs one change and moves the clock forward, so new entries count as "today" at once. */
    const apply = (fn: (s: AppState) => AppState) => {
      setState(fn);
      setNow(Date.now());
    };
    return {
      addProduct: (input: change.ProductInput) => apply((s) => change.addProduct(s, input, Date.now())),
      updateProduct: (id: string, input: change.ProductInput) => apply((s) => change.updateProduct(s, id, input)),
      deleteProduct: (id: string) => apply((s) => change.deleteProduct(s, id)),
      addPicture: (src: string) => {
        const picture: Picture = { id: change.newId(Date.now()), src };
        apply((s) => change.addPicture(s, picture));
        return picture;
      },
      deletePicture: (id: string) => apply((s) => change.deletePicture(s, id)),
      addStock: (id: string, qty: number, costEach: number) => apply((s) => change.addStock(s, id, qty, costEach)),
      undoSale: (id: string) => apply((s) => change.undoSale(s, id)),
      removeMoneyOut: (id: string) => apply((s) => change.removeMoneyOut(s, id)),
      setGoals: (goals: Partial<Goals>) => apply((s) => change.setGoals(s, goals)),
      resetDemo: () => apply(() => buildSample(Date.now())),
      clearAll: () => apply(() => ({ ...EMPTY_STATE, tipSeenWeek: weekKey(Date.now()) })),
    };
  }, []);

  // These two hand the new record back to the screen (for Undo), so they work from the current state.
  const saveSale = useCallback(
    (lines: change.CartLine[], customerName: string) => {
      const result = change.saveSale(state, lines, customerName, Date.now());
      setState(result.state);
      setNow(Date.now());
      return result.sale;
    },
    [state],
  );

  const addMoneyOut = useCallback(
    (category: OutCategory, amount: number) => {
      const result = change.addMoneyOut(state, category, amount, Date.now());
      setState(result.state);
      setNow(Date.now());
      return result.entry;
    },
    [state],
  );

  const dismissTip = useCallback(() => setState((s) => ({ ...s, tipSeenWeek: weekKey(Date.now()) })), []);
  const setReport = useCallback((choice: Partial<ReportChoice>) => setReportState((r) => ({ ...r, ...choice })), []);

  const value: AppContext = { state, ready, now, report, setReport, saveSale, addMoneyOut, dismissTip, ...actions };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
