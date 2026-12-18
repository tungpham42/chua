import type { BookGroup } from "@/lib/books";
import s from "./Library.module.css";

export type GlyphKind = "verse" | "name" | "jewel" | BookGroup;

/** A small line icon for each shelf. */
export function Glyph({ kind, className }: { kind: GlyphKind; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {kind === "verse" && (
        <>
          <path d="M12 8h24a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H12" />
          <path d="M12 8a4 4 0 0 0-4 4v26a4 4 0 0 0 4 4h22" />
          <path d="M16 17h17M16 23h17M16 29h10" />
        </>
      )}
      {kind === "name" && (
        <>
          <path d="M24 9c5 4 6 10 0 15-6-5-5-11 0-15Z" />
          <path d="M10 19c6-1 10 2 14 7-7 2-12-1-14-7ZM38 19c-6-1-10 2-14 7 7 2 12-1 14-7Z" />
          <path d="M13 34h22M18 39h12" />
        </>
      )}
      {kind === "jewel" && (
        <>
          <path d="M24 6l7 8-7 10-7-10 7-8Z" />
          <path d="M11 26l6 7-6 8-6-8 6-7ZM37 26l6 7-6 8-6-8 6-7Z" />
        </>
      )}
      {kind === "sutra" && (
        <>
          <rect x="8" y="7" width="32" height="7" rx="3.5" />
          <rect x="8" y="34" width="32" height="7" rx="3.5" />
          <path d="M13 14v20M35 14v20M19 21h10M19 27h10" />
        </>
      )}
      {kind === "intro" && (
        <>
          <path d="M24 5c4 4 5 8 0 13-5-5-4-9 0-13Z" />
          <path d="M9 26h30l-4 14H13L9 26Z" />
          <path d="M16 31h16" />
        </>
      )}
      {kind === "practice" && (
        <>
          <path d="M31 9A16 16 0 1 0 39 22" />
          <path d="M18 26c3 4 9 4 12 0" />
          <circle cx="19" cy="20" r="1" fill="currentColor" />
          <circle cx="29" cy="20" r="1" fill="currentColor" />
        </>
      )}
      {kind === "world" && (
        <>
          <circle cx="24" cy="24" r="16" />
          <ellipse cx="24" cy="24" rx="7" ry="16" />
          <path d="M8 24h32M11 14h26M11 34h26" />
        </>
      )}
    </svg>
  );
}

/** Little still-life pieces that stand at the end of each shelf. */
export function Ornament({ kind }: { kind: GlyphKind }) {
  const candle = kind === "verse" || kind === "sutra";
  const flower = kind === "name" || kind === "intro";
  const bowl = kind === "jewel" || kind === "practice";
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" className={s.ornament}>
      {candle && (
        <g>
          <ellipse cx="32" cy="64" rx="18" ry="5" fill="#2a170b" opacity=".5" />
          <path d="M18 62c0-9 5-14 14-14s14 5 14 14Z" fill="#b9791f" stroke="#ffd66a" strokeWidth="1.5" />
          <path d="M32 48V36" stroke="#ffd66a" strokeWidth="2" />
          <path className={s.flame} d="M32 10c6 8 7 13 0 22-7-9-6-14 0-22Z" fill="#ffb347" />
          <path className={s.flame} d="M32 20c3 4 3 7 0 11-3-4-3-7 0-11Z" fill="#fff1b0" />
        </g>
      )}
      {flower && (
        <g>
          <ellipse cx="32" cy="66" rx="16" ry="4" fill="#2a170b" opacity=".5" />
          <path d="M22 66c-6-14-4-26 4-30h12c8 4 10 16 4 30Z" fill="#1f4e5f" stroke="#ffd66a" strokeWidth="1.5" />
          <path d="M32 36C30 26 24 18 14 16M32 36c0-12 2-22 10-28M32 36c4-8 12-12 20-10" stroke="#5d8d54" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g transform="translate(14 14)" fill="#f2a0bd" stroke="#d2698c" strokeWidth=".8">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cy="-5" rx="3.5" ry="5.5" transform={`rotate(${a})`} />
            ))}
          </g>
          <circle cx="14" cy="14" r="2.4" fill="#ffe08a" />
        </g>
      )}
      {bowl && (
        <g>
          <ellipse cx="32" cy="64" rx="22" ry="5" fill="#2a170b" opacity=".5" />
          <path d="M10 40c0 14 10 22 22 22s22-8 22-22Z" fill="#9a6a12" stroke="#ffd66a" strokeWidth="1.5" />
          <ellipse cx="32" cy="40" rx="22" ry="5" fill="#c58a1c" stroke="#ffd66a" strokeWidth="1.5" />
          <path d="M18 51c8 4 20 4 28 0" stroke="#ffd66a" strokeWidth="1.5" fill="none" />
          <path d="M44 24l10-12" stroke="#ffd66a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="55" cy="11" r="3.5" fill="#ffd66a" />
        </g>
      )}
      {kind === "world" && (
        <g>
          <ellipse cx="32" cy="64" rx="18" ry="5" fill="#2a170b" opacity=".5" />
          <circle cx="32" cy="38" r="20" fill="#1f4e5f" stroke="#ffd66a" strokeWidth="1.5" />
          <path d="M18 30c6-4 10 0 12 6s8 2 12 8M24 52c2-6 8-8 12-6" fill="none" stroke="#8fb878" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 58v6M22 64h20" stroke="#ffd66a" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/** A steaming cup of tea: the cozy centrepiece of the book of the day. */
export function Teacup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={className}>
      <g fill="none" stroke="#ffe9b0" strokeWidth="3" strokeLinecap="round" opacity=".8">
        <path className={s.steam} style={{ animationDelay: "0s" }} d="M34 34c-6-6 6-10 0-18" />
        <path className={s.steam} style={{ animationDelay: "-1.1s" }} d="M48 34c-6-6 6-10 0-18" />
        <path className={s.steam} style={{ animationDelay: "-2.2s" }} d="M62 34c-6-6 6-10 0-18" />
      </g>
      <ellipse cx="48" cy="84" rx="34" ry="6" fill="#2a170b" opacity=".45" />
      <path d="M18 42h60c0 20-8 36-30 36S18 62 18 42Z" fill="#b9791f" stroke="#ffd66a" strokeWidth="2" />
      <path d="M78 48c12-2 12 16-2 16" fill="none" stroke="#ffd66a" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="48" cy="42" rx="30" ry="6" fill="#8a4a14" stroke="#ffd66a" strokeWidth="2" />
      <path d="M26 56c6 8 38 8 44 0" fill="none" stroke="#ffd66a" strokeWidth="2" opacity=".7" />
    </svg>
  );
}
