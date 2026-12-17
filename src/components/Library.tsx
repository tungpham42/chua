"use client";
import { useState } from "react";
import { useCourtyard } from "./CourtyardProvider";
import RoomControls from "./RoomControls";
import RoomStage from "./RoomStage";
import { RoomSign, Vignette } from "./Scenery";
import { deities } from "@/lib/deities";
import type { Dictionary } from "@/i18n/dictionaries";

const colors = ["#8a2f22", "#2f5a38", "#7a431d", "#9a6a12", "#5b2e4a", "#1f4e5f", "#6b4426"];

/** The temple's own texts, kept as books: the verses, the names to recite and the Three Jewels. */
export default function Library({ t }: { t: Dictionary }) {
  const jewels = t.hall.tamBao;
  const shelves = [
    { name: t.sutra.title, books: [{ title: t.pages.verses, lines: t.sutra.lines }] },
    {
      name: t.pages.names108,
      books: deities.map((d) => {
        const x = t.hall.deities[d];
        return { title: x.name, lines: [x.about, x.chant] };
      }),
    },
    {
      name: jewels.title,
      books: [jewels.buddha, jewels.dharma, jewels.sangha].map((j) => ({ title: j.label, lines: [j.body] })),
    },
  ];
  const all = shelves.flatMap((s) => s.books);
  const [open, setOpen] = useState(all[0].title);
  const book = all.find((b) => b.title === open) ?? all[0];
  const { status } = useCourtyard();
  let n = 0;

  return (
    <section className="room room-library">
      <RoomSign title={t.pages.names["thu-vien"]} body={t.pages.libraryBody} />

      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-2 lg:items-start">
        <div className="bookcase">
          {shelves.map((shelf) => (
            <div key={shelf.name}>
              <h2 className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{shelf.name}</h2>
              <ul className="shelf">
                {shelf.books.map((b) => (
                  <li key={b.title}>
                    <button type="button" onClick={() => setOpen(b.title)} aria-pressed={b.title === book.title} className="spine" style={{ background: colors[n++ % colors.length] }}>
                      {b.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div>
          <Vignette art="thu-vien" className="mx-auto max-w-sm" />
          <article aria-live="polite" className="open-book">
            <h2 className="font-display text-3xl">{book.title}</h2>
            {book.lines.map((line) => (
              <p key={line} className="font-display mt-3 text-lg">{line}</p>
            ))}
          </article>
        </div>
      </div>

      {/* The readers: visitors who have entered the courtyard can sit with the books, or stand and walk about. */}
      <div className="relative mx-auto mt-8 max-w-3xl px-4 text-center text-cream">
        {status === "joined" && (
          <div className="relative mx-auto h-56 md:h-72">
            <RoomStage
              room="library"
              label={t.pages.libraryScene}
              className="absolute inset-0"
              camera={{ y: 1.6, z: 7.5, look: 1.0 }}
              you={t.courtyard.you}
            />
          </div>
        )}
        <RoomControls t={t.courtyard} withJoin />
      </div>
    </section>
  );
}
