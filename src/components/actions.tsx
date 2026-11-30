"use client";

import type { ReactNode } from "react";
import { type Category } from "@/lib/catalogue";
import { useBooking } from "./booking-state";

export function CategoryLink({ category, children }: { category: Category; children: ReactNode }) {
  const { setCategory } = useBooking();
  return <a href="#prices" className="category-link" onClick={() => setCategory(category)}>{children}</a>;
}
