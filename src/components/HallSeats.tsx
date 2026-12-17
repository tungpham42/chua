"use client";
import { useCourtyard } from "./CourtyardProvider";
import GenderChoice from "./GenderChoice";
import { hashUid } from "@/lib/courtyard";
import { seatVisitors } from "@/lib/seats";
import type { Dictionary } from "@/i18n/dictionaries";

// The sitting places of the main hall: cushions of brown cloth laid in rows on a reed mat, with an aisle
// down the middle. The anonymous visitors who are in the temple now each sit on one.

const ROBES = ["#c08a4e", "#a9744a", "#b98f5f"];
const SASHES = ["#d9a441", "#fbf5e6", "#c8664a"];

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
        <g stroke="#3a2212" strokeWidth="1.5" strokeLinejoin="round">
          {/* crossed legs and robe */}
          <path d="M22 74 C22 66 34 64 38 56 C40 44 60 44 62 56 C66 64 78 66 78 74 C70 82 30 82 22 74Z" fill={ROBES[h % ROBES.length]} />
          <path d="M42 49 L58 68" fill="none" stroke={own ? "#4f7d4a" : SASHES[(h >>> 4) % SASHES.length]} strokeWidth="4" />
          <ellipse cx="50" cy="68" rx="7" ry="4" fill="#f4d2ad" />
          {/* shaven head, eyes closed */}
          <circle cx="50" cy="31" r="17" fill="#f4d2ad" />
          <path d="M40 32 q4 3 8 0 M52 32 q4 3 8 0 M46 40 q4 3 8 0" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export default function HallSeats({ t, courtyard }: { t: Dictionary["hall"]; courtyard: Dictionary["courtyard"] }) {
  const { status, me, members, needsGender, enter } = useCourtyard();
  const joined = status === "joined";
  const seats = seatVisitors(members.map((m) => m.uid));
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
          <p>{t.seated.replace("{n}", String(members.length))}</p>
        ) : status === "admin" ? (
          <p>{courtyard.adminBlocked}</p>
        ) : (
          <>
            {members.length > 0 && status !== "joining" && (
              <p className="mb-2">{t.seated.replace("{n}", String(members.length))}</p>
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
