"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useParams } from "next/navigation";
import RoomFloor from "./RoomFloor";
import RoomIncense from "./RoomIncense";
import PdfReader from "./PdfReader";
import PdfShelf from "./PdfShelf";
import { Glyph, Ornament, Teacup, type GlyphKind } from "./LibraryGlyphs";
import { deities } from "@/lib/deities";
import {
  BOOKS,
  BOOK_GROUPS,
  READING_PATH,
  bookOfTheDay,
  type BookGroup,
  type DharmaBook,
  type Lang,
} from "@/lib/books";
import { LIBRARY_COPY } from "@/lib/library-copy";
import type { Dictionary } from "@/i18n/dictionaries";
import s from "./Library.module.css";

type Kind = "verse" | "name" | "jewel" | "book";
type Filter = "all" | "temple" | BookGroup;
type Book = {
  id: string;
  kind: Kind;
  shelf: GlyphKind;
  title: string;
  lines: readonly string[];
  dharma?: DharmaBook;
};
type Shelf = { key: GlyphKind; name: string; books: Book[] };

const STORAGE_KEY = "bodhisara:library:read";
const TEMPLE_SHELVES: readonly GlyphKind[] = ["verse", "name", "jewel"];

/** Each shelf has its own family of warm leather colours. */
const SPINES: Record<GlyphKind, readonly string[]> = {
  sutra: ["#8a2f22", "#9a4a14", "#7a1f1c", "#a3601a"],
  intro: ["#2f5a38", "#3f6b3a", "#4a6b2c", "#2a5246"],
  practice: ["#1f4e5f", "#2d5f72", "#3b4f73", "#1d4a4f"],
  world: ["#5b2e4a", "#6e3a58", "#4b2a5e", "#7a3a48"],
  verse: ["#8a2f22", "#7a431d"],
  name: ["#9a6a12", "#6b4426", "#7a431d"],
  jewel: ["#9a6a12", "#8a2f22", "#2f5a38"],
};
const SPINE_HEIGHTS = ["10rem", "11.5rem", "9.5rem", "12rem", "10.5rem"];

/** Lights in the painting that breathe: [x, y, radius, opacity], in the painting's own 1672 x 941 units. */
const GLOWS = [
  [848, 490, 270, 0.65], // the halo behind the Buddha
  [850, 160, 95, 0.7], // the lotus above the sign
  [262, 365, 120, 0.85], // the lantern on the left pillar
  [1432, 372, 120, 0.85], // the lantern on the right pillar
  [762, 592, 75, 0.8], // the lamps on the desk
  [997, 592, 75, 0.8],
  [848, 345, 45, 0.7], // the lamp hanging under the sign
  [127, 690, 90, 0.85], // the stone lantern
] as const;

/** Specks of dust rising through the light: [left %, seconds to rise, size px]. */
const HERO_MOTES = [
  [8, 15, 3],
  [17, 19, 2],
  [26, 13, 4],
  [35, 21, 2],
  [44, 16, 3],
  [53, 18, 2],
  [62, 14, 4],
  [71, 20, 3],
  [80, 17, 2],
  [88, 15, 3],
  [94, 22, 2],
  [49, 24, 3],
] as const;

const MOTES = Array.from({ length: 18 }, (_, i) => ({
  x: `${3 + i * 5.4}%`,
  y: `${10 + ((i * 29) % 72)}%`,
  s: `${0.2 + (i % 3) * 0.12}rem`,
  t: `${9 + (i % 5) * 2}s`,
  d: `${-i * 1.3}s`,
}));

const css = (vars: Record<string, string>) => vars as CSSProperties;

/** Glide an element into view, or jump straight there for visitors who prefer reduced motion. */
const scrollToEl = (el: HTMLElement | null) =>
  el?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "start",
  });

const loadRead = (): string[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
};

/** The temple's own texts and a shelf of well-loved Dharma books, kept in one warm reading room. */
export default function Library({ t }: { t: Dictionary }) {
  const params = useParams<{ lang?: string }>();
  const lang: Lang = params?.lang === "en" ? "en" : "vi";
  const x = LIBRARY_COPY[lang];

  const jewels = t.hall.tamBao;
  const shelves: Shelf[] = [
    ...BOOK_GROUPS.map((group) => ({
      key: group,
      name: x.shelf[group],
      books: BOOKS.filter((b) => b.group === group).map<Book>((b) => ({
        id: `book-${b.id}`,
        kind: "book",
        shelf: group,
        title: b.title[lang],
        lines: b.teachings[lang],
        dharma: b,
      })),
    })),
    {
      key: "verse",
      name: t.sutra.title,
      books: [
        {
          id: "verse-0",
          kind: "verse",
          shelf: "verse",
          title: t.pages.verses,
          lines: t.sutra.lines,
        },
      ],
    },
    {
      key: "name",
      name: t.pages.names108,
      books: deities.map((d) => {
        const y = t.hall.deities[d];
        return {
          id: `name-${d}`,
          kind: "name" as const,
          shelf: "name" as const,
          title: y.name,
          lines: [y.about, y.chant],
        };
      }),
    },
    {
      key: "jewel",
      name: jewels.title,
      books: [jewels.buddha, jewels.dharma, jewels.sangha].map((j, i) => ({
        id: `jewel-${i}`,
        kind: "jewel" as const,
        shelf: "jewel" as const,
        title: j.label,
        lines: [j.body],
      })),
    },
  ];

  const all = shelves.flatMap((shelf) => shelf.books);
  const firstId = `book-${READING_PATH[0].ids[1]}`;
  const [openId, setOpenId] = useState(firstId);
  const [read, setRead] = useState<ReadonlySet<string>>(
    () => new Set([firstId]),
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [daily, setDaily] = useState<DharmaBook | null>(null);
  const [reading, setReading] = useState<DharmaBook | null>(null);
  const readerRef = useRef<HTMLDivElement>(null);
  const caseRef = useRef<HTMLDivElement>(null);

  // what the visitor has read lives in this browser; the book of the day depends on the date
  useEffect(() => {
    const saved = loadRead();
    if (saved.length) setRead((prev) => new Set([...prev, ...saved]));
    setDaily(bookOfTheDay());
  }, []);

  const remember = useCallback((next: ReadonlySet<string>) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      /* private mode or a full disk: reading still works, it just isn't remembered */
    }
  }, []);

  const index = Math.max(
    0,
    all.findIndex((b) => b.id === openId),
  );
  const book = all[index];
  const shelfName =
    shelves.find((shelf) => shelf.key === book.shelf)?.name ?? "";
  const totalLines = all.reduce((sum, b) => sum + b.lines.length, 0);

  const open = (id: string, scroll = false) => {
    setOpenId(id);
    setRead((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev).add(id);
      remember(next);
      return next;
    });
    if (scroll) scrollToEl(readerRef.current);
  };

  const toggleRead = (id: string) =>
    setRead((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      remember(next);
      return next;
    });

  const q = query.trim().toLocaleLowerCase(lang);
  const haystack = (b: Book) =>
    `${b.title} ${b.lines.join(" ")} ${b.dharma ? `${b.dharma.by[lang]} ${b.dharma.summary[lang]}` : ""}`.toLocaleLowerCase(
      lang,
    );
  const inFilter = (key: GlyphKind) =>
    filter === "all" ||
    (filter === "temple" ? TEMPLE_SHELVES.includes(key) : key === filter);
  const visible = shelves
    .filter((shelf) => inFilter(shelf.key))
    .map((shelf) => ({
      ...shelf,
      books: shelf.books.filter((b) => !q || haystack(b).includes(q)),
    }))
    .filter((shelf) => shelf.books.length > 0);

  const prev = all[index - 1];
  const next = all[index + 1];
  const stats = [
    { label: x.stats.books, value: all.length },
    { label: x.stats.shelves, value: shelves.length },
    { label: x.stats.lines, value: totalLines },
    { label: x.stats.read, value: `${read.size}/${all.length}` },
  ];
  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: x.filters.all },
    ...BOOK_GROUPS.map((g) => ({ key: g as Filter, label: x.shelf[g] })),
    { key: "temple", label: x.filters.temple },
  ];
  const titleOf = (id: string) =>
    BOOKS.find((b) => b.id === id)?.title[lang] ?? id;

  return (
    <section className={`room room-library ${s.stage}`}>
      {/* lamp light and dust motes drifting in the glow behind the page */}
      <div aria-hidden className={s.ambient}>
        <div className={s.glow} />
        <div className={s.beam} />
        {MOTES.map((m, i) => (
          <span
            key={i}
            className={s.mote}
            style={css({
              "--x": m.x,
              "--y": m.y,
              "--s": m.s,
              "--t": m.t,
              "--d": m.d,
            })}
          />
        ))}
      </div>

      {/* the library gate: one big painting, lanterns glowing, light and dust drifting through it.
          The sign is part of the painting, so the heading below is for screen readers and search engines. */}
      <header className={s.hero}>
        <h1 className="sr-only">{t.pages.names["thu-vien"]}</h1>
        <figure className={s.heroFrame}>
          <div className={s.heroArt}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={x.hero.art}
              alt={x.hero.alt}
              width={1672}
              height={941}
              decoding="async"
              fetchPriority="high"
              className="block h-auto w-full"
            />
            <svg
              aria-hidden
              viewBox="0 0 1672 941"
              className="pointer-events-none absolute inset-0 size-full mix-blend-screen"
            >
              <defs>
                <radialGradient id="library-glow">
                  <stop offset="0" stopColor="#fff3bd" stopOpacity=".85" />
                  <stop offset=".35" stopColor="#ffd97a" stopOpacity=".4" />
                  <stop offset="1" stopColor="#ffd97a" stopOpacity="0" />
                </radialGradient>
              </defs>
              {GLOWS.map(([cx, cy, r, o], i) => (
                <circle
                  key={`${cx}-${cy}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  opacity={o}
                  fill="url(#library-glow)"
                  className="glow-pulse"
                  style={{ animationDelay: `${-i * 0.7}s` }}
                />
              ))}
            </svg>
          </div>
          <span aria-hidden className={`${s.shaft} ${s.shaftA}`} />
          <span aria-hidden className={`${s.shaft} ${s.shaftB}`} />
          <span aria-hidden className={s.heroMotes}>
            {HERO_MOTES.map(([left, d, size], i) => (
              <i
                key={i}
                style={css({
                  "--x": `${left}%`,
                  "--d": `${d}s`,
                  "--s": `${size}px`,
                  animationDelay: `${-i * 1.7}s`,
                })}
              />
            ))}
          </span>
          <span aria-hidden className={`${s.corner} ${s.cornerTl}`} />
          <span aria-hidden className={`${s.corner} ${s.cornerTr}`} />
          <span aria-hidden className={`${s.corner} ${s.cornerBl}`} />
          <span aria-hidden className={`${s.corner} ${s.cornerBr}`} />
        </figure>
        <button
          type="button"
          className={`${s.cta} ${s.browse}`}
          onClick={() => scrollToEl(caseRef.current)}
        >
          {x.hero.browse} <span aria-hidden>↓</span>
        </button>
      </header>

      <p className="relative mt-14 text-center text-xs font-semibold uppercase tracking-[0.3em] text-gold-light md:mt-16">
        {x.eyebrow}
      </p>
      <p className="room-lede">{t.pages.libraryBody}</p>

      <dl className={`${s.stats} mx-auto mt-8 max-w-4xl px-4`}>
        {stats.map((stat) => (
          <div key={stat.label} className={s.stat}>
            <dd className="font-display text-3xl text-wood-dark md:text-4xl">
              {stat.value}
            </dd>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-dark">
              {stat.label}
            </dt>
          </div>
        ))}
      </dl>

      {daily && (
        <section
          className={`${s.daily} mx-auto mt-8 max-w-4xl`}
          aria-label={x.daily.eyebrow}
        >
          <Teacup className={s.teacup} />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-light">
              {x.daily.eyebrow}
            </p>
            <h2 className="font-display mt-1 text-3xl leading-tight text-ivory md:text-4xl">
              {daily.title[lang]}
            </h2>
            <p className="mt-1 text-sm font-semibold text-gold-light">
              {daily.by[lang]} · {x.level[daily.level]}
            </p>
            <p className="mt-3 text-sm leading-7 text-cream">
              {daily.summary[lang]}
            </p>
            <button
              type="button"
              className={s.cta}
              onClick={() => open(`book-${daily.id}`, true)}
            >
              {x.daily.open} <span aria-hidden>→</span>
            </button>
          </div>
        </section>
      )}

      <div className={`${s.layout} mx-auto mt-10 max-w-6xl px-3 md:px-6`}>
        <div ref={caseRef} className={s.case}>
          <label className={s.search}>
            <span className="sr-only">{x.search.label}</span>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={x.search.placeholder}
            />
          </label>

          <div role="group" aria-label={x.filters.label} className={s.chips}>
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={filter === c.key}
                onClick={() => setFilter(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>

          {visible.length === 0 && <p className={s.empty}>{x.search.empty}</p>}

          {visible.map((shelf) => (
            <div key={shelf.key} className={s.shelfBlock}>
              <h2 className="flex items-center justify-center gap-2 text-center text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
                <Glyph kind={shelf.key} className="size-5" />
                {shelf.name}
              </h2>
              <ul className={s.shelf}>
                {shelf.books.map((b) => {
                  const i = all.indexOf(b);
                  const done = read.has(b.id);
                  const palette = SPINES[shelf.key];
                  return (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => open(b.id, true)}
                        aria-pressed={b.id === book.id}
                        title={b.title}
                        className={s.spine}
                        style={css({
                          "--c": palette[i % palette.length],
                          "--h": SPINE_HEIGHTS[i % SPINE_HEIGHTS.length],
                        })}
                      >
                        <span className={s.spineTitle}>{b.title}</span>
                        {done && <span aria-hidden className={s.tick} />}
                        {done && (
                          <span className="sr-only"> ({x.page.read})</span>
                        )}
                      </button>
                    </li>
                  );
                })}
                <li aria-hidden className={s.ornamentSlot}>
                  <Ornament kind={shelf.key} />
                </li>
              </ul>
            </div>
          ))}
        </div>

        <div ref={readerRef} className={s.reader}>
          <div aria-live="polite">
            <article key={book.id} className={s.spread}>
              <div className={`${s.page} ${s.left}`}>
                <span aria-hidden className={s.ribbon} />
                <Glyph kind={book.shelf} className={s.bigGlyph} />
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
                  {shelfName}
                </p>
                <h2 className="font-display mt-2 text-4xl leading-tight text-wood-dark md:text-5xl">
                  {book.title}
                </h2>
                <span aria-hidden className={s.rule} />
                {book.dharma && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">
                      {x.page.by}
                    </p>
                    <p className="font-display text-xl text-wood-dark">
                      {book.dharma.by[lang]}
                    </p>
                    <p className={s.level} data-level={book.dharma.level}>
                      {x.level[book.dharma.level]}
                    </p>
                  </>
                )}
                <p className="mt-2 text-sm font-semibold text-wood">
                  {x.page.book} {index + 1}/{BOOKS.length}
                  {!book.dharma && ` · ${x.kind[book.kind]}`}
                </p>
                {book.dharma && (
                  <PdfShelf
                    id={book.dharma.id}
                    copy={x.pdf}
                    onRead={() => setReading(book.dharma ?? null)}
                  />
                )}
                <button
                  type="button"
                  className={s.status}
                  data-read={read.has(book.id)}
                  aria-pressed={read.has(book.id)}
                  onClick={() => toggleRead(book.id)}
                >
                  {read.has(book.id) ? `✓ ${x.page.read}` : x.page.markRead}
                </button>
              </div>

              <div className={`${s.page} ${s.right}`}>
                {book.kind === "verse" && (
                  <ol className={s.verses}>
                    {book.lines.map((line, i) => (
                      <li key={`${i}-${line}`}>
                        <span aria-hidden className={s.num}>
                          {i + 1}
                        </span>
                        <span className="font-display text-xl leading-8">
                          {line}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}

                {book.kind === "name" && (
                  <>
                    <h3 className={s.label}>{x.page.about}</h3>
                    <p className={`${s.body} ${s.drop}`}>{book.lines[0]}</p>
                    <h3 className={`${s.label} mt-6`}>{x.page.chant}</h3>
                    <p className={s.chant}>{book.lines[1]}</p>
                  </>
                )}

                {book.kind === "jewel" &&
                  book.lines.map((line) => (
                    <p key={line} className={`${s.body} ${s.drop}`}>
                      {line}
                    </p>
                  ))}

                {book.dharma && (
                  <>
                    <h3 className={s.label}>{x.page.summary}</h3>
                    <p className={`${s.body} ${s.drop}`}>
                      {book.dharma.summary[lang]}
                    </p>

                    <h3 className={`${s.label} mt-5`}>{x.page.ideas}</h3>
                    <ol className={s.verses}>
                      {book.dharma.teachings[lang].map((line, i) => (
                        <li key={line}>
                          <span aria-hidden className={s.num}>
                            {i + 1}
                          </span>
                          <span className="font-display text-lg leading-7">
                            {line}
                          </span>
                        </li>
                      ))}
                    </ol>

                    <aside className={s.tryIt}>
                      <h3 className={s.label}>{x.page.tryToday}</h3>
                      <p className="font-display mt-1 text-lg leading-7 text-wood-dark">
                        {book.dharma.practice[lang]}
                      </p>
                    </aside>
                    <p className={s.note}>{x.page.disclaimer}</p>
                  </>
                )}
              </div>
            </article>
          </div>

          <nav className={s.pager} aria-label={x.page.book}>
            <button
              type="button"
              disabled={!prev}
              onClick={() => prev && open(prev.id)}
            >
              <span aria-hidden>←</span> {x.page.prev}
            </button>
            <button
              type="button"
              disabled={!next}
              onClick={() => next && open(next.id)}
            >
              {x.page.next} <span aria-hidden>→</span>
            </button>
          </nav>
        </div>
      </div>

      <section className={`${s.path} mx-auto mt-14 max-w-6xl px-3 md:px-6`}>
        <h2 className="font-display text-center text-4xl text-ivory">
          {x.path.title}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-7 text-cream">
          {x.path.lede}
        </p>
        <ol className={s.stages}>
          {READING_PATH.map((stage, i) => (
            <li key={stage.key} className={s.stagecard}>
              <span aria-hidden className={s.seal}>
                {i + 1}
              </span>
              <h3 className="font-display text-2xl text-wood-dark">
                {x.path.stages[stage.key].title}
              </h3>
              <p className="mt-1 text-sm leading-6 text-wood">
                {x.path.stages[stage.key].body}
              </p>
              <ul className={s.stagebooks}>
                {stage.ids.map((id) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => open(`book-${id}`, true)}
                    >
                      {titleOf(id)}
                      {read.has(`book-${id}`) && <span aria-hidden> ✓</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <div className={`${s.guide} mx-auto mt-10 max-w-6xl px-3 md:px-6`}>
        <section className={s.ritual}>
          <h2 className="font-display text-4xl text-wood-dark">
            {x.ritual.title}
          </h2>
          <p className="mt-2 text-sm leading-7 text-wood">{x.ritual.lede}</p>
          <ol className={s.steps}>
            {x.ritual.steps.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden className={s.seal}>
                  {i + 1}
                </span>
                <h3 className="font-display text-2xl text-wood-dark">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-wood">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.words}>
          <h2 className="font-display text-4xl text-wood-dark">
            {x.words.title}
          </h2>
          <dl className={s.glossary}>
            {x.words.items.map((item) => (
              <div key={item.term}>
                <dt className="font-display text-2xl text-wood-dark">
                  {item.term}
                </dt>
                <dd className="mt-1 text-sm leading-6 text-wood">
                  {item.body}
                </dd>
              </div>
            ))}
          </dl>
          <p className={s.tip}>{x.tip}</p>
        </section>
      </div>

      <div className="relative mx-auto mt-8 max-w-2xl px-4 text-center">
        <RoomIncense t={t.memorial} />
      </div>

      {reading && (
        <PdfReader
          id={reading.id}
          title={reading.title[lang]}
          copy={x.pdf}
          onClose={() => setReading(null)}
        />
      )}

      <RoomFloor
        room="library"
        label={t.pages.libraryScene}
        courtyard={t.courtyard}
      />
    </section>
  );
}
