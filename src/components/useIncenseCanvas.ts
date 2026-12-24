"use client";
import { useEffect, useRef, type RefObject } from "react";
import { createPainter, FADE_S } from "@/lib/incense-canvas";
import { BURN_MS } from "./TempleContext";

/* Smoke and embers move slowly, so half the screen's refresh rate is enough and spares the battery. */
const FRAME_MS = 1000 / 30;
const CALM_FRAME_MS = 1000 / 10;

/**
 * Runs the altar's animation. Everything is worked out from the clock, so a visitor who comes back, turns the
 * phone or switches apps finds the sticks as far burnt as they should be. Frames are only drawn while there
 * is something burning and the altar is on screen.
 */
export function useIncenseCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  remainingRef: RefObject<HTMLElement | null>,
  endsAt: number | undefined,
) {
  const lastEnd = useRef<number>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const paint = createPainter(ctx);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (endsAt !== undefined) lastEnd.current = endsAt;

    let frame = 0;
    let drawnAt = 0;
    let visible = true;

    /** Draws the present moment and says whether there is more to come. */
    function draw() {
      const now = Date.now();
      /* Sticks that have just gone out linger while their smoke clears. Switching to a statue with no incense
         does not: the other statue's sticks are still burning. */
      const end = endsAt ?? lastEnd.current;
      const fading =
        endsAt === undefined && end !== undefined && now >= end
          ? 1 - (now - end) / (FADE_S * 1000)
          : 0;
      const burning = end !== undefined && (endsAt !== undefined || fading > 0);
      const elapsed = burning ? Math.max(0, BURN_MS - (end - now)) / 1000 : undefined;
      const burnt = burning ? Math.min(1, (elapsed! * 1000) / BURN_MS) : 0;
      paint({
        elapsed,
        burnt,
        strength: endsAt !== undefined ? 1 : Math.max(0, fading),
        time: now / 1000 % 3600,
        calm: reduce.matches,
      });
      if (remainingRef.current)
        remainingRef.current.style.transform = `scaleX(${endsAt !== undefined ? 1 - burnt : 0})`;
      return burning;
    }

    function tick(at: number) {
      frame = 0;
      // A few milliseconds of slack, so that uneven screen refreshes don't halve the rate again.
      if (at - drawnAt >= (reduce.matches ? CALM_FRAME_MS : FRAME_MS) - 4) {
        drawnAt = at;
        if (!draw()) return;
      }
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function start() {
      if (!frame && visible && !document.hidden && draw())
        frame = requestAnimationFrame(tick);
    }
    const restart = () => {
      stop();
      start();
    };

    /* As sharp as the screen, up to 2x: more costs memory and time on phones for no visible gain in smoke. */
    const size = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      // Resizing clears the canvas, so draw even if nothing is burning.
      draw();
      restart();
    });
    size.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    sight.observe(canvas);
    document.addEventListener("visibilitychange", restart);
    reduce.addEventListener("change", restart);

    return () => {
      stop();
      size.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", restart);
      reduce.removeEventListener("change", restart);
    };
  }, [canvasRef, remainingRef, endsAt]);
}
