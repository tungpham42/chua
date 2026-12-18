"use client";
import { useState, type CSSProperties } from "react";
import { useParams } from "next/navigation";
import RoomFloor from "./RoomFloor";
import { RoomSign, Vignette } from "./Scenery";
import { deities } from "@/lib/deities";
import type { Dictionary } from "@/i18n/dictionaries";
import s from "./Library.module.css";

type Kind = "verse" | "name" | "jewel";
type Lang = "vi" | "en";
type Book = { id: string; kind: Kind; title: string; lines: readonly string[] };
type Shelf = { key: Kind; name: string; books: Book[] };

/**
 * Extra reading guidance for the room. It lives here (not in the dictionary)
 * so the room works without touching `src/i18n/dictionaries.ts`, the same way
 * ThreeJewels does. Move it there later if you want every string in one place.
 */
const EXTRA = {
  vi: {
    eyebrow: "Nơi lưu giữ lời dạy",
    stats: { books: "Quyển sách", shelves: "Tầng kệ", lines: "Câu văn", read: "Bạn đã đọc" },
    search: { label: "Tìm sách trên kệ", placeholder: "Tìm một quyển sách…", empty: "Không có quyển nào phù hợp. Thử một từ khác nhé." },
    kind: { verse: "Bài kệ", name: "Danh hiệu", jewel: "Tam Bảo" },
    page: { book: "Quyển", about: "Giới thiệu", chant: "Câu niệm", verse: "Câu", read: "Đã đọc", unread: "Chưa đọc", prev: "Quyển trước", next: "Quyển sau" },
    ritual: {
      title: "Đọc sách trong chùa",
      lede: "Bốn bước nhỏ để một trang sách trở thành một khoảnh khắc yên tĩnh.",
      steps: [
        { title: "Lắng lòng", body: "Rửa tay, tắt thông báo và để những lo toan nằm lại ngoài cửa." },
        { title: "Ngồi thẳng", body: "Giữ lưng thẳng, vai thả lỏng, hít vào một hơi dài trước khi mở sách." },
        { title: "Đọc khe khẽ", body: "Đọc chậm thành tiếng nhẹ, để từng chữ có thời gian lắng xuống." },
        { title: "Hồi hướng", body: "Khép sách lại và gửi lời mong cho mọi người cùng được bình an." },
      ],
    },
    words: {
      title: "Vài từ trên kệ sách",
      items: [
        { term: "Kệ", body: "Bài thơ ngắn, cô đọng một ý dạy để dễ nhớ, dễ ngâm." },
        { term: "Danh hiệu", body: "Tên gọi của một vị Phật hay Bồ Tát, được niệm lên để nhiếp tâm." },
        { term: "Tam Bảo", body: "Phật, Pháp, Tăng: ba chỗ nương tựa của người học Phật." },
        { term: "Hồi hướng", body: "Chia sẻ phước lành của việc tu học cho tất cả chúng sinh." },
      ],
    },
    tip: "Gợi ý: chọn một quyển ngắn mỗi ngày, đọc ba lần. Ít mà đều thường nhẹ nhàng hơn nhiều mà vội.",
  },
  en: {
    eyebrow: "Where the teachings are kept",
    stats: { books: "Books", shelves: "Shelves", lines: "Lines", read: "You have read" },
    search: { label: "Search the shelves", placeholder: "Find a book…", empty: "No book matches that. Try another word." },
    kind: { verse: "Verses", name: "Holy name", jewel: "Three Jewels" },
    page: { book: "Book", about: "About", chant: "To chant", verse: "Line", read: "Read", unread: "Unread", prev: "Previous book", next: "Next book" },
    ritual: {
      title: "Reading in the temple",
      lede: "Four small steps that turn a page into a quiet moment.",
      steps: [
        { title: "Settle", body: "Wash your hands, silence notifications and leave the day's worries at the door." },
        { title: "Sit tall", body: "Straighten your back, soften your shoulders and take one long breath before opening the book." },
        { title: "Read softly", body: "Read slowly in a gentle voice, giving every word time to land." },
        { title: "Dedicate", body: "Close the book and wish that everyone may be at peace." },
      ],
    },
    words: {
      title: "A few words on the shelf",
      items: [
        { term: "Verse", body: "A short poem that packs one teaching into a line that is easy to remember and recite." },
        { term: "Holy name", body: "The name of a Buddha or Bodhisattva, recited to gather the mind." },
        { term: "Three Jewels", body: "Buddha, Dharma and Sangha: the three refuges of a Buddhist practitioner." },
        { term: "Dedication", body: "Sharing the merit of your practice with all beings." },
      ],
    },
    tip: "Tip: pick one short book a day and read it three times. A little, often, is gentler than a lot, rushed.",
  },
} as const;

const SPINE_COLORS = ["#8a2f22", "#2f5a38", "#7a431d", "#9a6a12", "#5b2e4a", "#1f4e5f", "#6b4426"];
const SPINE_HEIGHTS = ["10rem", "11.5rem", "9.5rem", "12rem", "10.5rem"];

const LANTERNS = [
  { x: "5%", len: "2.5rem", d: "0s" },
  { x: "20%", len: "4.5rem", d: "-1.4s" },
  { x: "80%", len: "4.5rem", d: "-0.8s" },
  { x: "95%", len: "2.5rem", d: "-2.6s" },
];

const MOTES = Array.from({ length: 14 }, (_, i) => ({
  x: `${4 + i * 7}%`,
  y: `${12 + ((i * 29) % 70)}%`,
  s: `${0.2 + (i % 3) * 0.12}rem`,
  t: `${9 + (i % 5) * 2}s`,
  d: `${-i * 1.3}s`,
}));

const css = (vars: Record<string, string>) => vars as CSSProperties;

/** A small line icon for each kind of book. */
function Glyph({ kind, className }: { kind: Kind; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {kind === "verse" && (
        <>
          <path d="M12 8h24a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H12" />
          <path d="M12 8a4 4 0 0 0-4 4v26a4 4 0 0 0 4 4h22" />
          <path d="M16 17h17M16 23h17M16 29h10" />
        </>
      )}
      {kind === "name" && (
        <>
          <path d="M24 9c5 4 6 10 0 15-6-5-5-11 0-15Z" />
          <path d="M10 19c6-1 10 2 14 7-7 2-12-1-14-7ZM38 19c-6-1-10 2-14 7 7 2 12-1 14-7Z" />
          <path d="M13 34h22M18 39h12" />
        </>
      )}
      {kind === "jewel" && (
        <>
          <path d="M24 6l7 8-7 10-7-10 7-8Z" />
          <path d="M11 26l6 7-6 8-6-8 6-7ZM37 26l6 7-6 8-6-8 6-7Z" />
        </>
      )}
    </svg>
  );
}

/** Little still-life pieces that stand at the end of each shelf. */
function Ornament({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" className={s.ornament}>
      {kind === "verse" && (
        <g>
          <ellipse cx="32" cy="64" rx="18" ry="5" fill="#2a170b" opacity=".5" />
          <path d="M18 62c0-9 5-14 14-14s14 5 14 14Z" fill="#b9791f" stroke="#ffd66a" strokeWidth="1.5" />
          <path d="M32 48V36" stroke="#ffd66a" strokeWidth="2" />
          <path className={s.flame} d="M32 10c6 8 7 13 0 22-7-9-6-14 0-22Z" fill="#ffb347" />
          <path className={s.flame} d="M32 20c3 4 3 7 0 11-3-4-3-7 0-11Z" fill="#fff1b0" />
        </g>
      )}
      {kind === "name" && (
        <g>
          <ellipse cx="32" cy="66" rx="16" ry="4" fill="#2a170b" opacity=".5" />
          <path d="M22 66c-6-14-4-26 4-30h12c8 4 10 16 4 30Z" fill="#1f4e5f" stroke="#ffd66a" strokeWidth="1.5" />
          <path d="M32 36C30 26 24 18 14 16M32 36c0-12 2-22 10-28M32 36c4-8 12-12 20-10" stroke="#5d8d54" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g transform="translate(14 14)" fill="#f2a0bd" stroke="#d2698c" strokeWidth=".8">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cy="-5" rx="3.5" ry="5.5" transform={`rotate(${a})`} />
            ))}
          </g>
          <circle cx="14" cy="14" r="2.4" fill="#ffe08a" />
        </g>
      )}
      {kind === "jewel" && (
        <g>
          <ellipse cx="32" cy="64" rx="22" ry="5" fill="#2a170b" opacity=".5" />
          <path d="M10 40c0 14 10 22 22 22s22-8 22-22Z" fill="#9a6a12" stroke="#ffd66a" strokeWidth="1.5" />
          <ellipse cx="32" cy="40" rx="22" ry="5" fill="#c58a1c" stroke="#ffd66a" strokeWidth="1.5" />
          <path d="M18 51c8 4 20 4 28 0" stroke="#ffd66a" strokeWidth="1.5" fill="none" />
          <path d="M44 24l10-12" stroke="#ffd66a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="55" cy="11" r="3.5" fill="#ffd66a" />
        </g>
      )}
    </svg>
  );
}

/** The temple's own texts, kept as books: the verses, the names to recite and the Three Jewels. */
export default function Library({ t }: { t: Dictionary }) {
  const params = useParams<{ lang?: string }>();
  const lang: Lang = params?.lang === "en" ? "en" : "vi";
  const x = EXTRA[lang];

  const jewels = t.hall.tamBao;
  const shelves: Shelf[] = [
    {
      key: "verse",
      name: t.sutra.title,
      books: [{ id: "verse-0", kind: "verse", title: t.pages.verses, lines: t.sutra.lines }],
    },
    {
      key: "name",
      name: t.pages.names108,
      books: deities.map((d) => {
        const y = t.hall.deities[d];
        return { id: `name-${d}`, kind: "name" as const, title: y.name, lines: [y.about, y.chant] };
      }),
    },
    {
      key: "jewel",
      name: jewels.title,
      books: [jewels.buddha, jewels.dharma, jewels.sangha].map((j, i) => ({
        id: `jewel-${i}`,
        kind: "jewel" as const,
        title: j.label,
        lines: [j.body],
      })),
    },
  ];

  const all = shelves.flatMap((shelf) => shelf.books);
  const [openId, setOpenId] = useState(all[0].id);
  const [read, setRead] = useState<ReadonlySet<string>>(() => new Set([all[0].id]));
  const [query, setQuery] = useState("");

  const index = Math.max(0, all.findIndex((b) => b.id === openId));
  const book = all[index];
  const shelfName = shelves.find((shelf) => shelf.key === book.kind)?.name ?? "";
  const totalLines = all.reduce((sum, b) => sum + b.lines.length, 0);

  const open = (id: string) => {
    setOpenId(id);
    setRead((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  };

  const q = query.trim().toLocaleLowerCase(lang);
  const matches = (b: Book) => !q || `${b.title} ${b.lines.join(" ")}`.toLocaleLowerCase(lang).includes(q);
  const visible = shelves.map((shelf) => ({ ...shelf, books: shelf.books.filter(matches) })).filter((shelf) => shelf.books.length > 0);

  const prev = all[index - 1];
  const next = all[index + 1];
  const stats = [
    { label: x.stats.books, value: all.length },
    { label: x.stats.shelves, value: shelves.length },
    { label: x.stats.lines, value: totalLines },
    { label: x.stats.read, value: `${read.size}/${all.length}` },
  ];

  return (
    <section className={`room room-library ${s.stage}`}>
      {/* lamp light, hanging lanterns and dust motes drifting in the glow */}
      <div aria-hidden className={s.ambient}>
        <div className={s.glow} />
        <div className={s.beam} />
        {LANTERNS.map((l) => (
          <span key={l.x} className={s.lantern} style={css({ "--x": l.x, "--len": l.len, "--d": l.d })}>
            <i />
          </span>
        ))}
        {MOTES.map((m, i) => (
          <span key={i} className={s.mote} style={css({ "--x": m.x, "--y": m.y, "--s": m.s, "--t": m.t, "--d": m.d })} />
        ))}
      </div>

      <RoomSign title={t.pages.names["thu-vien"]} body={t.pages.libraryBody} />
      <p className="relative text-center text-xs font-semibold uppercase tracking-[0.3em] text-gold-light">{x.eyebrow}</p>

      <dl className={`${s.stats} mx-auto mt-8 max-w-4xl px-4`}>
        {stats.map((stat) => (
          <div key={stat.label} className={s.stat}>
            <dd className="font-display text-3xl text-wood-dark md:text-4xl">{stat.value}</dd>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-dark">{stat.label}</dt>
          </div>
        ))}
      </dl>

      <div className={`${s.layout} mx-auto mt-10 max-w-6xl px-3 md:px-6`}>
        <div className={s.case}>
          <label className={s.search}>
            <span className="sr-only">{x.search.label}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={x.search.placeholder} />
          </label>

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
                  return (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => open(b.id)}
                        aria-pressed={b.id === book.id}
                        className={s.spine}
                        style={css({ "--c": SPINE_COLORS[i % SPINE_COLORS.length], "--h": SPINE_HEIGHTS[i % SPINE_HEIGHTS.length] })}
                      >
                        <span className={s.spineTitle}>{b.title}</span>
                        {done && <span aria-hidden className={s.tick} />}
                        {done && <span className="sr-only"> ({x.page.read})</span>}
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

        <div className={s.reader}>
          <Vignette art="thu-vien" className={`${s.vignette} mx-auto`} />

          <div aria-live="polite">
            <article key={book.id} className={s.spread}>
              <div className={`${s.page} ${s.left}`}>
                <span aria-hidden className={s.ribbon} />
                <Glyph kind={book.kind} className={s.bigGlyph} />
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">{shelfName}</p>
                <h2 className="font-display mt-2 text-4xl leading-tight text-wood-dark md:text-5xl">{book.title}</h2>
                <span aria-hidden className={s.rule} />
                <p className="text-sm font-semibold text-wood">
                  {x.page.book} {index + 1}/{all.length} · {x.kind[book.kind]}
                </p>
                <p className={s.status} data-read={read.has(book.id)}>
                  {read.has(book.id) ? x.page.read : x.page.unread}
                </p>
              </div>

              <div className={`${s.page} ${s.right}`}>
                {book.kind === "verse" && (
                  <ol className={s.verses}>
                    {book.lines.map((line, i) => (
                      <li key={`${i}-${line}`}>
                        <span aria-hidden className={s.num}>
                          {i + 1}
                        </span>
                        <span className="font-display text-xl leading-8">{line}</span>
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
              </div>
            </article>
          </div>

          <nav className={s.pager} aria-label={x.page.book}>
            <button type="button" disabled={!prev} onClick={() => prev && open(prev.id)}>
              <span aria-hidden>←</span> {x.page.prev}
            </button>
            <button type="button" disabled={!next} onClick={() => next && open(next.id)}>
              {x.page.next} <span aria-hidden>→</span>
            </button>
          </nav>
        </div>
      </div>

      <div className={`${s.guide} mx-auto mt-14 max-w-6xl px-3 md:px-6`}>
        <section className={s.ritual}>
          <h2 className="font-display text-4xl text-wood-dark">{x.ritual.title}</h2>
          <p className="mt-2 text-sm leading-7 text-wood">{x.ritual.lede}</p>
          <ol className={s.steps}>
            {x.ritual.steps.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden className={s.seal}>
                  {i + 1}
                </span>
                <h3 className="font-display text-2xl text-wood-dark">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-wood">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.words}>
          <h2 className="font-display text-4xl text-wood-dark">{x.words.title}</h2>
          <dl className={s.glossary}>
            {x.words.items.map((item) => (
              <div key={item.term}>
                <dt className="font-display text-2xl text-wood-dark">{item.term}</dt>
                <dd className="mt-1 text-sm leading-6 text-wood">{item.body}</dd>
              </div>
            ))}
          </dl>
          <p className={s.tip}>{x.tip}</p>
        </section>
      </div>

      <RoomFloor room="library" label={t.pages.libraryScene} courtyard={t.courtyard} />
    </section>
  );
}
