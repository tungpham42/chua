"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Icon, { type IconName } from "./Icon";
import { roomPath, rooms, type Room } from "@/lib/pages";

const roomIcons: Record<Room, IconName> = {
  cong: "home",
  san: "leaf",
  "chanh-dien": "temple",
  "tam-bao": "jewels",
  "niem-phat": "beads",
  "kinh-duong": "scroll",
  "thien-duong": "sit",
  "tuong-niem": "flame",
  "thinh-chuong": "bell",
  "thu-vien": "book",
  "luu-but": "lotus",
  "gioi-thieu": "people",
};

/** The cream bar from the foot of the gate, carried into every room. */
export default function TempleNav({ lang, label, names }: { lang: string; label: string; names: Record<Room, string> }) {
  const path = usePathname();
  const list = useRef<HTMLUListElement>(null);

  // On a narrow screen the bar scrolls sideways: keep the current room in view.
  useEffect(() => {
    const el = list.current;
    const current = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && current) el.scrollLeft = current.offsetLeft - (el.clientWidth - current.clientWidth) / 2;
  }, [path]);

  return (
    <nav aria-label={label} className="temple-nav">
      <ul ref={list}>
        {rooms.map((room) => (
          <li key={room}>
            <Link href={roomPath(lang, room)} aria-current={path === roomPath(lang, room) ? "page" : undefined}>
              <Icon name={roomIcons[room]} />
              <span>{names[room]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
