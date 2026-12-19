export interface Product {
  id: string;
  name: string;
  pic: string;
  /** Quantity left in the shop. */
  qty: number;
  /** What one item costs the owner. */
  cost: number;
  /** Usual selling price of one item. */
  price: number;
  /** At or below this quantity the product is "running low". */
  lowLevel: number;
}

/** One line of a sale. Name, price and cost are copied in, so old sales stay right after a product is edited or deleted. */
export interface SaleItem {
  productId: string;
  name: string;
  pic: string;
  qty: number;
  price: number;
  cost: number;
}

export interface Sale {
  id: string;
  /** Epoch milliseconds. */
  at: number;
  items: SaleItem[];
  customerId: string | null;
  /** True when this sale added the customer, so Undo can remove them again. */
  createdCustomer?: boolean;
}

export const OUT_CATEGORIES = ["transport", "rent", "data", "food", "personal", "other"] as const;
export type OutCategory = (typeof OUT_CATEGORIES)[number];

/** Money that left the business for anything other than stock. */
export interface MoneyOut {
  id: string;
  at: number;
  category: OutCategory;
  amount: number;
}

/** A product picture kept for reuse. `src` is a file path or a small saved photo. */
export interface Picture {
  id: string;
  src: string;
}

export interface Customer {
  id: string;
  name: string;
  /** When they first bought. */
  since: number;
}

export interface Goals {
  /** Monthly sales goal in naira. 0 means not set. */
  sales: number;
  /** Monthly new-customers goal. 0 means not set. */
  customers: number;
  /** Monthly spending limit in naira. 0 means not set. */
  budget: number;
}

export interface AppState {
  products: Product[];
  /** Pictures the owner can put on products. */
  pictures: Picture[];
  sales: Sale[];
  moneyOut: MoneyOut[];
  customers: Customer[];
  goals: Goals;
  /** The week (see weekKey) in which the money tip was last dismissed. */
  tipSeenWeek: string | null;
}

/** A stretch of time: from (included) up to to (not included). */
export interface Range {
  from: number;
  to: number;
}

export const EMPTY_STATE: AppState = {
  products: [],
  pictures: [],
  sales: [],
  moneyOut: [],
  customers: [],
  goals: { sales: 0, customers: 0, budget: 0 },
  tipSeenWeek: null,
};
