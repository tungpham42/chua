"use client";

import { useOnlineCount } from "../lib/online-count";

type Props = {
  lang?: "vi" | "en";
  className?: string;
};

export default function OnlineCounter({ lang = "vi", className = "" }: Props) {
  const { count, status } = useOnlineCount();

  // Hide quietly if Pusher keys are missing or the connection is down.
  if (status === "unavailable") return null;

  const ready = status === "online" && count !== null;
  const n = count ?? 0;
  const formatted = new Intl.NumberFormat(
    lang === "vi" ? "vi-VN" : "en-US",
  ).format(n);

  const label = !ready
    ? lang === "vi"
      ? "Đang kết nối…"
      : "Connecting…"
    : lang === "vi"
      ? `${formatted} người đang ghé thăm`
      : `${formatted} ${n === 1 ? "visitor" : "visitors"} online`;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 rounded-full border border-wood/30 bg-ivory/70 px-3 py-1.5 text-xs font-semibold text-wood backdrop-blur ${className}`}
    >
      <span className="relative flex h-2.5 w-2.5">
        {ready && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
        )}
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
            ready ? "bg-emerald-600" : "bg-stone-400"
          }`}
        />
      </span>
      <span className="tabular-nums">{label}</span>
    </div>
  );
}
