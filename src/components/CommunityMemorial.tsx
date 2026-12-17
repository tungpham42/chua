"use client";
import { useState, type CSSProperties } from "react";
import AncestorCard, { useAncestors } from "./AncestorCard";
import { useCourtyard } from "./CourtyardProvider";
import { Prayers } from "./MemorialCorner";
import RoomControls from "./RoomControls";
import RoomStage from "./RoomStage";
import TieuStage from "./TieuStage";
import { useTemple } from "./TempleContext";
import type { Ancestor } from "@/lib/ancestors";
import { deities } from "@/lib/deities";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/* Everything placed on the painting is measured in pixels of public/art/khu-tuong-niem-cong-dong.webp. */
const W = 1672;
const H = 941;
type Box = [left: number, top: number, width: number, height: number];
const place = ([l, t, w, h]: Box) => ({
  left: `${(l / W) * 100}%`,
  top: `${(t / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
});

/** Rows of painted shelf lanterns, from the first lantern's centre to the last one's: left then right, top then bottom. */
const SHELVES = [
  { from: [117, 372], to: [324, 390] },
  { from: [1348, 390], to: [1548, 372] },
  { from: [123, 427], to: [332, 433] },
  { from: [1342, 434], to: [1547, 425] },
] as const;
const PER_SHELF = 9;
const LANTERNS: Box[] = SHELVES.flatMap(({ from, to }) =>
  Array.from({ length: PER_SHELF }, (_, i): Box => {
    const k = i / (PER_SHELF - 1);
    return [
      from[0] + (to[0] - from[0]) * k - 11,
      from[1] + (to[1] - from[1]) * k - 23,
      22,
      46,
    ];
  }),
);
const PER_PAGE = LANTERNS.length;

export default function CommunityMemorial({
  locale,
  t,
  memorial,
  ancestors,
  deities: names,
  courtyard,
}: {
  locale: Locale;
  t: Dictionary["community"];
  memorial: Dictionary["memorial"];
  ancestors: Dictionary["ancestors"];
  deities: Dictionary["hall"]["deities"];
  courtyard: Dictionary["courtyard"];
}) {
  const { deity, setDeity, lit, offerIncense, bows } = useTemple();
  const { status } = useCourtyard();
  const { items, state } = useAncestors();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [chosen, setChosen] = useState<Ancestor | null>(null);
  const burning = deity in lit;
  const anyLit = Object.keys(lit).length > 0;

  const needle = query.trim().toLocaleLowerCase("vi");
  const found = items.filter((a) =>
    a.fullName.toLocaleLowerCase("vi").includes(needle),
  );
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const current = Math.min(page, pages - 1);
  const shown = found.slice(current * PER_PAGE, (current + 1) * PER_PAGE);
  const camera = { y: 1.6, z: 9.8, look: 1.0 };

  return (
    <section className="room room-community">
      {/* The painted signs name the hall in Vietnamese; where they are cropped away or unreadable, this does. */}
      <h1
        className={`community-title heading ${locale === "vi" ? "community-title--painted" : ""}`}
      >
        {t.title}
      </h1>

      <div className="memorial-view">
        <div className="memorial-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/art/khu-tuong-niem-cong-dong.webp"
            alt={t.painting}
            width={W}
            height={H}
            fetchPriority="high"
            className="block h-auto w-full"
          />

          {locale !== "vi" && (
            <>
              <p
                className="memorial-sign memorial-sign--left"
                style={place([130, 246, 196, 94])}
              >
                {t.signLeft}
              </p>
              <p
                className="memorial-sign memorial-sign--right"
                style={place([1343, 247, 200, 90])}
              >
                {t.signRight}
              </p>
            </>
          )}

          {/* A painted lantern for each name on this page. The list below holds the same names for keyboards
              and screen readers, so these are a shortcut for the pointer only. */}
          {shown.map((a, i) => (
            <button
              key={a.id}
              type="button"
              tabIndex={-1}
              aria-hidden
              data-name={a.fullName}
              onClick={() => setChosen(a)}
              className="memorial-lamp"
              style={place(LANTERNS[i]) as CSSProperties}
            />
          ))}

          <button
            type="button"
            onClick={offerIncense}
            disabled={burning}
            aria-label={memorial.incense}
            title={memorial.incense}
            className="memorial-burner"
            style={place([775, 478, 124, 118])}
          />

          {anyLit && (
            <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="memorial-lit">
              <defs>
                <radialGradient id="memorial-glow">
                  <stop offset="0" stopColor="#ffd97a" stopOpacity=".7" />
                  <stop offset="1" stopColor="#ffd97a" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse
                cx="837"
                cy="500"
                rx="120"
                ry="90"
                fill="url(#memorial-glow)"
                className="glow-pulse"
              />
              {[812, 824, 838, 851, 863].map((x, i) => (
                <g key={x}>
                  <path
                    className="incense-smoke"
                    style={{ animationDelay: `${i * 0.7}s` }}
                    d={`M${x} 486 c-14 -18 14 -28 0 -48 s13 -28 0 -52`}
                  />
                  <circle
                    cx={x}
                    cy="488"
                    r="5"
                    fill="#ff5a1f"
                    stroke="#ffe08a"
                    strokeWidth="2.5"
                  />
                </g>
              ))}
            </svg>
          )}
        </div>

        {/* Once in the courtyard, the visitors here are the real ones; before that, two novices pray. */}
        <div className="memorial-floor">
          {status === "joined" ? (
            <RoomStage
              room="memorial"
              label={memorial.scene}
              className="absolute inset-0"
              camera={camera}
              you={courtyard.you}
              lit={burning}
              bow={bows}
              standing="pray"
            />
          ) : (
            <TieuStage
              label={memorial.scene}
              className="absolute inset-0"
              camera={camera}
              lit={burning}
              bow={bows}
              tieus={[
                { pose: "pray", x: -0.9, z: 0 },
                {
                  pose: "pray",
                  x: 0.9,
                  z: 0.1,
                  you: true,
                  name: courtyard.you,
                },
              ]}
            />
          )}
        </div>
      </div>

      <div className="relative mx-auto mt-6 max-w-2xl px-4 text-center">
        <p className="lede">{memorial.body}</p>
        <div
          role="group"
          aria-label={memorial.choose}
          className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2"
        >
          {deities.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeity(d)}
              aria-pressed={d === deity}
              className={`min-h-11 cursor-pointer rounded-2xl border px-2 py-1.5 text-sm leading-snug text-balance transition-colors ${d === deity ? "border-gold bg-gold text-wood-dark font-semibold" : "border-wood/40 text-wood hover:border-gold-dark"}`}
            >
              {names[d].name}
            </button>
          ))}
        </div>
        <p className="mt-3 text-wood">
          {memorial.before.replace("{name}", names[deity].name)}
        </p>
        <button
          type="button"
          onClick={offerIncense}
          disabled={burning}
          className="btn-primary mt-3 disabled:cursor-default disabled:opacity-60"
        >
          {burning ? memorial.burning : memorial.incense}
        </button>
        <div className="mt-3">
          <RoomControls t={courtyard} withJoin />
        </div>
      </div>

      {/* Keyed by statue, so a chosen prayer and its list never carry over to another altar. */}
      <div className="mx-auto mt-10 max-w-2xl px-3">
        <div id="loi-nguyen" className="paper scroll-mt-6 text-wood-dark">
          <Prayers key={deity} deity={deity} locale={locale} t={memorial} />
        </div>
      </div>

      <AncestorCard
        locale={locale}
        t={ancestors}
        chosen={chosen}
        onClose={() => setChosen(null)}
      />
    </section>
  );
}
