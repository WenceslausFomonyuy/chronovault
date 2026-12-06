import { useEffect, useSyncExternalStore } from "react";

export type CartItem = {
  id: string;
  maker: string;
  model: string;
  reference: string;
  price_cents: number;
  image: string;
};

const STORAGE_KEY = "chronos_cart_v1";
let items: CartItem[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const cart = {
  add(item: CartItem) {
    if (items.find((i) => i.id === item.id)) return;
    items = [...items, item];
    emit();
  },
  remove(id: string) {
    items = items.filter((i) => i.id !== id);
    emit();
  },
  clear() {
    items = [];
    emit();
  },
  snapshot(): CartItem[] {
    return items;
  },
  hydrateFromStorage() {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          items = parsed;
          listeners.forEach((l) => l());
        }
      }
    } catch {
      // ignore parse errors
    }
  },
};

const emptyServer: CartItem[] = [];

export function useCart(): CartItem[] {
  // SSR-safe: server snapshot is an empty array; client reads live items after hydration.
  return useSyncExternalStore(
    subscribe,
    () => items,
    () => emptyServer,
  );
}

/** Hydrate localStorage into memory on client mount. Safe to call multiple times. */
export function useCartHydration() {
  useEffect(() => {
    cart.hydrateFromStorage();
  }, []);
}
