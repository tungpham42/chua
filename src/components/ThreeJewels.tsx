"use client";
import { useCourtyard } from "./CourtyardProvider";
import RoomControls from "./RoomControls";
import RoomStage from "./RoomStage";
import { RoomSign } from "./Scenery";
import type { Dictionary } from "@/i18n/dictionaries";

function JewelMark({ kind }: { kind: "buddha" | "dharma" | "sangha" }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-10">
      {kind === "buddha" && (
        <>
          <path d="M24 8c6 5 7 12 0 18C17 20 18 13 24 8Z" />
          <path d="M9 19c7-1 12 2 15 8-8 2-13-1-15-8ZM39 19c-7-1-12 2-15 8 8 2 13-1 15-8Z" />
          <path d="M12 33h24M17 38h14" />
        </>
      )}
      {kind === "dharma" && (
        <>
          <path d="M7 12c7-2 13-1 17 3 4-4 10-5 17-3v24c-7-2-13-1-17 3-4-4-10-5-17-3V12Z" />
          <path d="M24 15v24M12 19h7M29 19h7M12 25h7M29 25h7" />
        </>
      )}
      {kind === "sangha" && (
        <>
          <circle cx="24" cy="13" r="5" />
          <circle cx="11" cy="20" r="4" />
          <circle cx="37" cy="20" r="4" />
          <path d="M13 39c0-9 4-14 11-14s11 5 11 14M3 38c0-7 3-11 8-11 2 0 4 1 5 2M45 38c0-7-3-11-8-11-2 0-4 1-5 2" />
        </>
      )}
    </svg>
  );
}

export default function ThreeJewels({
  t,
  courtyard,
  scene,
}: {
  t: Dictionary["hall"]["tamBao"];
  courtyard: Dictionary["courtyard"];
  /** Describes the novices' floor to screen readers. */
  scene: string;
}) {
  const { status } = useCourtyard();
  const jewels = [
    { kind: "buddha", ...t.buddha },
    { kind: "dharma", ...t.dharma },
    { kind: "sangha", ...t.sangha },
  ] as const;

  return (
    <section className="room room-jewels">
      <div aria-hidden className="jewel-halo" />
      <RoomSign title={t.title} body={t.intro} />
      <p className="relative text-center text-xs font-semibold tracking-[0.3em] text-gold-light">{t.eyebrow}</p>
      {/* three tall steles, each on a lotus seat; the Buddha stands in the middle and highest */}
      <div className="relative mx-auto mt-8 grid max-w-5xl gap-10 px-6 md:grid-cols-3 md:items-end md:gap-6">
        {jewels.map((jewel) => (
          <article key={jewel.kind} className={`jewel-stele jewel-stele--${jewel.kind}`}>
            <span className="jewel-stele__mark">
              <JewelMark kind={jewel.kind} />
            </span>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.15em] text-gold-dark">{jewel.label}</p>
            <h2 className="font-display mt-1 text-6xl text-wood-dark">{jewel.name}</h2>
            <p className="mt-4 text-sm leading-7 text-wood">{jewel.body}</p>
            <span aria-hidden className="jewel-stele__lotus">
              {Array.from({ length: 7 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          </article>
        ))}
      </div>

      {/* Visitors who have entered the courtyard sit, stand and walk anywhere in the room. */}
      {status === "joined" && <RoomStage room="jewels" label={scene} className="absolute inset-0 z-20" you={courtyard.you} roam />}
      <div className="relative z-30 mx-auto mt-10 max-w-3xl px-4 text-center text-wood-dark">
        <RoomControls t={courtyard} withJoin />
      </div>
    </section>
  );
}
