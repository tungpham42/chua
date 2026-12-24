"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "./Icon";
import { roomPath, rooms, type Room } from "@/lib/pages";

const roomIcons: Record<Room, IconName> = {
  cong: "home",
  san: "leaf",
  "chanh-dien": "temple",
  "tam-phat": "drop",
  "tam-bao": "jewels",
  "niem-phat": "beads",
  "kinh-duong": "scroll",
  "thien-duong": "sit",
  "cau-nguyen": "flame",
  "thinh-chuong": "bell",
  "thu-vien": "book",
  "luu-but": "lotus",
  "gioi-thieu": "people",
  "gia-dinh": "lotus",
};

// The family page is private, so it is reached by its address, not from the bar.
const navRooms = rooms.filter((room) => room !== "gia-dinh");

/** The cream bar from the foot of the gate, carried into every room. */
export default function TempleNav({
  lang,
  label,
  previous,
  next,
  share,
  names,
}: {
  lang: string;
  label: string;
  previous: string;
  next: string;
  share: string;
  names: Record<Room, string>;
}) {
  const path = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const map = useRef<HTMLDivElement>(null);
  // Which sides of the bar still have rooms out of view.
  const [more, setMore] = useState({ start: false, end: false });
  // Only browsers with the Web Share API get the button; decided after mount to match the server HTML.
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
  }, []);

  const onShare = async () => {
    try {
      await navigator.share({
        title: document.title,
        url: window.location.href,
      });
    } catch {
      // Dismissing the share sheet rejects with AbortError; nothing to do.
    }
  };

  // On a narrow screen the bar scrolls sideways: keep the current room in view.
  useEffect(() => {
    const el = list.current;
    const current = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && current)
      el.scrollLeft =
        current.offsetLeft - (el.clientWidth - current.clientWidth) / 2;
  }, [path]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft > 2;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setMore((old) =>
        old.start === start && old.end === end ? old : { start, end },
      );
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    // Rotation, window resizing, late fonts and longer names all change what fits.
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const item of Array.from(el.children)) observer.observe(item);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const scroll = (direction: -1 | 1) => {
    const el = list.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * el.clientWidth * 0.7,
      behavior: still ? "auto" : "smooth",
    });
  };

  const arrow = (side: "start" | "end") => (
    <button
      type="button"
      className={`temple-nav__arrow temple-nav__arrow--${side}`}
      aria-label={side === "start" ? previous : next}
      hidden={!more[side]}
      onClick={() => scroll(side === "start" ? -1 : 1)}
    >
      <span>
        <Icon name={side === "start" ? "left" : "right"} className="size-4" />
      </span>
    </button>
  );

  return (
    <nav aria-label={label} className="temple-nav">
      <div className="temple-nav__bar">
        {/* Small screens cannot show twelve rooms in a row, so all of them also open as one grid. */}
        <button
          type="button"
          popoverTarget="temple-map"
          aria-label={label}
          title={label}
          className="temple-nav__map"
        >
          <Icon name="grid" />
        </button>
        <div className="temple-nav__strip">
          {arrow("start")}
          <ul ref={list}>
            {navRooms.map((room) => (
              <li key={room}>
                <Link
                  href={roomPath(lang, room)}
                  aria-current={
                    path === roomPath(lang, room) ? "page" : undefined
                  }
                >
                  <Icon name={roomIcons[room]} />
                  <span>{names[room]}</span>
                </Link>
              </li>
            ))}
          </ul>
          {arrow("end")}
        </div>
        {canShare && (
          <button
            type="button"
            aria-label={share}
            title={share}
            className="temple-nav__share"
            onClick={onShare}
          >
            <Icon name="share" />
          </button>
        )}
      </div>
      <div
        ref={map}
        id="temple-map"
        popover="auto"
        aria-label={label}
        className="temple-map"
      >
        <ul>
          {navRooms.map((room) => (
            <li key={room}>
              <Link
                href={roomPath(lang, room)}
                aria-current={
                  path === roomPath(lang, room) ? "page" : undefined
                }
                onClick={() => map.current?.hidePopover()}
              >
                <Icon name={roomIcons[room]} />
                <span>{names[room]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
