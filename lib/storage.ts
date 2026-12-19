import { AppState, EMPTY_STATE } from "./types";

const KEY = "elo.shop.v4";

/** Returns null when nothing has been saved yet, so the caller can load the sample shop. */
export function loadState(): AppState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<AppState>;
    const list = <T,>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);
    return {
      products: list(data.products),
      pictures: list(data.pictures),
      sales: list(data.sales),
      moneyOut: list(data.moneyOut),
      customers: list(data.customers),
      goals: { ...EMPTY_STATE.goals, ...data.goals },
      tipSeenWeek: data.tipSeenWeek ?? null,
    };
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full disk. The app keeps working from memory.
  }
}
