"use client";
import { useEffect, useRef, type RefObject } from "react";
import {
  createPainter,
  emberAt,
  SCENE_H,
  SCENE_TOP,
  SCENE_W,
  STICK_COUNT,
} from "@/lib/incense-canvas";
import { createSmoke, FADE_S, type SmokeOptions } from "@/lib/incense-smoke";
import { BURN_MS } from "./TempleContext";

/* Smoke and embers move slowly, so half the screen's refresh rate is enough and spares the battery. */
const FRAME_MS = 1000 / 30;
const CALM_FRAME_MS = 1000 / 20;

type Burn = { start: number; end: number };
type Drawing = {
  draw: (burn: Burn | null, now: number, calm: boolean, lit: boolean) => void;
  destroy?: () => void;
};
type CanvasRef = RefObject<HTMLCanvasElement | null>;

/**
 * Animates canvases while something burns. Everything is worked out from the clock, so a visitor who comes back,
 * turns the phone or switches apps finds the sticks as far burnt as they should be. Frames are only drawn while
 * there is something burning and the first canvas is on screen.
 */
function useBurnLoop(
  refs: readonly CanvasRef[],
  setup: (canvases: HTMLCanvasElement[]) => Drawing | null,
  endsAt: number | undefined,
) {
  const lastEnd = useRef<number>(undefined);

  useEffect(() => {
    const canvases = refs.map((r) => r.current!);
    if (canvases.some((c) => !c)) return;
    const drawing = setup(canvases);
    if (!drawing) return;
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
      const burning =
        end !== undefined &&
        (endsAt !== undefined || (now >= end && now < end + FADE_S * 1000));
      drawing!.draw(
        burning ? { start: end - BURN_MS, end } : null,
        now,
        reduce.matches,
        endsAt !== undefined,
      );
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
      for (const canvas of canvases) {
        canvas.width = Math.round(canvas.clientWidth * scale);
        canvas.height = Math.round(canvas.clientHeight * scale);
      }
      // Resizing clears the canvas, so draw even if nothing is burning.
      draw();
      restart();
    });
    size.observe(canvases[0]);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    sight.observe(canvases[0]);
    document.addEventListener("visibilitychange", restart);
    reduce.addEventListener("change", restart);

    return () => {
      stop();
      size.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", restart);
      reduce.removeEventListener("change", restart);
      drawing.destroy?.();
    };
    // The refs and the setup function never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt]);
}

const ALTAR_SMOKE: SmokeOptions = {
  view: { x: 0, y: SCENE_TOP, width: SCENE_W, height: SCENE_H },
  source: (i, t) => emberAt(i, Math.min(1, (t * 1000) / BURN_MS)),
  sticks: STICK_COUNT,
};

function altarDrawing([sticks, smokeCanvas]: HTMLCanvasElement[]): Drawing | null {
  const ctx = sticks.getContext("2d");
  if (!ctx) return null;
  const paint = createPainter(ctx);
  const smoke = createSmoke(smokeCanvas, ALTAR_SMOKE);
  const remaining = sticks.closest("button")?.querySelector<HTMLElement>("[data-remaining]");
  return {
    draw(burn, now, calm, lit) {
      const elapsed = burn ? Math.max(0, now - burn.start) / 1000 : undefined;
      const burnt = burn ? Math.min(1, (elapsed! * 1000) / BURN_MS) : 0;
      /* The embers die in the first second and a half after the burn's end. */
      const strength = !burn ? 0 : lit ? 1 : Math.max(0, 1 - (now - burn.end) / 1500);
      paint({ elapsed, burnt, strength, time: (now / 1000) % 3600, calm });
      smoke.draw(burn, now, calm);
      if (remaining) remaining.style.transform = `scaleX(${lit ? 1 - burnt : 0})`;
    },
    destroy: smoke.destroy,
  };
}

/** Runs the altar's animation: one canvas for the sticks, one above it for the smoke. */
export function useIncenseCanvas(
  sticks: CanvasRef,
  smoke: CanvasRef,
  endsAt: number | undefined,
) {
  useBurnLoop([sticks, smoke], altarDrawing, endsAt);
}

/* The burner in the memorial's painting, in pixels of the painting. The plumes are drawn 1.2 times their size. */
export const PAINTED_SMOKE_BOX: [number, number, number, number] = [717, 128, 240, 408];
const PAINTED_TIPS = [79, 101, 122];

function paintedDrawing([canvas]: HTMLCanvasElement[]): Drawing {
  return createSmoke(canvas, {
    view: { x: 0, y: 0, width: 200, height: 340 },
    source: (i) => [PAINTED_TIPS[i], 300],
    sticks: PAINTED_TIPS.length,
    onLight: true,
  });
}

/** The smoke that rises from the painted burner. */
export function useBurnerSmoke(canvas: CanvasRef, endsAt: number | undefined) {
  useBurnLoop([canvas], paintedDrawing, endsAt);
}
