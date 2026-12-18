"use client";

import { useViewCount } from "../lib/view-count";

type Props = {
  lang?: "vi" | "en";
  className?: string;
};

export default function ViewCounter({ lang = "vi", className = "" }: Props) {
  const views = useViewCount();

  // Hide quietly until the first count arrives, or if the counter is unavailable.
  if (views === null) return null;

  const formatted = new Intl.NumberFormat(
    lang === "vi" ? "vi-VN" : "en-US",
  ).format(views);
  const label =
    lang === "vi"
      ? `${formatted} lượt xem`
      : `${formatted} ${views === 1 ? "view" : "views"}`;

  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2 rounded-full border border-wood/30 bg-ivory/70 px-3 py-1.5 text-xs font-semibold text-wood backdrop-blur ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      <span className="tabular-nums">{label}</span>
    </div>
  );
}
