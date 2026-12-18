/**
 * Pointer handling shared by the stages where novices walk.
 *
 * A tap (mouse or finger) is reported once. A finger or pen can also slide sideways on the stage to lead a
 * novice along; vertical swipes still scroll the page.
 */

type Options = {
  /** Whether a gesture that starts here may move a novice (not on a control, for instance). */
  accepts: (e: PointerEvent) => boolean;
  onTap: (e: PointerEvent) => void;
  /** Called for every step of a sideways slide. */
  onDrag: (e: PointerEvent) => void;
  /** Leave text selectable, for a floor that covers a whole room of reading. */
  selectable?: boolean;
};

/** How far a pointer may wander and still count as a tap, and how long it may rest. Fingers need more room. */
const MOUSE = { slop: 10, ms: 600 };
const TOUCH = { slop: 18, ms: 1000 };

export function watchFloorGestures(stage: HTMLElement, { accepts, onTap, onDrag, selectable = false }: Options) {
  // The stage itself ignores the pointer, so the browser reads touch-action from the box around it.
  const surface = stage.parentElement ?? stage;
  const before = surface.style.cssText;
  surface.style.touchAction = "pan-y pinch-zoom";
  if (!selectable) {
    surface.style.userSelect = "none";
    surface.style.setProperty("-webkit-user-select", "none");
    surface.style.setProperty("-webkit-touch-callout", "none");
  }

  let press: { id: number; x: number; y: number; scroll: number; at: number; dragging: boolean } | null = null;

  const onDown = (e: PointerEvent) => {
    press =
      e.isPrimary && e.button === 0 && accepts(e)
        ? { id: e.pointerId, x: e.clientX, y: e.clientY, scroll: window.scrollY, at: e.timeStamp, dragging: false }
        : null;
  };
  const onMove = (e: PointerEvent) => {
    if (!press || press.id !== e.pointerId || e.pointerType === "mouse") return;
    if (!press.dragging) {
      const dx = Math.abs(e.clientX - press.x);
      press.dragging = dx > TOUCH.slop && dx > Math.abs(e.clientY - press.y);
    }
    if (press.dragging) onDrag(e);
  };
  const onUp = (e: PointerEvent) => {
    const from = press;
    if (!from || from.id !== e.pointerId) return;
    press = null;
    if (from.dragging) return onDrag(e);
    const { slop, ms } = e.pointerType === "mouse" ? MOUSE : TOUCH;
    // A touch that turns into a scroll is not a tap.
    const still = Math.hypot(e.clientX - from.x, e.clientY - from.y) <= slop && Math.abs(window.scrollY - from.scroll) <= 2;
    if (still && e.timeStamp - from.at < ms) onTap(e);
  };
  const onCancel = (e: PointerEvent) => {
    if (press?.id === e.pointerId) press = null;
  };

  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onCancel);

  return () => {
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
    surface.style.cssText = before;
  };
}
