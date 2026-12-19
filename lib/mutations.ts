// Every change to the saved data, as pure functions: old state in, new state out.
import { NO_PIC } from "./pics";
import { AppState, Goals, MoneyOut, OutCategory, Picture, Product, Sale, SaleItem } from "./types";

export type ProductInput = Omit<Product, "id">;

/** One line of the sale being built on the Sell screen. */
export interface CartLine {
  productId: string;
  qty: number;
  price: number;
}

export const newId = (at: number) => `${at}-${Math.random().toString(36).slice(2, 8)}`;

export function addProduct(state: AppState, input: ProductInput, at: number): AppState {
  return { ...state, products: [...state.products, { ...input, id: newId(at) }] };
}

export function updateProduct(state: AppState, id: string, input: ProductInput): AppState {
  return { ...state, products: state.products.map((p) => (p.id === id ? { ...input, id } : p)) };
}

/** Past sales keep their own copy of the name and prices, so reports stay right. */
export function deleteProduct(state: AppState, id: string): AppState {
  return { ...state, products: state.products.filter((p) => p.id !== id) };
}

/** Keeps a new picture so it can be used on any product. */
export function addPicture(state: AppState, picture: Picture): AppState {
  return { ...state, pictures: [...state.pictures, picture] };
}

/** Removes a picture. Products that used it go back to the box icon. */
export function deletePicture(state: AppState, id: string): AppState {
  return {
    ...state,
    pictures: state.pictures.filter((p) => p.id !== id),
    products: state.products.map((p) => (p.pic === id ? { ...p, pic: NO_PIC } : p)),
  };
}

/** Quantity goes up. Cost becomes the average of the old stock and the new stock. */
export function addStock(state: AppState, id: string, qty: number, costEach: number): AppState {
  return {
    ...state,
    products: state.products.map((p) => {
      if (p.id !== id) return p;
      const had = Math.max(p.qty, 0);
      const cost = had + qty > 0 ? Math.round((had * p.cost + qty * costEach) / (had + qty)) : costEach;
      return { ...p, qty: had + qty, cost };
    }),
  };
}

/** Records the sale, takes the items out of stock, and adds the customer if the name is new. */
export function saveSale(state: AppState, lines: CartLine[], customerName: string, at: number): { state: AppState; sale: Sale | null } {
  const items: SaleItem[] = [];
  for (const line of lines) {
    const product = state.products.find((p) => p.id === line.productId);
    if (!product || line.qty <= 0) continue;
    items.push({ productId: product.id, name: product.name, pic: product.pic, qty: line.qty, price: line.price, cost: product.cost });
  }
  if (items.length === 0) return { state, sale: null };

  const name = customerName.trim();
  const known = name ? state.customers.find((c) => c.name.toLowerCase() === name.toLowerCase()) : undefined;
  const created = name && !known ? { id: newId(at), name, since: at } : undefined;
  const sale: Sale = { id: newId(at), at, items, customerId: known?.id ?? created?.id ?? null, createdCustomer: Boolean(created) };
  const sold = new Map(items.map((i) => [i.productId, i.qty]));
  return {
    sale,
    state: {
      ...state,
      sales: [...state.sales, sale],
      customers: created ? [...state.customers, created] : state.customers,
      products: state.products.map((p) => (sold.has(p.id) ? { ...p, qty: p.qty - (sold.get(p.id) ?? 0) } : p)),
    },
  };
}

/** Undo: the sale goes, the items go back on the shelf, and a customer it added is removed. */
export function undoSale(state: AppState, id: string): AppState {
  const sale = state.sales.find((s) => s.id === id);
  if (!sale) return state;
  const back = new Map(sale.items.map((i) => [i.productId, i.qty]));
  return {
    ...state,
    sales: state.sales.filter((s) => s.id !== id),
    customers: sale.createdCustomer ? state.customers.filter((c) => c.id !== sale.customerId) : state.customers,
    products: state.products.map((p) => (back.has(p.id) ? { ...p, qty: p.qty + (back.get(p.id) ?? 0) } : p)),
  };
}

export function addMoneyOut(state: AppState, category: OutCategory, amount: number, at: number): { state: AppState; entry: MoneyOut } {
  const entry: MoneyOut = { id: newId(at), at, category, amount };
  return { entry, state: { ...state, moneyOut: [...state.moneyOut, entry] } };
}

export function removeMoneyOut(state: AppState, id: string): AppState {
  return { ...state, moneyOut: state.moneyOut.filter((o) => o.id !== id) };
}

export function setGoals(state: AppState, goals: Partial<Goals>): AppState {
  return { ...state, goals: { ...state.goals, ...goals } };
}
