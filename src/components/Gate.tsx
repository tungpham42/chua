"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon, { type IconName } from "./Icon";
import LanguageSwitcher from "./LanguageSwitcher";
import { useCourtyard } from "./CourtyardProvider";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import { rooms } from "@/lib/pages";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Size of both paintings, /public/cong.webp and cong-en.webp. Hotspots are given in their pixels. */
const W = 1672;
const H = 941;
type Box = [left: number, top: number, right: number, bottom: number];
const place = ([l, t, r, b]: Box) => ({
  left: `${(l / W) * 100}%`,
  top: `${(t / H) * 100}%`,
  width: `${((r - l) / W) * 100}%`,
  height: `${((b - t) / H) * 100}%`,
});

type Spot = {
  label: string;
  box: Box;
  /** Path after the language, "" for the gate itself. Leave out for things not yet open. */
  to?: string;
  act?: () => void;
};

export default function Gate({
  lang,
  t,
  title,
  languageLabel,
}: {
  lang: Locale;
  t: Dictionary["pages"];
  title: string;
  languageLabel: string;
}) {
  const router = useRouter();
  const { offerIncense, bow } = useTemple();
  const { status, enter } = useCourtyard();
  const [notice, setNotice] = useState("");
  const other: Locale = lang === "vi" ? "en" : "vi";

  // Links saved from the old single page (/vi#kinh-duong) lead to the room's own page.
  useEffect(() => {
    const room = window.location.hash.slice(1);
    if (room !== "cong" && (rooms as readonly string[]).includes(room)) router.replace(`/${lang}/${room}`);
  }, [lang, router]);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(id);
  }, [notice]);

  function ring() {
    ringBell(150);
    bow();
  }
  // Stepping inside gives the visitor an anonymous name and a place in the courtyard.
  function join() {
    if (status !== "joined") enter();
  }

  const painting = lang === "vi" ? "/cong.webp" : "/cong-en.webp";
  const n = t.names;
  const places: Spot[] = [
    { label: n["chanh-dien"], to: "chanh-dien", box: [600, 178, 1070, 455] },
    { label: n["kinh-duong"], to: "kinh-duong", box: [345, 218, 585, 385] },
    { label: n["thien-duong"], to: "thien-duong", box: [1140, 235, 1355, 385] },
    { label: n["thinh-chuong"], to: "thinh-chuong", box: [250, 352, 475, 505] },
    { label: n["tuong-niem"], to: "tuong-niem", box: [1140, 432, 1385, 525] },
    { label: n["thu-vien"], to: "thu-vien", box: [255, 510, 580, 690] },
    { label: t.activity, to: "san", act: join, box: [1090, 530, 1440, 685] },
    { label: n["tam-bao"], to: "tam-bao", box: [755, 628, 935, 722] },
  ];
  const row = (x1: number, x2: number, y: number): Box => [x1, y - 24, x2, y + 24];
  const practices: (Spot & { icon: IconName })[] = [
    { label: t.incense, icon: "flame", to: "tuong-niem", act: offerIncense, box: row(22, 220, 351) },
    { label: t.recite, icon: "beads", to: "niem-phat", box: row(22, 220, 404) },
    { label: t.prayer, icon: "lotus", to: "tuong-niem#loi-nguyen", box: row(22, 220, 457) },
    { label: t.bell, icon: "bell", to: "thinh-chuong", act: ring, box: row(22, 220, 511) },
    { label: t.meditate, icon: "sit", to: "thien-duong", box: row(22, 220, 565) },
  ];
  const spaces: (Spot & { icon: IconName })[] = [
    { label: n["chanh-dien"], icon: "temple", to: "chanh-dien", box: row(1462, 1660, 350) },
    { label: n["kinh-duong"], icon: "scroll", to: "kinh-duong", box: row(1462, 1660, 398) },
    { label: n["thien-duong"], icon: "sit", to: "thien-duong", box: row(1462, 1660, 445) },
    { label: n["tuong-niem"], icon: "flame", to: "tuong-niem", box: row(1462, 1660, 492) },
    { label: n["thu-vien"], icon: "book", to: "thu-vien", box: row(1462, 1660, 539) },
    { label: t.activity, icon: "people", to: "san", act: join, box: row(1462, 1660, 586) },
  ];
  const bar: (Spot & { icon: IconName })[] = [
    { label: t.home, icon: "home", to: "", box: [335, 848, 490, 925] },
    { label: t.about, icon: "lotus", to: "gioi-thieu", box: [500, 848, 635, 925] },
    { label: t.study, icon: "leaf", to: "tam-bao", box: [690, 848, 815, 925] },
    { label: t.qa, icon: "jewels", box: [890, 848, 990, 925] },
    { label: t.wish, icon: "lotus", to: "tuong-niem#loi-nguyen", box: [1052, 848, 1205, 925] },
    { label: t.contact, icon: "people", box: [1268, 848, 1372, 925] },
  ];
  const tools: Spot[] = [
    { label: t.search, box: [1390, 22, 1434, 66] },
    { label: t.notices, box: [1446, 22, 1490, 66] },
    { label: t.account, to: "san", act: join, box: [1505, 22, 1549, 66] },
  ];

  const href = (to: string) => (to ? `/${lang}/${to}` : `/${lang}`);
  const soon = (label: string) => setNotice(t.soon.replace("{name}", label));

  function hotspot(s: Spot, kind: string) {
    const props = { className: `hotspot hotspot--${kind}`, style: place(s.box), "aria-label": s.label };
    const tip = <span className="hotspot__tip" aria-hidden>{s.label}</span>;
    return s.to === undefined ? (
      <button key={`${kind}${s.label}`} type="button" {...props} onClick={() => soon(s.label)}>{tip}</button>
    ) : (
      <Link key={`${kind}${s.label}`} href={href(s.to)} {...props} onClick={s.act}>{tip}</Link>
    );
  }

  /** The signboards again as real text: for phones and tablets, where the painted ones are too small. */
  function board(heading: string, items: (Spot & { icon: IconName })[]) {
    return (
      <nav aria-label={heading} className="board">
        <Icon name="lotus" className="mx-auto size-8 text-gold-light" />
        <h2 className="font-display mb-2 border-b border-gold/40 pb-2 text-center text-base leading-snug text-balance">{heading}</h2>
        <ul className="board__list">
          {items.map((i) => (
            <li key={i.label}>
              <Link href={href(i.to!)} onClick={i.act} className="board-item">
                <Icon name={i.icon} />
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <main className="gate">
      <h1 className="sr-only">{title}</h1>
      <div aria-hidden className="gate__backdrop" style={{ backgroundImage: `url(${painting})` }} />
      {/* Small screens crop the painting to its buildings, so they are drawn larger (see rooms.css). */}
      <div className="gate__view" style={{ "--painting": `url(${painting})` } as React.CSSProperties}>
        <div className="gate__frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={painting} alt={t.art} width={W} height={H} fetchPriority="high" className="block h-auto w-full" />
          {places.map((s) => hotspot(s, "place"))}
          <div className="gate__painted-ui">
            {practices.map((s) => hotspot(s, "row"))}
            {spaces.map((s) => hotspot(s, "row"))}
            {bar.map((s) => hotspot(s, "bar"))}
            {tools.map((s) => hotspot(s, "tool"))}
            <Link
              href={`/${other}`}
              hrefLang={other}
              lang={other}
              aria-label={languageLabel}
              className="hotspot hotspot--tool"
              style={place([1565, 22, 1632, 66])}
              onClick={() => (document.cookie = `NEXT_LOCALE=${other}; path=/; max-age=31536000; samesite=lax`)}
            />
          </div>
        </div>
      </div>

      <div className="gate__menu">
        <div className="flex justify-center">
          <LanguageSwitcher current={lang} label={languageLabel} />
        </div>
        <div className="gate__boards">
          {board(t.practices, practices)}
          {board(t.spaces, [
            ...spaces,
            { label: n["tam-bao"], icon: "jewels", to: "tam-bao", box: [0, 0, 0, 0] },
            { label: n["thinh-chuong"], icon: "bell", to: "thinh-chuong", box: [0, 0, 0, 0] },
            { label: n["luu-but"], icon: "leaf", to: "luu-but", box: [0, 0, 0, 0] },
            { label: n["gioi-thieu"], icon: "lotus", to: "gioi-thieu", box: [0, 0, 0, 0] },
          ])}
        </div>
      </div>

      <p role="status" className={`gate__notice ${notice ? "" : "sr-only"}`}>{notice}</p>
    </main>
  );
}
