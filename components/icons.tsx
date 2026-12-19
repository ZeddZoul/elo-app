import { Bus, House, LucideIcon, Receipt, Smartphone, Utensils, Wallet } from "lucide-react";
import { OutCategory } from "@/lib/types";

/** One icon per kind of money out. */
export const OUT_ICONS: Record<OutCategory, LucideIcon> = {
  transport: Bus,
  rent: House,
  data: Smartphone,
  food: Utensils,
  personal: Wallet,
  other: Receipt,
};
