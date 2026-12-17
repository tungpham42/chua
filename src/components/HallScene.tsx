"use client";
import LanguageSwitcher from "./LanguageSwitcher";
import { useCourtyard } from "./CourtyardProvider";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import type { Locale } from "@/i18n/config";

const copy = {
  vi: {
    hall: "Chánh Điện",
    practices: "Thực Hành Phật Pháp",
    spaces: "Các Không Gian Trong Chùa",
    soon: "Sắp mở",
    join: "Vào chùa",
    art: "Chánh điện với tượng Phật vàng, bàn thờ đầy hoa sen và một chú tiểu chắp tay bên chú mèo ngủ",
    incense: "Thắp Hương",
    recite: "Niệm Phật",
    bell: "Thỉnh Chuông",
    sutra: "Kinh Đường",
    zenHall: "Thiền Đường",
    memorial: "Góc Tưởng Niệm",
    yard: "Khu Sinh Hoạt",
  },
  en: {
    hall: "Main Hall",
    practices: "Dharma Practice",
    spaces: "Around the Temple",
    soon: "Coming soon",
    join: "Enter the temple",
    art: "The main hall with a golden Buddha, an altar of lotuses and a little novice praying beside a sleeping cat",
    incense: "Offer incense",
    recite: "Recite the name",
    bell: "Ring the bell",
    sutra: "Sutra Hall",
    zenHall: "Meditation Hall",
    memorial: "Memorial Corner",
    yard: "Courtyard",
  },
} as const;

const icons = {
  lotus:
    "M12 5c3 3 3 8 0 11-3-3-3-8 0-11ZM3 10c5 0 8 2 9 6-5 1-8-1-9-6Zm18 0c-5 0-8 2-9 6 5 1 8-1 9-6ZM6 20h12",
  flame: "M12 3c3 4 4 6 2 8s-5 0-4-3l2-5ZM5 15h14c-1 4-4 6-7 6s-6-2-7-6Z",
  beads: "M12 3a9 9 0 1 0 .1 0ZM12 8a4 4 0 1 0 .1 0Z",
  bell: "M6 17c1-2 1-4 1-7a5 5 0 0 1 10 0c0 3 0 5 1 7H6Zm4 3h4M12 3v2",
  sit: "M12 4a2.5 2.5 0 1 0 .1 0ZM8 17c0-5 1-7 4-7s4 2 4 7M4 20c3-4 13-4 16 0H4Z",
  book: "M3 5c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2V5Zm9 2v13",
  people:
    "M12 4a3 3 0 1 0 .1 0ZM6 9a2 2 0 1 0 .1 0Zm12 0a2 2 0 1 0 .1 0ZM7 20c0-9 10-9 10 0H7Zm-4-2c0-3 2-5 4-4m14 4c0-3-2-5-4-4",
};

function Icon({
  name,
  className = "size-5",
}: {
  name: keyof typeof icons;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={`${className} shrink-0 fill-none stroke-current`}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

type Item = {
  label: string;
  icon: keyof typeof icons;
  href?: string;
  onClick?: () => void;
  current?: boolean;
};

function Board({
  title,
  items,
  soon,
  className,
}: {
  title: string;
  items: Item[];
  soon: string;
  className: string;
}) {
  return (
    <nav aria-label={title} className={`board ${className}`}>
      <Icon name="lotus" className="mx-auto size-9 text-gold-light" />
      <h2 className="font-display mb-2 border-b border-gold/40 pb-2 text-center text-base leading-snug text-balance xl:text-xl">
        {title}
      </h2>
      <ul className="space-y-1">
        {items.map((i) => (
          <li key={i.label}>
            {i.href ? (
              <a
                href={i.href}
                aria-current={i.current ? "location" : undefined}
                className="board-item"
              >
                <Icon name={i.icon} />
                {i.label}
              </a>
            ) : i.onClick ? (
              <button type="button" onClick={i.onClick} className="board-item">
                <Icon name={i.icon} />
                {i.label}
              </button>
            ) : (
              <span
                className="board-item cursor-default! opacity-55"
                title={soon}
              >
                <Icon name={i.icon} />
                {i.label}
                <span className="sr-only">({soon})</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The first screen: the main hall itself, with a wooden signboard on either side. */
export default function HallScene({ lang }: { lang: Locale }) {
  const t = copy[lang];
  const { offerIncense, bow } = useTemple();
  const { status, enter } = useCourtyard();

  function goTo(id: string) {
    document.getElementById(id)?.scrollIntoView();
  }

  function join() {
    if (status !== "joined") enter();
    goTo("san");
  }

  // Practices are things you do here; the rooms themselves are linked once, on the other board.
  const practices: Item[] = [
    {
      label: t.incense,
      icon: "flame",
      onClick: () => {
        offerIncense();
        goTo("tuong-niem"); // the lit incense is on the memorial altar
      },
    },
    { label: t.recite, icon: "beads", href: "#niem-phat" },
    {
      label: t.bell,
      icon: "bell",
      onClick: () => {
        ringBell(150);
        bow();
      },
    },
  ];
  const spaces: Item[] = [
    { label: t.hall, icon: "sit", href: "#chanh-dien", current: true },
    { label: t.sutra, icon: "lotus", href: "#kinh-duong" },
    { label: t.zenHall, icon: "sit", href: "#thien-duong" },
    { label: t.memorial, icon: "people", href: "#tuong-niem" },
    { label: t.yard, icon: "people", href: "#san" },
  ];

  return (
    <section
      id="cong"
      className="relative isolate z-50 flex min-h-svh flex-col justify-center overflow-hidden bg-wood-dark px-3 py-4 lg:px-5"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 scale-110 bg-[url(/chanh-dien.webp)] bg-cover bg-center opacity-60 blur-xl"
      />

      <div className="mb-3 flex items-center justify-end gap-2 lg:absolute lg:top-4 lg:right-5 lg:z-20">
        <button
          type="button"
          onClick={join}
          aria-label={t.join}
          title={t.join}
          className="cursor-pointer rounded-full bg-wood p-2 text-ivory ring-2 ring-ivory"
        >
          <Icon name="people" />
        </button>
        <LanguageSwitcher
          current={lang}
          label={lang === "vi" ? "Ngôn ngữ" : "Language"}
        />
      </div>

      <h1 className="sign relative z-10 mx-auto -mb-3 px-10 py-2 text-center">
        <Icon name="lotus" className="mx-auto size-10 text-gold-light" />
        <span className="font-display block text-3xl font-semibold tracking-wider text-gold-light md:text-4xl">
          BODHISARA
        </span>
        <span className="block text-lg text-ivory">{t.hall}</span>
      </h1>

      <div className="mx-auto grid w-full max-w-[110rem] grid-cols-2 items-center gap-3 lg:grid-cols-[minmax(13rem,1fr)_minmax(0,3.6fr)_minmax(13rem,1fr)]">
        <div className="relative col-span-2 mx-auto w-full overflow-hidden rounded-2xl border-2 border-gold/70 shadow-2xl lg:order-2 lg:col-span-1 lg:max-w-[calc((100svh-9rem)*1.464)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/chanh-dien.webp"
            alt={t.art}
            width={1102}
            height={753}
            fetchPriority="high"
            className="block h-auto w-full"
          />
        </div>
        <Board
          title={t.practices}
          items={practices}
          soon={t.soon}
          className="self-stretch lg:order-1 lg:self-center"
        />
        <Board
          title={t.spaces}
          items={spaces}
          soon={t.soon}
          className="self-stretch lg:order-3 lg:self-center"
        />
      </div>
    </section>
  );
}
