"use client";
import { useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { CurvedRoof, Lantern, Tree } from "./Architecture";
import TieuStage from "./TieuStage";
import { useTemple } from "./TempleContext";
import { useCourtyard } from "./CourtyardProvider";
import { ringBell } from "@/lib/bell";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Four pillars, four immeasurables: Từ, Bi, Hỷ, Xả. */
const pillars = [
  { x: 226, w: 26, words: ["TỪ", "BI"] },
  { x: 548, w: 26, words: ["HỶ", "XẢ"] },
];

const entryCopy = {
  vi: {
    practiceEyebrow: "NHỮNG ĐIỀU CÓ THỂ THỰC HÀNH",
    practiceTitle: "Thực hành",
    spaceEyebrow: "DẠO BƯỚC TRONG CHÙA",
    spaceTitle: "Không gian",
    incense: "Thắp hương",
    recite: "Niệm Phật",
    prayer: "Cầu nguyện",
    bell: "Thỉnh chuông",
    meditation: "Thiền định",
    mainHall: "Chánh điện",
    sutra: "Kinh đường",
    zen: "Thiền đường",
    memorial: "Góc tưởng niệm",
    courtyard: "Sân chùa",
  },
  en: {
    practiceEyebrow: "WAYS TO PRACTICE",
    practiceTitle: "Practices",
    spaceEyebrow: "PLACES TO VISIT",
    spaceTitle: "Temple spaces",
    incense: "Offer incense",
    recite: "Recite the Buddha's name",
    prayer: "Offer a prayer",
    bell: "Ring the bell",
    meditation: "Meditate",
    mainHall: "Main hall",
    sutra: "Sutra hall",
    zen: "Meditation hall",
    memorial: "Remembrance",
    courtyard: "Courtyard",
  },
} as const;

type EntryItem = { label: string; href?: string; onClick?: () => void };

function EntryPanel({
  eyebrow,
  title,
  items,
  variant,
  className,
}: {
  eyebrow: string;
  title: string;
  items: EntryItem[];
  variant: "practice" | "spaces";
  className: string;
}) {
  return (
    <nav
      className={`entry-menu entry-menu--${variant} self-center ${className}`}
      aria-label={title}
    >
      <p className="entry-menu__eyebrow">{eyebrow}</p>
      <h2 className="entry-menu__title">{title}</h2>
      <ol className="entry-menu__list">
        {items.map((item, index) => {
          const content = (
            <>
              <span className="entry-menu__number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="entry-menu__label">{item.label}</span>
              <span className="entry-menu__arrow" aria-hidden="true">→</span>
            </>
          );
          return (
            <li key={item.label}>
              {item.href ? (
                <a href={item.href} className="entry-menu__item">{content}</a>
              ) : (
                <button type="button" onClick={item.onClick} className="entry-menu__item">
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function Gate({
  lang,
  t,
  navLabel,
  languageLabel,
  you,
}: {
  lang: Locale;
  t: Dictionary["gate"];
  navLabel: string;
  languageLabel: string;
  you: string;
}) {
  const [open, setOpen] = useState(false);
  const { bow, bows, offerIncense } = useTemple();
  const { status, enter: joinCourtyard } = useCourtyard();
  const labels = entryCopy[lang];

  function goTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Actions are intentionally separate from the physical places listed on the other side.
  const practices: EntryItem[] = [
    { label: labels.incense, onClick: () => { offerIncense(); goTo("tuong-niem"); } },
    { label: labels.recite, href: "#niem-phat" },
    { label: labels.prayer, onClick: () => goTo("tuong-niem") },
    { label: labels.bell, onClick: () => { ringBell(150); bow(); } },
    { label: labels.meditation, href: "#thien-duong" },
  ];

  const spaces: EntryItem[] = [
    { label: labels.mainHall, href: "#chanh-dien" },
    { label: labels.sutra, href: "#kinh-duong" },
    { label: labels.zen, href: "#thien-duong" },
    { label: labels.memorial, href: "#tuong-niem" },
    { label: labels.courtyard, href: "#san" },
  ];

  function enter() {
    // Stepping inside gives the visitor an anonymous name and a place in the courtyard.
    if (status !== "joined") joinCourtyard();
    if (!open) {
      ringBell(130);
      bow();
      setOpen(true);
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setTimeout(
      () =>
        document
          .getElementById("san")
          ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }),
      open ? 0 : reduced ? 100 : 1500,
    );
  }

  return (
    <section
      id="cong"
      aria-label={navLabel}
      className="relative flex min-h-[max(100svh,46rem)] flex-col overflow-hidden bg-gradient-to-b from-[#f4dfa0] via-[#fbf0cf] to-ivory"
    >
      {/* morning sun and far hills */}
      <div
        aria-hidden
        className="absolute left-1/2 top-[8%] size-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#fff6d8_0%,#fff2c4aa_30%,transparent_68%)]"
      />
      <svg
        aria-hidden
        viewBox="0 0 1440 300"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-[22%] h-[34%] w-full"
      >
        <path
          d="M0 160 C180 60 300 140 480 90 S820 40 1000 110 1300 60 1440 120 V300 H0Z"
          fill="#b9d3a0"
        />
        <path
          d="M0 210 C200 140 380 220 600 170 S1000 130 1200 190 1380 170 1440 190 V300 H0Z"
          fill="#8fb878"
        />
      </svg>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-b from-[#6f9c63] to-[#4f7d4a]"
      />

      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-5 md:px-12">
        <span className="font-display text-2xl tracking-wide text-wood-dark">
          BODHISARA
        </span>
        <LanguageSwitcher current={lang} label={languageLabel} />
      </header>

      <div className="relative z-20 mx-auto mt-2 max-w-xl px-6 text-center">
        <h1 className="font-display text-[clamp(2rem,8vw,3.5rem)] font-light leading-[1.15] text-balance">
          {t.title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-pretty text-wood">{t.body}</p>
        <button type="button" onClick={enter} className="btn-primary mt-5">
          {open ? t.enter : t.cta}
        </button>
      </div>

      <div className="relative z-10 mx-auto mt-4 grid w-full max-w-[96rem] grid-cols-1 items-center gap-5 px-4 pb-5 sm:mt-6 lg:mt-auto lg:grid-cols-[minmax(13rem,0.82fr)_minmax(0,2.6fr)_minmax(13rem,0.82fr)] lg:gap-6">
        <div
          className={`relative z-10 mx-auto w-full max-w-[56rem] lg:order-2 ${open ? "gate-open" : ""}`}
          style={{ maxWidth: "min(56rem, 100%)" }}
        >
        <svg
          viewBox="0 0 800 520"
          role="img"
          aria-label={t.scene}
          className="block w-full"
        >
          <Tree x={70} y={470} s={1.15} />
          <Tree x={738} y={470} s={1.05} tone={1} />

          {/* stone path and steps */}
          <path d="M290 470 H510 L585 520 H215Z" fill="#dccfae" />
          <g stroke="#b9a883" strokeWidth="1.5" fill="none">
            <path d="M277 484 H523 M262 498 H538 M246 512 H554 M400 470 V520" />
          </g>

          {/* what lies beyond the doors: a lit courtyard */}
          <defs>
            <linearGradient id="beyond" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff6d8" />
              <stop offset=".55" stopColor="#cfe3b0" />
              <stop offset="1" stopColor="#8fb878" />
            </linearGradient>
          </defs>
          <rect x="278" y="338" width="244" height="132" fill="url(#beyond)" />
          <g>
            <path d="M360 410 q40-34 80 0 v-3 H360Z" fill="#9a5f3a" />
            <rect x="372" y="406" width="56" height="26" fill="#f3e4b8" />
            <ellipse cx="320" cy="448" rx="38" ry="9" fill="#7fb5b0" />
            <path d="M378 470 L392 432 H408 L422 470Z" fill="#dccfae" />
          </g>

          {/* side walls with a tiled cap */}
          {[40, 585].map((x) => (
            <g key={x}>
              <rect x={x} y="372" width="175" height="98" fill="#f3e4b8" />
              <rect
                x={x - 8}
                y="356"
                width="191"
                height="18"
                rx="4"
                fill="#9a5f3a"
                stroke="#4a2a16"
                strokeWidth="2"
              />
              <path
                d={`M${x} 392 H${x + 175} M${x} 426 H${x + 175}`}
                stroke="#d4bf86"
                strokeWidth="2"
              />
              <rect
                x={x + 62}
                y="394"
                width="52"
                height="38"
                rx="26"
                fill="#fbf5e6"
                stroke="#8a5d12"
                strokeWidth="2"
              />
              <path
                d={`M${x + 88} 394 V432 M${x + 62} 413 H${x + 114}`}
                stroke="#8a5d12"
                strokeOpacity=".5"
              />
            </g>
          ))}
          <rect x="200" y="470" width="400" height="12" fill="#cbbd9b" />

          {/* pillars with couplet boards */}
          {pillars.map((p) => (
            <g key={p.x}>
              <rect x={p.x} y="262" width={p.w} height="208" fill="#6b4426" />
              <rect
                x={p.x + 4}
                y="262"
                width="5"
                height="208"
                fill="#fff"
                opacity=".1"
              />
              <rect
                x={p.x - 6}
                y="458"
                width={p.w + 12}
                height="14"
                rx="3"
                fill="#cbbd9b"
                stroke="#8c7b57"
              />
              <rect
                x={p.x + 3}
                y="300"
                width={p.w - 6}
                height="84"
                rx="3"
                fill="#f3e4b8"
                stroke="#d9a441"
              />
              {p.words.map((word, i) => (
                <text
                  key={word}
                  x={p.x + p.w / 2}
                  y={327 + i * 34}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#44291a"
                  fontFamily="Georgia, serif"
                >
                  {word}
                </text>
              ))}
            </g>
          ))}

          {/* the doors: two wooden leaves that swing aside */}
          {[
            { x: 278, side: "left" },
            { x: 400, side: "right" },
          ].map(({ x, side }) => (
            <g key={side} className={`gate-door ${side}`}>
              <rect
                x={x}
                y="338"
                width="122"
                height="132"
                fill="#8a5a34"
                stroke="#44291a"
                strokeWidth="2"
              />
              {[0, 1].map((r) =>
                [0, 1].map((c) => (
                  <rect
                    key={`${r}${c}`}
                    x={x + 8 + c * 54}
                    y={346 + r * 62}
                    width="48"
                    height="54"
                    rx="2"
                    fill="#a67c52"
                    stroke="#5a3820"
                  />
                )),
              )}
              {[0, 1].map((r) => (
                <circle
                  key={r}
                  cx={side === "left" ? x + 110 : x + 12}
                  cy={380 + r * 62}
                  r="4"
                  fill="#d9a441"
                />
              ))}
            </g>
          ))}

          {/* beam, name board, roof */}
          <rect x="196" y="258" width="408" height="26" rx="3" fill="#5a3820" />
          <rect
            x="196"
            y="258"
            width="408"
            height="4"
            fill="#fff"
            opacity=".12"
          />
          <CurvedRoof cx={400} y={78} w={740} h={182} />
          <g>
            <rect
              x="308"
              y="288"
              width="184"
              height="42"
              rx="4"
              fill="#3a2212"
              stroke="#d9a441"
              strokeWidth="2.5"
            />
            <rect
              x="313"
              y="293"
              width="174"
              height="32"
              rx="2"
              fill="none"
              stroke="#d9a441"
              strokeOpacity=".5"
            />
            <text
              x="400"
              y="317"
              textAnchor="middle"
              fontSize="19"
              letterSpacing="4"
              fill="#e9bd5c"
              fontFamily="Georgia, serif"
            >
              BODHISARA
            </text>
          </g>
          <Lantern x={290} y={284} />
          <Lantern x={510} y={284} delay={1.4} />
        </svg>

        <TieuStage
          label={t.scene}
          className="absolute inset-x-0 bottom-0 h-[56%]"
          camera={{ y: 1.6, z: 7.5, look: 1.0 }}
          tieus={[
            { pose: "greet", x: -0.78, z: 0.4 },
            { pose: "greet", x: 0.78, z: 0.4 },
            { pose: "greet", x: 0, z: 1.3, you: true, name: you, scale: 1.1 },
          ]}
          bow={bows}
        />
        </div>
        <EntryPanel
          eyebrow={labels.practiceEyebrow}
          title={labels.practiceTitle}
          items={practices}
          variant="practice"
          className="lg:order-1"
        />
        <EntryPanel
          eyebrow={labels.spaceEyebrow}
          title={labels.spaceTitle}
          items={spaces}
          variant="spaces"
          className="lg:order-3"
        />
      </div>
      <p
        aria-hidden
        className="relative z-20 -mt-1 pb-4 text-center text-sm text-wood-dark/75"
      >
        {t.hint}
      </p>
    </section>
  );
}
