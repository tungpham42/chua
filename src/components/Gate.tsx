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
import type { Deity } from "@/lib/deities";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Size of the painting, /public/cong-chua-tam-giac.webp. Positions are given in its pixels. */
const W = 1672;
const H = 941;
const PAINTING = "/cong-chua-tam-giac.webp";
type Box = [left: number, top: number, right: number, bottom: number];
const place = ([l, t, r, b]: Box) => ({
  left: `${(l / W) * 100}%`,
  top: `${(t / H) * 100}%`,
  width: `${((r - l) / W) * 100}%`,
  height: `${((b - t) / H) * 100}%`,
});

const COPIED: Record<string, string> = {
  vi: "Đã sao chép liên kết",
  en: "Link copied",
};

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers or non-secure pages: fall back to a temporary textarea.
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}

type Item = {
  label: string;
  icon: IconName;
  /** Path after the language, "" for the gate itself. Leave out for things not yet open. */
  to?: string;
  act?: () => void;
  /** A plain button that does something on the spot instead of leading anywhere. */
  press?: () => void;
};
/** Something in the painting that leads to a room, with a wooden name tag `tag` percent down its box. */
type Spot = Item & { to: string; box: Box; tag: number };

// The three figures painted inside the doors, each with a plaque of real text over the painted one.
const altars: { deity: Deity; box: Box }[] = [
  { deity: "a-di-da", box: [739, 354, 796, 449] },
  { deity: "thich-ca", box: [798, 328, 874, 449] },
  { deity: "quan-am", box: [876, 354, 933, 449] },
];

export default function Gate({
  lang,
  t,
  title,
  languageLabel,
  shareLabel,
}: {
  lang: Locale;
  t: Dictionary["pages"];
  title: string;
  languageLabel: string;
  shareLabel: string;
}) {
  const router = useRouter();
  const { setDeity, offerIncense, bow } = useTemple();
  const { status, enter } = useCourtyard();
  const [notice, setNotice] = useState("");
  // Links saved from the old single page (/vi#kinh-duong) lead to the room's own page.
  useEffect(() => {
    const room = window.location.hash.slice(1);
    if (room !== "cong" && (rooms as readonly string[]).includes(room))
      router.replace(`/${lang}/${room}`);
  }, [lang, router]);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(id);
  }, [notice]);

  // Uses the native share sheet where there is one; everywhere else (most desktop browsers) the link is copied.
  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
      } catch {
        // Dismissing the share sheet rejects with AbortError; nothing to do.
      }
      return;
    }
    if (await copyText(url)) setNotice(COPIED[lang] ?? COPIED.en);
  }

  function ring() {
    ringBell(150);
    bow();
  }
  // Stepping inside gives the visitor an anonymous name and a place in the courtyard. A first-time visitor
  // is asked their gender there first.
  function join() {
    if (status !== "joined") enter();
  }

  const n = t.names;
  // The six hanging banners, nearest first on each side, and the carved stone.
  const banners: Spot[] = [
    {
      label: n.san,
      icon: "leaf",
      to: "san",
      act: join,
      box: [1132, 372, 1169, 485],
      tag: 35,
    },
    {
      label: n["kinh-duong"],
      icon: "scroll",
      to: "kinh-duong",
      box: [210, 262, 290, 500],
      tag: 34,
    },
    {
      label: n["thinh-chuong"],
      icon: "bell",
      to: "thinh-chuong",
      box: [400, 334, 450, 490],
      tag: 32,
    },
    {
      label: n["thu-vien"],
      icon: "book",
      to: "thu-vien",
      box: [505, 372, 542, 485],
      tag: 35,
    },
    {
      label: n["cau-nguyen"],
      icon: "flame",
      to: "cau-nguyen",
      box: [1224, 334, 1274, 490],
      tag: 32,
    },
    {
      label: n["thien-duong"],
      icon: "sit",
      to: "thien-duong",
      box: [1395, 262, 1477, 500],
      tag: 34,
    },
    {
      label: n["luu-but"],
      icon: "leaf",
      to: "luu-but",
      box: [22, 328, 198, 500],
      tag: 82,
    },
  ];
  const hall: Spot = {
    label: n["chanh-dien"],
    icon: "temple",
    to: "chanh-dien",
    box: [690, 305, 982, 540],
    tag: 90,
  };
  const practices: Item[] = [
    { label: t.incense, icon: "flame", to: "cau-nguyen", act: offerIncense },
    { label: t.recite, icon: "beads", to: "niem-phat" },
    { label: t.prayer, icon: "lotus", to: "cau-nguyen#loi-nguyen" },
    { label: t.bell, icon: "bell", to: "thinh-chuong", act: ring },
    { label: t.bathe, icon: "drop", to: "tam-phat", act: bow },
    { label: t.meditate, icon: "sit", to: "thien-duong" },
  ];
  const shareItem: Item = { label: shareLabel, icon: "share", press: share };
  const bar: Item[] = [
    { label: t.home, icon: "home", to: "" },
    { label: t.about, icon: "lotus", to: "gioi-thieu" },
    { label: t.study, icon: "jewels", to: "tam-bao" },
    { label: t.wish, icon: "heart", to: "cau-nguyen#loi-nguyen" },
    shareItem,
  ];
  // Phones and tablets list every room here, once each, where the painted places are too small to tap.
  // A room that is also a practice does that practice on the way in.
  const roomActions: Partial<Record<string, () => void>> = {
    "cau-nguyen": offerIncense,
    "thinh-chuong": ring,
    "tam-phat": bow,
  };
  const sanctuary: Item[] = [
    { label: n["gioi-thieu"], icon: "lotus" as const, to: "gioi-thieu" },
    banners[0], // Sân chùa, to the left of Chánh điện
    hall,
    ...banners.slice(1),
    { label: n["niem-phat"], icon: "beads" as const, to: "niem-phat" },
    { label: n["tam-bao"], icon: "jewels" as const, to: "tam-bao" },
    { label: n["tam-phat"], icon: "drop" as const, to: "tam-phat" },
  ].map((i) => ({
    ...i,
    act: roomActions[i.to] ?? ("act" in i ? i.act : undefined),
  }));

  const href = (to: string) => (to ? `/${lang}/${to}` : `/${lang}`);

  /** A link, or a "coming soon" button for things not yet open. */
  function item(i: Item, className: string, iconOnly = false) {
    const inner = (
      <>
        <Icon name={i.icon} />
        {!iconOnly && <span>{i.label}</span>}
      </>
    );
    const name = iconOnly ? { "aria-label": i.label, title: i.label } : {};
    if (i.press)
      return (
        <button type="button" className={className} {...name} onClick={i.press}>
          {inner}
        </button>
      );
    return i.to === undefined ? (
      <button
        type="button"
        className={className}
        {...name}
        onClick={() => setNotice(t.soon.replace("{name}", i.label))}
      >
        {inner}
      </button>
    ) : (
      <Link
        href={href(i.to)}
        className={className}
        {...name}
        onClick={i.act}
        aria-current={i.to === "" ? "page" : undefined}
      >
        {inner}
      </Link>
    );
  }

  function spot(s: Spot, className = "") {
    return (
      <Link
        key={s.to}
        href={href(s.to)}
        className={`hotspot ${className}`}
        style={place(s.box)}
        onClick={s.act}
      >
        <span className="gate__tag" style={{ top: `${s.tag}%` }}>
          {s.label}
        </span>
      </Link>
    );
  }

  function board(heading: string, items: Item[]) {
    return (
      <nav aria-label={heading} className="board">
        <Icon name="lotus" className="mx-auto size-8 text-gold-light" />
        <h2 className="font-display mb-2 border-b border-gold/40 pb-2 text-center text-base leading-snug text-balance">
          {heading}
        </h2>
        <ul className="board__list">
          {items.map((i) => (
            <li key={i.to}>{item(i, "board-item")}</li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <main className="gate">
      <h1 className="sr-only">{title}</h1>
      <div
        aria-hidden
        className="gate__backdrop"
        style={{ backgroundImage: `url(${PAINTING})` }}
      />
      {/* Small screens crop the painting towards the temple, so it is drawn larger (see rooms.css). */}
      <div className="gate__view">
        <div className="gate__frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PAINTING}
            alt={t.art}
            width={W}
            height={H}
            fetchPriority="high"
            className="block h-auto w-full"
          />
          {/* <p className="gate__tagline">{t.tagline}</p> */}

          <nav aria-label={t.spaces} className="gate__places">
            {spot(hall, "hotspot--hall")}
            {banners.map((s) => spot(s, "gate__wide"))}
            {altars.map((a) => (
              <Link
                key={a.deity}
                href={href("chanh-dien")}
                className="hotspot hotspot--altar gate__wide"
                style={place(a.box)}
                onClick={() => {
                  setDeity(a.deity);
                  bow();
                }}
              >
                <span className="gate__plaque">{t.altar[a.deity]}</span>
              </Link>
            ))}
          </nav>

          <div className="gate__tools gate__wide">
            <LanguageSwitcher current={lang} label={languageLabel} />
          </div>

          <div className="gate__dock gate__wide">
            <nav aria-label={t.practices} className="gate__practices">
              <ul>
                {practices.map((i) => (
                  <li key={i.label}>{item(i, "gate__practice")}</li>
                ))}
              </ul>
            </nav>
            <nav aria-label={title} className="gate__bar">
              <ul>
                {bar.map((i) => (
                  <li key={i.label}>{item(i, "gate__bar-item")}</li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>

      <div className="gate__menu">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <LanguageSwitcher current={lang} label={languageLabel} />
          {item(
            shareItem,
            "inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold-light",
          )}
        </div>
        <div className="gate__boards">{board(t.sanctuary, sanctuary)}</div>
      </div>

      <p role="status" className={`gate__notice ${notice ? "" : "sr-only"}`}>
        {notice}
      </p>
    </main>
  );
}
