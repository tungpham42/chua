"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { navRooms, roomPath } from "@/lib/pages";

/** How far a finger must travel, and how quickly, to turn the page. */
const DISTANCE = 70;
const TIME = 800;
/** Gestures that start in one of these belong to it, not to the page. */
const OWN_GESTURES = "dialog, [popover], .temple-nav, input, textarea, select";

const atTop = () => window.scrollY <= 2;
const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

/** Whether the touch starts inside something that handles vertical swipes itself. */
function taken(target: EventTarget | null) {
  if (!(target instanceof Element)) return true;
  if (target.closest(OWN_GESTURES) || document.querySelector("dialog[open], [popover]:popover-open")) return true;
  // A list or panel with its own vertical scrolling.
  for (let el: Element | null = target; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  }
  return false;
}

/**
 * Walking between rooms by swiping: up for the next room, down for the one before.
 * A page taller than the screen scrolls as usual; only a swipe that starts at its
 * bottom (or top) moves on, so reading is never interrupted.
 */
export default function SwipeNavigation({ lang }: { lang: string }) {
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    const index = navRooms.findIndex((room) => roomPath(lang, room) === path);
    if (index < 0) return;
    const href = (i: number) => (navRooms[i] ? roomPath(lang, navRooms[i]) : null);
    const previous = href(index - 1);
    const next = href(index + 1);
    for (const to of [previous, next]) if (to) router.prefetch(to);

    // Otherwise a swipe down at the top of a page would reload it (pull to refresh).
    const root = document.documentElement;
    const overscroll = root.style.overscrollBehaviorY;
    root.style.overscrollBehaviorY = "contain";

    let start: { x: number; y: number; at: number; top: boolean; bottom: boolean } | null = null;

    const onStart = (e: TouchEvent) => {
      // Two fingers are a pinch, and a zoomed page is being panned.
      const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
      if (e.touches.length !== 1 || zoomed || taken(e.target)) {
        start = null;
        return;
      }
      const { clientX: x, clientY: y } = e.touches[0];
      start = { x, y, at: e.timeStamp, top: atTop(), bottom: atBottom() };
    };
    const onEnd = (e: TouchEvent) => {
      const from = start;
      start = null;
      if (!from || e.touches.length || e.timeStamp - from.at > TIME) return;
      const dx = e.changedTouches[0].clientX - from.x;
      const dy = e.changedTouches[0].clientY - from.y;
      // Sideways slides lead the novices and scroll the courtyard.
      if (Math.abs(dy) < DISTANCE || Math.abs(dy) < Math.abs(dx) * 1.5) return;
      const to = dy < 0 ? from.bottom && next : from.top && previous;
      if (to) router.push(to);
    };
    const onCancel = () => {
      start = null;
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("touchcancel", onCancel, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onCancel);
      root.style.overscrollBehaviorY = overscroll;
    };
  }, [lang, path, router]);

  return null;
}
