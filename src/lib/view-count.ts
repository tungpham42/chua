"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide page view counter.
 *
 * Each page view POSTs to /api/views, which increments one Firestore counter
 * and returns the new total. The state lives at module level so that several
 * switchers on one page (the gate renders two) share a single request and show
 * the same number instead of counting the view twice.
 */
let total: number | null = null;
let counted: string | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function countView(path: string) {
  if (counted === path) return;
  counted = path;
  fetch("/api/views", { method: "POST" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { total?: number } | null) => {
      if (typeof data?.total !== "number") return;
      total = data.total;
      listeners.forEach((l) => l());
    })
    .catch(() => {});
}

/** Counts the current page view once, and returns the site's total (null until known). */
export function useViewCount(): number | null {
  const pathname = usePathname();
  useEffect(() => countView(pathname), [pathname]);
  return useSyncExternalStore(
    subscribe,
    () => total,
    () => null,
  );
}
