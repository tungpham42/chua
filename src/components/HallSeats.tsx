"use client";
import { useCourtyard } from "./CourtyardProvider";
import GenderChoice from "./GenderChoice";
import { hashUid, type Gender } from "@/lib/courtyard";
import { GENDER_ROBES, HAIR, RIBBON } from "@/lib/novice";
import { sitsInHall } from "@/lib/room";
import { seatVisitors } from "@/lib/seats";
import type { Dictionary } from "@/i18n/dictionaries";

// The sitting places of the main hall: cushions of brown cloth laid in rows on a reed mat, with an aisle
// down the middle. The anonymous visitors who are in the temple now each sit on one.
// The Buddhas stand on the altar above the cushions, so every novice sits with their back to the viewer,
// facing the altar (the same way the 3D novices of TieuStage face, see its `facing` option).

const ROBES = ["#c9bec2", "#c2bdca", "#cdc1ba"];

/** A brown cloth cushion (bồ đoàn), with a novice on it when the seat is taken, seen from behind. */
function Seat({ uid, own, gender }: { uid: string | null; own: boolean; gender?: Gender }) {
  const h = uid ? hashUid(uid) : 0;
  const robe = gender ? GENDER_ROBES[gender][h % 3][0] : ROBES[h % ROBES.length];
  const belt = gender ? GENDER_ROBES[gender][h % 3][1] : "#a99da3";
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
          {/* seen from behind: crossed legs, the back of the robe and wide sleeves hanging at the sides */}
          <path d="M20 76 C20 67 32 65 36 58 C39 47 61 47 64 58 C68 65 80 67 80 76 C70 84 30 84 20 76Z" fill={robe} />
          <path d="M39 53 C31 58 30 68 37 71 M61 53 C69 58 70 68 63 71" fill="none" />
          {/* the seam down the back, the belt tied round the waist and the collar at the nape */}
          <path d="M50 54 V80" fill="none" strokeOpacity=".5" />
          <path d="M32 67 C42 71 58 71 68 67" fill="none" stroke={belt} strokeWidth="2.6" />
          <path d="M38 50 C45 56 55 56 62 50" fill="none" stroke="#80573a" strokeWidth="3.5" />
          {/* big shaven head and ears, with no face to show */}
          <circle cx="30.5" cy="33" r="4.5" fill="#ffdcc6" />
          <circle cx="69.5" cy="33" r="4.5" fill="#ffdcc6" />
          <ellipse cx="50" cy="29" rx="20" ry="19" fill="#ffe0cb" />
          <path d="M39 20 C45 15 55 15 61 20" fill="none" stroke="#fff3e8" strokeWidth="2.2" />
          {gender === "male" && <path d="M44 12 C44 6 50 1 58 3 C53 5 55 8 56 12 C52 15 48 15 44 12Z" fill={HAIR} />}
          {gender === "female" &&
            [32, 68].map((x) => (
              <g key={x}>
                <circle cx={x} cy="14" r="7.5" fill={HAIR} />
                <path d={x < 50 ? "M32 22 L40 15" : "M68 22 L60 15"} fill="none" stroke={RIBBON} strokeWidth="3.5" />
              </g>
            ))}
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
  const sitting = members.filter((m) => sitsInHall(poses.current.get(m.uid)));
  void poseVersion;
  const seats = seatVisitors(sitting.map((m) => m.uid));
  const byUid = new Map(members.map((m) => [m.uid, m]));

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border-4 border-double border-gold-dark/60 bg-cream-deep px-3 py-6 text-wood-dark md:px-6">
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
              <Seat uid={uid} own={own} gender={uid ? byUid.get(uid)?.gender : undefined} />
              {uid !== null && (
                <span className={`mt-1 whitespace-nowrap rounded-full px-1.5 text-[0.68rem] md:px-2 md:text-xs ${own ? "bg-gold font-semibold" : "bg-ivory/90 text-wood"}`}>
                  {byUid.get(uid)?.name}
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
