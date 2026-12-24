"use client";
import type { CSSProperties } from "react";
import { useParams } from "next/navigation";
import RoomFloor from "./RoomFloor";
import RoomIncense from "./RoomIncense";
import { RoomSign } from "./Scenery";
import type { Dictionary } from "@/i18n/dictionaries";
import s from "./ThreeJewels.module.css";

type JewelKind = "buddha" | "dharma" | "sangha";
type Lang = "vi" | "en";

/**
 * Extra teaching content for the room. It lives here (not in the dictionary)
 * so this component works without touching `src/i18n/dictionaries.ts`.
 * Move it there later if you want every string in one place.
 */
const EXTRA = {
  vi: {
    analogy: {
      buddha: "Như vị thầy thuốc",
      dharma: "Như phương thuốc",
      sangha: "Như người bạn đồng hành",
    },
    factsTitle: {
      buddha: "Ba đức của Phật",
      dharma: "Giáo pháp cốt lõi",
      sangha: "Lục hòa (trích)",
    },
    facts: {
      buddha: ["Trí đức", "Ân đức", "Đoạn đức"],
      dharma: ["Tứ Diệu Đế", "Bát Chánh Đạo", "Duyên khởi"],
      sangha: ["Thân hòa đồng trú", "Khẩu hòa vô tránh", "Ý hòa đồng duyệt"],
    },
    refuge: {
      title: "Quy y Tam Bảo",
      body: "Quy y là nương tựa vào ba ngôi báu để có phương hướng và sự bình an trên đường tu học. Phật chỉ đường, Pháp là con đường, Tăng là những người cùng đi với mình.",
      note: "Trong lễ quy y, ba lời nguyện này thường được đọc ba lần.",
      vows: [
        { pali: "Buddhaṃ saraṇaṃ gacchāmi", text: "Con xin quy y Phật" },
        { pali: "Dhammaṃ saraṇaṃ gacchāmi", text: "Con xin quy y Pháp" },
        { pali: "Saṅghaṃ saraṇaṃ gacchāmi", text: "Con xin quy y Tăng" },
      ],
    },
  },
  en: {
    analogy: {
      buddha: "Like the physician",
      dharma: "Like the medicine",
      sangha: "Like the companions on the way",
    },
    factsTitle: {
      buddha: "Three virtues of the Buddha",
      dharma: "Core teachings",
      sangha: "The six harmonies (first three)",
    },
    facts: {
      buddha: ["Wisdom", "Compassion", "Freedom from defilement"],
      dharma: ["Four Noble Truths", "Noble Eightfold Path", "Dependent origination"],
      sangha: ["Living together in harmony", "Speaking without quarrel", "Sharing joy of mind"],
    },
    refuge: {
      title: "Taking refuge in the Three Jewels",
      body: "To take refuge is to rely on three precious things for direction and peace on the path. The Buddha points the way, the Dharma is the way, and the Sangha are those who walk it with you.",
      note: "In the refuge ceremony these three vows are usually recited three times.",
      vows: [
        { pali: "Buddhaṃ saraṇaṃ gacchāmi", text: "I go to the Buddha for refuge" },
        { pali: "Dhammaṃ saraṇaṃ gacchāmi", text: "I go to the Dharma for refuge" },
        { pali: "Saṅghaṃ saraṇaṃ gacchāmi", text: "I go to the Sangha for refuge" },
      ],
    },
  },
} as const;

const LANTERNS = [
  { x: "6%", len: "2.5rem", d: "0s" },
  { x: "18%", len: "5rem", d: "-1.2s" },
  { x: "31%", len: "3rem", d: "-2.4s" },
  { x: "69%", len: "3rem", d: "-0.6s" },
  { x: "82%", len: "5rem", d: "-1.8s" },
  { x: "94%", len: "2.5rem", d: "-3s" },
];

const PETALS = Array.from({ length: 10 }, (_, i) => ({
  x: `${6 + i * 9.5}%`,
  s: `${0.6 + (i % 3) * 0.2}rem`,
  t: `${13 + (i % 4) * 3}s`,
  d: `${-i * 2.1}s`,
}));

const css = (vars: Record<string, string>) => vars as CSSProperties;

function JewelMark({ kind }: { kind: JewelKind }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-10">
      {kind === "buddha" && (
        <>
          <path d="M24 8c6 5 7 12 0 18C17 20 18 13 24 8Z" />
          <path d="M9 19c7-1 12 2 15 8-8 2-13-1-15-8ZM39 19c-7-1-12 2-15 8 8 2 13-1 15-8Z" />
          <path d="M12 33h24M17 38h14" />
        </>
      )}
      {kind === "dharma" && (
        <>
          <path d="M7 12c7-2 13-1 17 3 4-4 10-5 17-3v24c-7-2-13-1-17 3-4-4-10-5-17-3V12Z" />
          <path d="M24 15v24M12 19h7M29 19h7M12 25h7M29 25h7" />
        </>
      )}
      {kind === "sangha" && (
        <>
          <circle cx="24" cy="13" r="5" />
          <circle cx="11" cy="20" r="4" />
          <circle cx="37" cy="20" r="4" />
          <path d="M13 39c0-9 4-14 11-14s11 5 11 14M3 38c0-7 3-11 8-11 2 0 4 1 5 2M45 38c0-7-3-11-8-11-2 0-4 1-5 2" />
        </>
      )}
    </svg>
  );
}

/** Slowly turning eight-spoke Dharma wheel behind the central stele. */
function DharmaWheel() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={s.wheel} fill="none" stroke="currentColor">
      <circle cx="100" cy="100" r="96" strokeWidth="2" />
      <circle cx="100" cy="100" r="86" strokeWidth="1" strokeDasharray="2 5" />
      <circle cx="100" cy="100" r="62" strokeWidth="2" />
      <circle cx="100" cy="100" r="16" strokeWidth="3" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45} 100 100)`}>
          <line x1="100" y1="84" x2="100" y2="38" strokeWidth="3" />
          <circle cx="100" cy="30" r="8" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

export default function ThreeJewels({
  t,
  courtyard,
  scene,
  incense,
}: {
  t: Dictionary["hall"]["tamBao"];
  courtyard: Dictionary["courtyard"];
  /** Describes the novices' floor to screen readers. */
  scene: string;
  incense: Dictionary["memorial"];
}) {
  const params = useParams<{ lang?: string }>();
  const lang: Lang = params?.lang === "en" ? "en" : "vi";
  const x = EXTRA[lang];

  // Buddha first on mobile; in the middle (and tallest) from md up.
  const jewels = [
    { kind: "buddha", order: "md:order-2", ...t.buddha },
    { kind: "dharma", order: "md:order-1", ...t.dharma },
    { kind: "sangha", order: "md:order-3", ...t.sangha },
  ] as const;

  return (
    <section className={`room room-jewels ${s.stage}`}>
      <div aria-hidden className="jewel-halo" />

      {/* lantern light, a turning wheel and drifting lotus petals */}
      <div aria-hidden className={s.ambient}>
        <div className={s.glow} />
        <DharmaWheel />
        {LANTERNS.map((l) => (
          <span
            key={l.x}
            className={s.lantern}
            style={css({ "--x": l.x, "--len": l.len, "--d": l.d })}
          >
            <i />
          </span>
        ))}
        {PETALS.map((p, i) => (
          <span
            key={i}
            className={s.petal}
            style={css({ "--x": p.x, "--s": p.s, "--t": p.t, "--d": p.d })}
          />
        ))}
      </div>

      <RoomSign title={t.title} body={t.intro} />
      <p className="relative text-center text-xs font-semibold tracking-[0.3em] text-gold-light">
        {t.eyebrow}
      </p>

      {/* three tall steles, each on a lotus seat; the Buddha stands in the middle and highest */}
      <div
        className={`${s.row} mx-auto mt-10 grid max-w-5xl gap-12 px-6 md:grid-cols-3 md:items-end md:gap-6`}
      >
        {jewels.map((jewel) => (
          <article
            key={jewel.kind}
            className={`${s.stele} ${s[jewel.kind]} ${jewel.order}`}
          >
            <span className={s.mark}>
              <JewelMark kind={jewel.kind} />
            </span>
            <p className="mt-4 text-xs font-bold tracking-[0.12em] text-gold-dark">
              {jewel.label}
            </p>
            <h2 className="font-display mt-1 text-5xl text-wood-dark md:text-6xl">
              {jewel.name}
            </h2>
            <p className={s.analogy}>{x.analogy[jewel.kind]}</p>
            <p className="mt-4 text-sm leading-7 text-wood">{jewel.body}</p>

            <h3 className={s.divider}>{x.factsTitle[jewel.kind]}</h3>
            <ul className={s.facts}>
              {x.facts[jewel.kind].map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>

            <span aria-hidden className={s.lotus}>
              {Array.from({ length: 7 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          </article>
        ))}
      </div>

      {/* positioned, so that it is drawn over the drifting petals' layer */}
      <div className="relative mt-10 px-3">
        <RoomIncense t={incense} />
      </div>

      {/* the refuge vows: a real sequence, so numbered */}
      <section className={`${s.refuge} mx-6 md:mx-auto`}>
        <div>
          <h2 className="font-display text-4xl text-wood-dark">{x.refuge.title}</h2>
          <p className="mt-3 text-sm leading-7 text-wood">{x.refuge.body}</p>
          <p className="mt-3 text-sm italic leading-7 text-wood">{x.refuge.note}</p>
        </div>
        <ol className={s.vows}>
          {x.refuge.vows.map((vow) => (
            <li key={vow.pali}>
              <span lang="pi" className={s.pali}>
                {vow.pali}
              </span>
              <span className={s.vowText}>{vow.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <RoomFloor room="jewels" label={scene} courtyard={courtyard} />
    </section>
  );
}
