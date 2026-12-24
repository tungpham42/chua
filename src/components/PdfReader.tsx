"use client";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import type { LibraryCopy } from "@/lib/library-copy";
import { pdfUrl } from "./PdfShelf";
import s from "./PdfReader.module.css";

type Paper = "lamp" | "sepia" | "night";
const PAPERS: readonly Paper[] = ["lamp", "sepia", "night"];
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.6;

const save = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* reading still works, it just isn't remembered */
  }
};
const load = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** One sheet. It is only painted while near the screen, so long books stay light on phones. */
function Sheet({ pdf, num, width, ratio, label }: { pdf: PDFDocumentProxy; num: number; width: number; ratio: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [own, setOwn] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: el.parentElement, rootMargin: "120% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!near) {
      el.replaceChildren(); // give the canvas memory back
      return;
    }
    let cancelled = false;
    let task: RenderTask | undefined;
    (async () => {
      const page = await pdf.getPage(num);
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      setOwn(base.height / base.width);
      // sharp on retina screens, but under the canvas size limit of mobile Safari
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(8_000_000 / (width * width * (base.height / base.width))));
      const viewport = page.getViewport({ scale: (width / base.width) * dpr });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      task = page.render({ canvas, viewport });
      await task.promise;
      if (!cancelled) el.replaceChildren(canvas);
    })().catch(() => {
      /* cancelled by a zoom or by closing the book */
    });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, num, width, near]);

  return <div ref={ref} role="img" aria-label={label} className={s.sheet} style={{ width, height: width * (own ?? ratio) }} />;
}

/** A full-screen, lamp-lit reading desk for one book's PDF. */
export default function PdfReader({ id, title, copy, onClose }: { id: string; title: string; copy: LibraryCopy["pdf"]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const restored = useRef(false);
  const anchor = useRef<number | null>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [ratio, setRatio] = useState(1.414);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [room, setRoom] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);
  const [paper, setPaper] = useState<Paper>("lamp");
  const pageKey = `bodhisara:library:page:${id}`;
  const total = pdf?.numPages ?? 0;
  const width = Math.floor(Math.min(room, 860) * zoom);

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const saved = load("bodhisara:library:paper") as Paper | null;
    if (saved && PAPERS.includes(saved)) setPaper(saved);
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const pad = el.clientWidth < 600 ? 16 : 64;
      anchor.current = el.scrollTop / (el.scrollHeight || 1);
      setRoom(el.clientWidth - pad);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    setFailed(false);
    (async () => {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      if (cancelled) return;
      const task = pdfjs.getDocument({ url: pdfUrl(id) });
      destroy = () => void task.destroy();
      task.onProgress = ({ loaded, total: size }: { loaded: number; total: number }) => {
        if (size) setProgress(Math.min(100, Math.round((loaded / size) * 100)));
      };
      const doc = await task.promise;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 });
      if (cancelled) return;
      setRatio(first.height / first.width);
      setPdf(doc);
    })().catch(() => {
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [id, attempt]);

  const goTo = (n: number) => {
    const el = scroller.current;
    const target = el?.querySelectorAll<HTMLElement>(`.${s.sheet}`)[Math.min(Math.max(n, 1), total) - 1];
    if (el && target) el.scrollTop = target.offsetTop - 12;
  };

  // open where the reader left off; afterwards keep the same spot through zooms and rotations
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !pdf || width <= 0) return;
    if (!restored.current) {
      restored.current = true;
      goTo(Number(load(pageKey)) || 1);
    } else if (anchor.current !== null) {
      el.scrollTop = anchor.current * el.scrollHeight;
    }
    anchor.current = null;
  }, [pdf, width]); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const el = scroller.current;
    if (!el || !pdf) return;
    const line = el.scrollTop + el.clientHeight * 0.4;
    const sheets = el.querySelectorAll<HTMLElement>(`.${s.sheet}`);
    let current = 1;
    sheets.forEach((sheet, i) => {
      if (sheet.offsetTop <= line) current = i + 1;
    });
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) current = sheets.length;
    if (current !== page) {
      setPage(current);
      save(pageKey, String(current));
    }
  };

  const zoomTo = (next: number) => {
    const el = scroller.current;
    if (el) anchor.current = el.scrollTop / (el.scrollHeight || 1);
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(next * 10) / 10)));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation(); // the room behind must not react to these keys
    if ((e.target as HTMLElement).tagName === "INPUT" || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") goTo(page + 1);
    else if (e.key === "ArrowLeft") goTo(page - 1);
    else if (e.key === "+" || e.key === "=") zoomTo(zoom + 0.2);
    else if (e.key === "-") zoomTo(zoom - 0.2);
    else return;
    e.preventDefault();
  };

  return (
    <dialog ref={dialog} className={s.desk} data-paper={paper} aria-label={title} onClose={onClose} onKeyDown={onKeyDown}>
      <header className={s.bar}>
        <span aria-hidden className={s.lantern} />
        <h2 className={s.title}>{title}</h2>
        <a className={s.secondary} href={pdfUrl(id)} download={`${id}.pdf`}>{copy.download}</a>
        <button type="button" className={s.round} aria-label={copy.close} onClick={() => dialog.current?.close()}>✕</button>
        <span aria-hidden className={s.ribbon} style={{ transform: `scaleX(${total ? page / total : 0})` }} />
      </header>

      <div ref={scroller} className={s.scroller} onScroll={onScroll} tabIndex={0}>
        {pdf && width > 0 &&
          Array.from({ length: total }, (_, i) => (
            <Sheet key={i} pdf={pdf} num={i + 1} width={width} ratio={ratio} label={`${copy.page} ${i + 1}`} />
          ))}
        {!pdf && (
          <div className={s.waiting} role="status">
            {failed ? (
              <>
                <p>{copy.error}</p>
                <button type="button" className={s.primary} onClick={() => setAttempt((a) => a + 1)}>{copy.retry}</button>
              </>
            ) : (
              <>
                <span aria-hidden className={s.candle} />
                <p>{copy.loading} {progress > 0 && `${progress}%`}</p>
              </>
            )}
          </div>
        )}
      </div>

      <footer className={s.tools}>
        <div className={s.group}>
          <button type="button" className={s.round} aria-label={copy.prev} disabled={page <= 1} onClick={() => goTo(page - 1)}>‹</button>
          <span className={s.count}>{total ? `${page} / ${total}` : "…"}</span>
          <button type="button" className={s.round} aria-label={copy.next} disabled={page >= total} onClick={() => goTo(page + 1)}>›</button>
        </div>
        <input className={s.slider} type="range" min={1} max={Math.max(total, 1)} value={page} disabled={total < 2} aria-label={copy.page} onChange={(e) => goTo(Number(e.target.value))} />
        <div className={s.group}>
          <button type="button" className={s.round} aria-label={copy.zoomOut} disabled={zoom <= MIN_ZOOM} onClick={() => zoomTo(zoom - 0.2)}>−</button>
          <button type="button" className={s.count} title={copy.fit} onClick={() => zoomTo(1)}>{Math.round(zoom * 100)}%</button>
          <button type="button" className={s.round} aria-label={copy.zoomIn} disabled={zoom >= MAX_ZOOM} onClick={() => zoomTo(zoom + 0.2)}>+</button>
        </div>
        <div className={s.group} role="group" aria-label={copy.paper}>
          {PAPERS.map((p) => (
            <button key={p} type="button" className={s.swatch} data-swatch={p} aria-label={copy.papers[p]} title={copy.papers[p]} aria-pressed={paper === p}
              onClick={() => {
                setPaper(p);
                save("bodhisara:library:paper", p);
              }} />
          ))}
        </div>
      </footer>
    </dialog>
  );
}
