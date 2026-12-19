"use client";

import { Users } from "lucide-react";
import { card, PageTitle, tag } from "@/components/ui";
import { customerStats, formatNaira } from "@/lib/calc";
import { useApp } from "@/lib/store";
import { T } from "@/lib/text";

export default function CustomersPage() {
  const { state, now } = useApp();
  const rows = customerStats(state, now);
  const fresh = rows.filter((r) => r.isNew).length;
  const wanted = state.goals.customers;

  return (
    <div className="flex flex-col gap-4">
      <PageTitle back="/more">{T.customers.title}</PageTitle>
      <p className="flex items-center gap-3 rounded-3xl bg-blue-soft p-4 text-lg font-bold">
        <Users aria-hidden className="h-6 w-6 shrink-0 text-blue-deep" />
        {wanted > 0 ? T.goals.customersLine(fresh, wanted) : T.customers.newThisMonth(fresh)}
      </p>
      {rows.length === 0 ? (
        <p className={`${card} text-center text-muted`}>{T.customers.empty}</p>
      ) : (
        <ul className={card}>
          {rows.map((row) => (
            <li key={row.customer.id} className="flex items-center gap-3 border-b border-line py-3 first:pt-0 last:border-0 last:pb-0">
              <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mist text-lg font-extrabold">
                {row.customer.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="flex items-center gap-2 font-bold">
                  <span className="truncate">{row.customer.name}</span>
                  {row.isNew && <span className={`${tag} bg-blue text-navy`}>{T.customers.newTag}</span>}
                </span>
                <span className="block text-muted">{T.customers.purchases(row.purchases)}</span>
              </span>
              <span className="text-lg font-extrabold tabular-nums">{formatNaira(row.spent)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
