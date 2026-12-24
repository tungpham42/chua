"use client";
import { useSelectedLayoutSegment } from "next/navigation";

/** The farewell footer, shown only in the guestbook (Lưu bút). */
export default function RoomFooter({ farewell }: { farewell: string }) {
  // Every other room only keeps its last lines clear of the fixed TempleNav.
  if (useSelectedLayoutSegment() !== "luu-but")
    return <div aria-hidden className="h-24 bg-cream-deep" />;

  return (
    <footer className="bg-wood-dark px-6 pb-28 pt-6 text-center text-sm text-cream">
      <p className="font-display text-lg">{farewell}</p>
      <p className="mt-2 opacity-70">
        © {new Date().getFullYear()} BODHISARA · bodhisara.com
      </p>
    </footer>
  );
}
