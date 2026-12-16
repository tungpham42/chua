"use client";
import { useEffect, useState } from "react";

/** A path of stepping stones down the edge of the page: where you are in the temple, and a way to walk on. */
export default function PathNav({ items, label }: { items: { id: string; title: string }[]; label: string }) {
  const [active, setActive] = useState(items[0].id);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const i of items) {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label={label} className="fixed right-2 top-1/2 z-40 -translate-y-1/2 md:right-5">
      <ol className="flex flex-col items-end gap-3">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={i.id === active ? "location" : undefined} className="group flex items-center gap-2">
              <span className="pointer-events-none hidden rounded-md bg-wood-dark/90 px-2 py-0.5 text-xs text-ivory opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
                {i.title}
              </span>
              <span className={`block rounded-[50%] border-2 border-wood-dark/70 shadow transition-all ${i.id === active ? "h-3.5 w-5 bg-gold" : "h-2.5 w-4 bg-ivory/90 group-hover:bg-cream-deep"}`} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
