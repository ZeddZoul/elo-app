"use client";

import { ArrowUpRight, Check, Undo2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Field } from "@/components/Field";
import { OUT_ICONS } from "@/components/icons";
import { ProductPic } from "@/components/ProductPic";
import { Sheet } from "@/components/Sheet";
import { btnGhost, btnPrimary, card, PageTitle, toNumber, useResetOnLeave } from "@/components/ui";
import { formatNaira, formatTime, outIn, rangeFor, saleQty, salesIn, saleTotal, summary } from "@/lib/calc";
import { CartLine } from "@/lib/mutations";
import { useApp } from "@/lib/store";
import { OUT_LABELS, T } from "@/lib/text";
import { OUT_CATEGORIES, OutCategory } from "@/lib/types";

const UNDO_MS = 6000;
const QUICK_AMOUNTS = [500, 1000, 2000, 5000];
type Undo = { kind: "sale" | "out"; id: string; amount: number };

export default function SellPage() {
  const { state, now, saveSale, undoSale, addMoneyOut, removeMoneyOut } = useApp();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customer, setCustomer] = useState("");
  const [editing, setEditing] = useState(false);
  const [outOpen, setOutOpen] = useState(false);
  const [undo, setUndo] = useState<Undo | null>(null);

  useResetOnLeave(() => {
    setEditing(false);
    setOutOpen(false);
    setUndo(null);
  });

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const inCart = (id: string) => cart.find((l) => l.productId === id);
  const cartQty = cart.reduce((sum, l) => sum + l.qty, 0);
  const cartTotal = cart.reduce((sum, l) => sum + l.qty * l.price, 0);

  /** Adds or removes one. Never goes past what is on the shelf, and drops the line at zero. */
  const step = (id: string, by: number) => {
    const product = state.products.find((p) => p.id === id);
    if (!product) return;
    setCart((lines) => {
      const line = lines.find((l) => l.productId === id);
      const qty = Math.min(product.qty, (line?.qty ?? 0) + by);
      if (qty <= 0) return lines.filter((l) => l.productId !== id);
      if (!line) return [...lines, { productId: id, qty, price: product.price }];
      return lines.map((l) => (l.productId === id ? { ...l, qty } : l));
    });
  };
  const setPrice = (id: string, price: number) => setCart((lines) => lines.map((l) => (l.productId === id ? { ...l, price } : l)));

  const save = () => {
    const sale = saveSale(cart, customer);
    if (!sale) return;
    setUndo({ kind: "sale", id: sale.id, amount: saleTotal(sale) });
    setCart([]);
    setCustomer("");
    setEditing(false);
  };

  const today = rangeFor("today", now);
  const todayRows = [
    ...salesIn(state, today).map((sale) => ({ at: sale.at, sale, out: null })),
    ...outIn(state, today).map((out) => ({ at: out.at, sale: null, out })),
  ].sort((a, b) => b.at - a.at);
  const customerName = (id: string | null) => state.customers.find((c) => c.id === id)?.name;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <PageTitle>{T.sell.title}</PageTitle>
        <p className="text-muted">{T.sell.hint}</p>
      </div>

      {state.products.length === 0 ? (
        <div className={`${card} text-center`}>
          <p className="mb-3">{T.sell.noProducts}</p>
          <Link href="/stock" className={btnPrimary}>
            {T.stock.add}
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4">
          {state.products.map((p) => {
            const line = inCart(p.id);
            const out = p.qty <= 0;
            return (
              <li key={p.id} className={`overflow-hidden rounded-3xl border-2 transition-colors duration-150 ${line ? "border-blue bg-blue-soft" : "border-line bg-white"}`}>
                <button
                  onClick={() => step(p.id, 1)}
                  disabled={out}
                  aria-label={`${p.name}, ${formatNaira(p.price)}, ${T.stock.left(Math.max(p.qty, 0))}`}
                  className="flex min-h-[184px] w-full flex-col items-center justify-center gap-1 px-3 pt-5 pb-4 text-center transition-transform duration-150 ease-out active:scale-[0.96] disabled:opacity-50"
                >
                  <ProductPic pic={p.pic} className="mb-2 h-24 w-24" />
                  <span className="text-lg font-bold leading-tight">{p.name}</span>
                  <span className="text-2xl font-extrabold">{formatNaira(p.price)}</span>
                  <span className="text-sm text-muted">{out ? T.sell.soldOut : T.stock.left(p.qty)}</span>
                </button>
                {line && (
                  <div className="flex items-center justify-between border-t border-blue-line bg-white">
                    <button onClick={() => step(p.id, -1)} aria-label={`${T.sell.less}: ${p.name}`} className="h-12 w-14 text-2xl font-bold">
                      −
                    </button>
                    <span aria-live="polite" className="text-xl font-extrabold tabular-nums">
                      {line.qty}
                    </span>
                    <button onClick={() => step(p.id, 1)} disabled={line.qty >= p.qty} aria-label={`${T.sell.more}: ${p.name}`} className="h-12 w-14 text-2xl font-bold disabled:text-line">
                      +
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <button onClick={() => setOutOpen(true)} className={btnGhost}>
        <ArrowUpRight aria-hidden className="h-5 w-5" />
        {T.sell.moneyOut}
      </button>

      <section aria-labelledby="today-title" className={card}>
        <div className="flex items-end justify-between">
          <h2 id="today-title" className="text-lg font-extrabold">
            {T.sell.today}
          </h2>
          <p className="text-right text-sm text-muted">
            {T.sell.todayTotal}
            <span className="block text-2xl font-extrabold text-navy tabular-nums">{formatNaira(summary(state, today).moneyIn)}</span>
          </p>
        </div>
        {todayRows.length === 0 ? (
          <p className="mt-2 text-muted">{T.sell.todayEmpty}</p>
        ) : (
          <ul className="mt-2">
            {todayRows.map(({ at, sale, out }) => (
              <li key={sale?.id ?? out?.id} className="flex items-center gap-3 border-t border-line py-3">
                <span className="w-12 shrink-0 text-sm text-muted tabular-nums">{formatTime(at)}</span>
                {sale ? (
                  <>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate font-semibold">{sale.items.map((i) => `${i.qty} ${i.name}`).join(", ")}</span>
                      <span className="block text-sm text-muted">
                        {T.sell.items(saleQty(sale))} · {customerName(sale.customerId) ?? T.sell.walkIn}
                      </span>
                    </span>
                    <span className="font-extrabold tabular-nums">{formatNaira(saleTotal(sale))}</span>
                  </>
                ) : out ? (
                  <>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate font-semibold">
                        {OUT_LABELS[out.category].label}
                      </span>
                      <span className="block text-sm text-muted">{T.sell.moneyOut}</span>
                    </span>
                    <span className="font-extrabold text-muted tabular-nums">{formatNaira(-out.amount)}</span>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Room for the sale bar, so it never hides the end of the list. */}
      {cart.length > 0 && <div aria-hidden className="h-20" />}

      {cart.length > 0 && !editing && (
        <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-3 pb-2">
          <div className="flex animate-rise items-center gap-2 rounded-3xl bg-navy p-2 pl-4 text-white shadow-float">
            <button onClick={() => setEditing(true)} className="min-h-12 flex-1 text-left leading-tight">
              <span className="block text-sm text-blue-line underline underline-offset-2">{T.sell.change}</span>
              <span className="block font-bold">{T.sell.items(cartQty)}</span>
            </button>
            <button onClick={save} className={`${btnPrimary} shrink-0`}>
              {T.sell.save} · {formatNaira(cartTotal)}
            </button>
          </div>
        </div>
      )}

      {editing && (
        <Sheet title={T.sell.edit} onClose={() => setEditing(false)}>
          <ul className="flex flex-col gap-3">
            {cart.map((line) => {
              const p = state.products.find((x) => x.id === line.productId);
              if (!p) return null;
              return (
                <li key={line.productId} className="rounded-2xl border border-line p-3">
                  <div className="flex items-center gap-2">
                    <ProductPic pic={p.pic} className="h-11 w-11" />
                    <span className="flex-1 font-bold leading-tight">{p.name}</span>
                    <button onClick={() => step(p.id, -1)} aria-label={`${T.sell.less}: ${p.name}`} className="h-12 w-12 rounded-full border-2 border-line text-2xl font-bold">
                      −
                    </button>
                    <span className="w-8 text-center text-xl font-extrabold tabular-nums">{line.qty}</span>
                    <button onClick={() => step(p.id, 1)} disabled={line.qty >= p.qty} aria-label={`${T.sell.more}: ${p.name}`} className="h-12 w-12 rounded-full border-2 border-line text-2xl font-bold disabled:text-line">
                      +
                    </button>
                  </div>
                  <div className="mt-2">
                    <Field label={T.sell.priceEach} kind="money" value={line.price ? String(line.price) : ""} onChange={(v) => setPrice(p.id, toNumber(v))} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-4">
            <p className="font-semibold">{T.sell.customer}</p>
            {state.customers.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {state.customers.map((c) => {
                  const on = customer.trim().toLowerCase() === c.name.toLowerCase();
                  return (
                    <button key={c.id} onClick={() => setCustomer(on ? "" : c.name)} aria-pressed={on} className={`min-h-12 rounded-full border-2 px-4 font-semibold ${on ? "border-blue bg-blue text-navy" : "border-line"}`}>
                      {c.name}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mt-2">
              <Field label={T.sell.customerNew} value={customer} onChange={setCustomer} />
            </div>
          </div>
          <button onClick={save} disabled={cart.length === 0} className={`${btnPrimary} mt-4 w-full`}>
            {T.sell.save} · {formatNaira(cartTotal)}
          </button>
        </Sheet>
      )}

      {outOpen && (
        <MoneyOutSheet
          onClose={() => setOutOpen(false)}
          onSave={(category, amount) => {
            const entry = addMoneyOut(category, amount);
            setUndo({ kind: "out", id: entry.id, amount });
            setOutOpen(false);
          }}
        />
      )}

      {undo && !editing && !outOpen && (
        // Sits over the tab bar for a few seconds, so it never covers the product tiles.
        <div role="status" className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-2 pb-[calc(0.375rem+env(safe-area-inset-bottom))]">
          <div key={undo.id} className="animate-rise overflow-hidden rounded-[18px] bg-navy text-white shadow-float">
            <div className="flex items-center gap-3 py-1.5 pl-4 pr-1.5">
              <span className="flex-1 leading-tight">
                <span className="flex items-center gap-1 text-sm text-blue-line">
                  <Check aria-hidden className="h-4 w-4" />
                  {undo.kind === "sale" ? T.sell.saved : T.sell.outSaved}
                </span>
                <span className="block text-xl font-extrabold tabular-nums">{formatNaira(undo.amount)}</span>
              </span>
              <button
                onClick={() => {
                  if (undo.kind === "sale") undoSale(undo.id);
                  else removeMoneyOut(undo.id);
                  setUndo(null);
                }}
                className="flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 font-extrabold text-navy"
              >
                <Undo2 aria-hidden className="h-5 w-5" />
                {T.common.undo}
              </button>
            </div>
            <div aria-hidden className="h-1 origin-left animate-drain bg-blue" style={{ animationDuration: `${UNDO_MS}ms` }} />
          </div>
        </div>
      )}
    </div>
  );
}

function MoneyOutSheet({ onClose, onSave }: { onClose: () => void; onSave: (category: OutCategory, amount: number) => void }) {
  const [category, setCategory] = useState<OutCategory>("transport");
  const [amount, setAmount] = useState("");
  const value = toNumber(amount);
  return (
    <Sheet title={T.sell.moneyOut} onClose={onClose}>
      <p className="mb-3 text-muted">{T.sell.moneyOutHint}</p>
      <div className="grid grid-cols-2 gap-2">
        {OUT_CATEGORIES.map((key) => (
          <button
            key={key}
            onClick={() => setCategory(key)}
            aria-pressed={category === key}
            className={`flex min-h-12 items-center gap-2 rounded-2xl border-2 px-3 text-left font-semibold ${category === key ? "border-blue bg-blue-soft" : "border-line"}`}
          >
            <OutIcon category={key} />
            {OUT_LABELS[key].label}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <Field label={T.sell.amount} kind="money" value={amount} onChange={setAmount} />
        <div className="mt-2 grid grid-cols-4 gap-2">
          {QUICK_AMOUNTS.map((quick) => (
            <button key={quick} onClick={() => setAmount(String(quick))} className="min-h-12 rounded-2xl border-2 border-line text-sm font-bold">
              {formatNaira(quick)}
            </button>
          ))}
        </div>
      </div>
      <button onClick={() => onSave(category, value)} disabled={value <= 0} className={`${btnPrimary} mt-4 w-full`}>
        {T.common.save}
      </button>
    </Sheet>
  );
}

function OutIcon({ category }: { category: OutCategory }) {
  const Glyph = OUT_ICONS[category];
  return <Glyph aria-hidden className="h-5 w-5 shrink-0 text-blue-deep" />;
}
