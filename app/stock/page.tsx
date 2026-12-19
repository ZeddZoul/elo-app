"use client";

import { Camera, Check, ImageUp, Trash2, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import { Field } from "@/components/Field";
import { ProductPic } from "@/components/ProductPic";
import { Sheet } from "@/components/Sheet";
import { btnGhost, btnPrimary, card, PageTitle, tag, toNumber, useResetOnLeave } from "@/components/ui";
import { formatNaira, stockStatus } from "@/lib/calc";
import { ProductInput } from "@/lib/mutations";
import { fileToPicture } from "@/lib/image";
import { NO_PIC } from "@/lib/pics";
import { useApp } from "@/lib/store";
import { T } from "@/lib/text";
import { Product } from "@/lib/types";

// The file inputs are hidden, so the label shows the keyboard focus ring for them.
const pickLabel = "cursor-pointer gap-1.5 whitespace-nowrap px-2 text-[15px] has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-navy";
const DEFAULT_LOW = 5;

type Open = { kind: "new" } | { kind: "edit"; product: Product } | { kind: "stock"; product: Product } | null;

export default function StockPage() {
  const { state, addProduct, updateProduct, deleteProduct, addStock } = useApp();
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);
  useResetOnLeave(close);

  return (
    <div className="flex flex-col gap-4">
      <PageTitle>{T.stock.title}</PageTitle>
      <button onClick={() => setOpen({ kind: "new" })} className={btnPrimary}>
        <span aria-hidden className="text-2xl leading-none">
          +
        </span>
        {T.stock.add}
      </button>

      {state.products.length === 0 && <p className={`${card} text-center text-muted`}>{T.stock.empty}</p>}

      <ul className="flex flex-col gap-3">
        {state.products.map((p) => {
          const status = stockStatus(p);
          return (
            <li key={p.id} className={card}>
              <div className="flex items-start gap-3">
                <ProductPic pic={p.pic} className="h-16 w-16" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-extrabold leading-tight">{p.name}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="text-xl font-extrabold tabular-nums">{T.stock.left(Math.max(p.qty, 0))}</span>
                    {status === "out" && <span className={`${tag} bg-navy text-white`}>{T.stock.out}</span>}
                    {status === "low" && <span className={`${tag} border-2 border-navy bg-white text-navy gap-1`}>
                        <TriangleAlert aria-hidden className="h-4 w-4" />
                        {T.stock.low}
                      </span>}
                  </p>
                  <p className="mt-1 text-muted">
                    {T.stock.cost} <span className="font-bold text-navy">{formatNaira(p.cost)}</span> · {T.stock.price} <span className="font-bold text-navy">{formatNaira(p.price)}</span>
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={() => setOpen({ kind: "stock", product: p })} aria-label={`${T.stock.addStock}: ${p.name}`} className={`${btnGhost} border-blue-line bg-blue-soft`}>
                  + {T.stock.addStock}
                </button>
                <button onClick={() => setOpen({ kind: "edit", product: p })} aria-label={`${T.stock.edit}: ${p.name}`} className={btnGhost}>
                  {T.stock.edit}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {open?.kind === "new" && (
        <ProductForm
          title={T.stock.newTitle}
          onClose={close}
          onSave={(input) => {
            addProduct(input);
            close();
          }}
        />
      )}
      {open?.kind === "edit" && (
        <ProductForm
          title={T.stock.editTitle}
          product={open.product}
          onClose={close}
          onSave={(input) => {
            updateProduct(open.product.id, input);
            close();
          }}
          onDelete={() => {
            deleteProduct(open.product.id);
            close();
          }}
        />
      )}
      {open?.kind === "stock" && (
        <AddStockForm
          product={open.product}
          onClose={close}
          onSave={(qty, cost) => {
            addStock(open.product.id, qty, cost);
            close();
          }}
        />
      )}
    </div>
  );
}

interface FormProps {
  title: string;
  product?: Product;
  onClose: () => void;
  onSave: (input: ProductInput) => void;
  onDelete?: () => void;
}

function ProductForm({ title, product, onClose, onSave, onDelete }: FormProps) {
  const text = (value: number | undefined) => (value === undefined ? "" : String(value));
  const [name, setName] = useState(product?.name ?? "");
  const [pic, setPic] = useState(product?.pic ?? NO_PIC);
  const [qty, setQty] = useState(text(product?.qty));
  const [cost, setCost] = useState(text(product?.cost));
  const [price, setPrice] = useState(text(product?.price));
  const [lowLevel, setLowLevel] = useState(text(product?.lowLevel ?? DEFAULT_LOW));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { state, addPicture, deletePicture } = useApp();
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  /** Saves the chosen or freshly taken photo and puts it on this product. */
  const pick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      setPic(addPicture(await fileToPicture(file)).id);
      setFailed(false);
      setDeleting(false);
    } catch {
      setFailed(true);
    }
  };

  const removePicture = (id: string) => {
    deletePicture(id);
    if (pic === id) setPic(NO_PIC);
    if (state.pictures.length <= 1) setDeleting(false);
  };

  const valid = name.trim().length > 0 && toNumber(price) > 0;

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <Field label={T.stock.name} value={name} onChange={setName} />
        <div>
          <p className="font-semibold">{T.stock.picture}</p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <label className={`${btnGhost} ${pickLabel}`}>
              <ImageUp aria-hidden className="h-5 w-5 shrink-0" />
              {T.stock.upload}
              <input type="file" accept="image/*" className="sr-only" onChange={pick} />
            </label>
            <label className={`${btnGhost} ${pickLabel}`}>
              <Camera aria-hidden className="h-5 w-5 shrink-0" />
              {T.stock.takePhoto}
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} />
            </label>
          </div>
          {failed && (
            <p role="alert" className="mt-2 font-semibold">
              {T.stock.pictureFailed}
            </p>
          )}
          {state.pictures.length === 0 ? (
            <p className="mt-2 text-muted">{T.stock.noPictures}</p>
          ) : (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {state.pictures.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => (deleting ? removePicture(option.id) : setPic(pic === option.id ? NO_PIC : option.id))}
                  aria-pressed={deleting ? undefined : pic === option.id}
                  aria-label={deleting ? T.stock.deletePicture : T.stock.usePicture}
                  className={`relative flex items-center justify-center rounded-[20px] border-2 p-1 transition-transform duration-150 ease-out active:scale-[0.96] ${!deleting && pic === option.id ? "border-blue bg-blue-soft" : "border-transparent"}`}
                >
                  <ProductPic pic={option.id} className="aspect-square w-full" />
                  {deleting && (
                    <span aria-hidden className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-navy text-white shadow-card">
                      <X className="h-4 w-4" strokeWidth={3} />
                    </span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setDeleting((on) => !on)}
                aria-pressed={deleting}
                aria-label={deleting ? T.stock.doneDeleting : T.stock.deletePictures}
                className="p-1"
              >
                <span className={`flex aspect-square w-full items-center justify-center rounded-2xl border-2 transition-colors duration-150 ${deleting ? "border-navy bg-navy text-white" : "border-line text-muted"}`}>
                  {deleting ? <Check aria-hidden className="h-6 w-6" /> : <Trash2 aria-hidden className="h-6 w-6" />}
                </span>
              </button>
            </div>
          )}
          {deleting && <p className="mt-2 text-sm text-muted">{T.stock.deleteHint}</p>}
        </div>
        <div className="grid grid-cols-2 items-end gap-3">
          <Field label={T.stock.costEach} kind="money" value={cost} onChange={setCost} />
          <Field label={T.stock.priceEach} kind="money" value={price} onChange={setPrice} />
          <Field label={T.stock.qty} kind="count" value={qty} onChange={setQty} />
          <Field label={T.stock.lowLevel} kind="count" value={lowLevel} onChange={setLowLevel} />
        </div>
        <button
          onClick={() => onSave({ name: name.trim(), pic, qty: toNumber(qty), cost: toNumber(cost), price: toNumber(price), lowLevel: toNumber(lowLevel) })}
          disabled={!valid}
          className={btnPrimary}
        >
          {T.common.save}
        </button>
        {onDelete && !confirmDelete && (
          <button onClick={() => setConfirmDelete(true)} className="min-h-12 font-semibold text-muted underline underline-offset-4">
            {T.stock.delete}
          </button>
        )}
        {onDelete && confirmDelete && (
          <div role="alert" className="rounded-2xl border-2 border-navy p-3">
            <p className="font-semibold">{T.stock.deleteConfirm(product?.name ?? "")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => setConfirmDelete(false)} className={btnGhost}>
                {T.common.cancel}
              </button>
              <button onClick={onDelete} className="min-h-12 rounded-2xl bg-navy px-4 font-bold text-white">
                {T.stock.deleteYes}
              </button>
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}

function AddStockForm({ product, onClose, onSave }: { product: Product; onClose: () => void; onSave: (qty: number, cost: number) => void }) {
  const [qty, setQty] = useState("");
  const [cost, setCost] = useState(String(product.cost));
  return (
    <Sheet title={T.stock.addStockFor(product.name)} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-3 text-muted">
          <ProductPic pic={product.pic} className="h-11 w-11" />
          {T.stock.left(Math.max(product.qty, 0))}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Field label={T.stock.qtyBought} kind="count" value={qty} onChange={setQty} />
          <Field label={T.stock.costPaid} kind="money" value={cost} onChange={setCost} />
        </div>
        <button onClick={() => onSave(toNumber(qty), toNumber(cost))} disabled={toNumber(qty) <= 0} className={btnPrimary}>
          {T.stock.addStock}
        </button>
      </div>
    </Sheet>
  );
}
