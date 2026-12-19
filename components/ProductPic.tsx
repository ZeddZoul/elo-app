"use client";

import { Package } from "lucide-react";
import { useApp } from "@/lib/store";

/** A product's picture, or a box icon when it has none. Size comes from `className`. */
export function ProductPic({ pic, className = "h-14 w-14" }: { pic: string; className?: string }) {
  const { state } = useApp();
  const found = state.pictures.find((p) => p.id === pic);
  if (!found) {
    return (
      <span aria-hidden className={`${className} flex shrink-0 items-center justify-center rounded-2xl bg-mist text-muted`}>
        <Package className="h-1/2 w-1/2" strokeWidth={1.75} />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={found.src} alt="" className={`${className} shrink-0 rounded-2xl object-cover outline outline-1 -outline-offset-1 outline-black/10`} />;
}
