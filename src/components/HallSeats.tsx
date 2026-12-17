"use client";
import { useCourtyard } from "./CourtyardProvider";
import GenderChoice from "./GenderChoice";
import { hashUid } from "@/lib/courtyard";
import { seatVisitors } from "@/lib/seats";
import type { Dictionary } from "@/i18n/dictionaries";

// The sitting places of the main hall: cushions of brown cloth laid in rows on a reed mat, with an aisle
// down the middle. The anonymous visitors who are in the temple now each sit on one.

const ROBES = ["#c9bec2", "#c2bdca", "#cdc1ba"];

/** A brown cloth cushion (bồ đoàn), with a novice on it when the seat is taken. */
function Seat({ uid, own }: { uid: string | null; own: boolean }) {
  const h = uid ? hashUid(uid) : 0;
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="w-16 md:w-24">
      {own && <ellipse cx="50" cy="80" rx="48" ry="19" fill="none" stroke="#d9a441" strokeWidth="3" />}
      <ellipse cx="50" cy="86" rx="43" ry="12" fill="#44291a" opacity=".2" />
      {/* the cushion: its side, its woven top and a row of stitches */}
      <path d="M8 74 V80 C8 97 92 97 92 80 V74Z" fill="#5c3a21" stroke="#3a2212" strokeWidth="1.5" />
      <ellipse cx="50" cy="74" rx="42" ry="14" fill="#8a5a34" stroke="#3a2212" strokeWidth="1.5" />
      <ellipse cx="50" cy="74" rx="42" ry="14" fill="url(#seat-cloth)" />
      <ellipse cx="50" cy="74" rx="34" ry="10" fill="none" stroke="#e6cf8f" strokeOpacity=".7" strokeDasharray="3 3" />
      {uid && (
        <g stroke="#8d6a58" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
          {/* crossed legs, robe and wide sleeves */}
          <path d="M20 76 C20 67 32 65 36 58 C39 47 61 47 64 58 C68 65 80 67 80 76 C70 84 30 84 20 76Z" fill={ROBES[h % ROBES.length]} />
          <path d="M39 53 C31 58 30 68 37 71 L49 65 M61 53 C69 58 70 68 63 71 L51 65" fill="none" />
          <path d="M41 49 L53 63 M59 49 L47 63" fill="none" stroke="#80573a" strokeWidth="3.5" />
          {/* big shaven head, ears, a laughing face */}
          <circle cx="30.5" cy="33" r="4.5" fill="#ffdcc6" />
          <circle cx="69.5" cy="33" r="4.5" fill="#ffdcc6" />
          <ellipse cx="50" cy="29" rx="20" ry="19" fill="#ffe0cb" />
          <g stroke="none" fill="#ff9d8f" opacity=".55">
            <circle cx="37.5" cy="35" r="3.6" />
            <circle cx="62.5" cy="35" r="3.6" />
          </g>
          <path d="M38.5 30 q3.5 -4.5 7 0 M54.5 30 q3.5 -4.5 7 0" fill="none" stroke="#3a2212" strokeWidth="1.8" />
          <path d="M45 37 H55 C54.5 45 45.5 45 45 37Z" fill="#8a2f2b" stroke="none" />
          <ellipse cx="50" cy="41.6" rx="2.8" ry="1.3" fill="#ee8279" stroke="none" />
          {/* joined palms and a loop of wooden beads */}
          <path d="M50 49 C47 53 45.5 58 46.5 63 H53.5 C54.5 58 53 53 50 49Z M50 51 V62" fill="#ffe0cb" />
          <path d="M43.5 61 C42 75 58 75 56.5 61" fill="none" stroke="#b06f2e" strokeWidth="3.4" strokeDasharray="0.1 3.8" />
        </g>
      )}
    </svg>
  );
}

export default function HallSeats({ t, courtyard }: { t: Dictionary["hall"]; courtyard: Dictionary["courtyard"] }) {
  const { status, me, members, needsGender, enter, poses, poseVersion } = useCourtyard();
  const joined = status === "joined";
  // Only those who sit in the hall take a cushion (a visitor in no room counts as sitting here, as before):
  // standing up, or sitting in another room, leaves it empty. poseVersion makes this redraw when that changes.
  const sitting = members.filter((m) => {
    const p = poses.current.get(m.uid);
    return !p || (p.stance === "sit" && (p.room === "hall" || p.room === null));
  });
  void poseVersion;
  const seats = seatVisitors(sitting.map((m) => m.uid));
  const names = new Map(members.map((m) => [m.uid, m.name]));

  return (
    <div className="mx-auto mt-8 max-w-3xl rounded-3xl border-4 border-double border-gold-dark/60 bg-cream-deep px-3 py-6 text-wood-dark md:px-6">
      {/* the weave of the cloth, shared by every cushion */}
      <svg aria-hidden className="absolute size-0">
        <defs>
          <pattern id="seat-cloth" width="4" height="4" patternUnits="userSpaceOnUse">
            <path d="M0 1 H4" stroke="#fbf5e6" strokeOpacity=".16" />
            <path d="M1 0 V4" stroke="#3a2212" strokeOpacity=".28" />
          </pattern>
        </defs>
      </svg>

      <h3 className="font-display text-3xl">{t.seats}</h3>
      <p className="mx-auto mt-2 max-w-md text-wood-dark/80">{t.seatsBody}</p>

      <ul className="mt-6 grid grid-cols-4 gap-x-1 gap-y-4 md:grid-cols-6">
        {seats.map((uid, i) => {
          const own = uid !== null && uid === me;
          // leave the aisle between the two halves of each row
          const aisle = `${i % 4 === 1 ? "max-md:pr-3" : ""} ${i % 4 === 2 ? "max-md:pl-3" : ""} ${i % 6 === 2 ? "md:pr-5" : ""} ${i % 6 === 3 ? "md:pl-5" : ""}`;
          return (
            <li key={i} aria-hidden={uid === null} className={`flex flex-col items-center ${aisle}`}>
              <Seat uid={uid} own={own} />
              {uid !== null && (
                <span className={`mt-1 whitespace-nowrap rounded-full px-1.5 text-[0.68rem] md:px-2 md:text-xs ${own ? "bg-gold font-semibold" : "bg-ivory/90 text-wood"}`}>
                  {names.get(uid)}
                  {own && <span className="max-md:block"> ({courtyard.you})</span>}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <div role="status" className="mt-5">
        {joined ? (
          <p>{t.seated.replace("{n}", String(sitting.length))}</p>
        ) : status === "admin" ? (
          <p>{courtyard.adminBlocked}</p>
        ) : (
          <>
            {sitting.length > 0 && status !== "joining" && (
              <p className="mb-2">{t.seated.replace("{n}", String(sitting.length))}</p>
            )}
            {status === "error" && <p className="mb-2">{courtyard.joinError}</p>}
            {needsGender ? (
              <GenderChoice t={courtyard} onChoose={enter} />
            ) : (
              <button type="button" onClick={() => enter()} disabled={status === "joining"} className="btn-primary">
                {status === "joining" ? courtyard.joining : status === "error" ? courtyard.retry : t.sit}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
