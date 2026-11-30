"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { normalizeQuantity, restoreSelections, type Selection } from "@/lib/booking";
import { serviceById, type Category } from "@/lib/catalogue";

const storageKey = "pen-beauty-treatment-selection";

function useBookingState() {
  const [selection, setSelection] = useState<Selection[]>([]);
  const [restored, setRestored] = useState(false);
  const [category, setCategory] = useState<Category | "all">("all");

  useEffect(() => {
    try {
      setSelection(restoreSelections(sessionStorage.getItem(storageKey)));
    } catch {
      // Storage can be unavailable, or contain data from an older session.
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(selection));
    } catch {
      // The in-memory selection still works.
    }
  }, [selection, restored]);

  function add(id: string, quantity = 1) {
    const service = serviceById.get(id);
    if (!service) return;
    setSelection(items => items.some(item => item.id === id)
      ? items
      : [...items, { id, quantity: normalizeQuantity(service, quantity) }]);
  }

  function remove(id: string) {
    setSelection(items => items.filter(item => item.id !== id));
  }

  function changeQuantity(id: string, quantity: number) {
    const service = serviceById.get(id);
    if (!service) return;
    setSelection(items => items.map(item => item.id === id
      ? { ...item, quantity: normalizeQuantity(service, quantity) }
      : item));
  }

  return { selection, add, remove, changeQuantity, category, setCategory };
}

const BookingContext = createContext<ReturnType<typeof useBookingState> | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  return <BookingContext.Provider value={useBookingState()}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("BookingProvider is required.");
  return context;
}
