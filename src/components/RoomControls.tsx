"use client";
import { useCourtyard } from "./CourtyardProvider";
import GenderChoice from "./GenderChoice";
import type { Dictionary } from "@/i18n/dictionaries";

/**
 * Stand up and sit down again, whenever the visitor likes. A visitor who has not entered the courtyard yet
 * is offered the way in first (withJoin), unless the room has its own button for that.
 * seat=false is for a room with no cushions, where tapping the floor is all there is to do: the button to
 * sit down is left out.
 */
export default function RoomControls({
  t,
  withJoin = false,
  seat = true,
}: {
  t: Dictionary["courtyard"];
  withJoin?: boolean;
  seat?: boolean;
}) {
  const { status, stance, stand, sit, needsGender, enter } = useCourtyard();

  if (status === "joined" && !seat)
    return (
      <p data-no-walk role="status" className="mx-auto mt-2 max-w-md text-center text-sm opacity-80">
        {t.walkHint}
      </p>
    );
  if (status === "joined")
    return (
      <div data-no-walk className="mx-auto mt-2 max-w-md text-center">
        <button type="button" onClick={stance === "sit" ? stand : sit} aria-pressed={stance === "stand"} className="btn-primary">
          {stance === "sit" ? t.standUp : t.sitDown}
        </button>
        <p role="status" className="mt-2 text-sm opacity-80">
          {stance === "sit" ? t.standHint : t.walkHint}
        </p>
      </div>
    );
  if (!withJoin) return null;
  if (status === "admin") return <p className="mx-auto mt-2 max-w-md text-center">{t.adminBlocked}</p>;
  return (
    <div data-no-walk role="status" className="mx-auto mt-2 max-w-md text-center">
      {status === "error" && <p className="mb-2">{t.joinError}</p>}
      {needsGender ? (
        <GenderChoice t={t} onChoose={enter} />
      ) : (
        <button type="button" onClick={() => enter()} disabled={status === "joining"} className="btn-primary">
          {status === "joining" ? t.joining : status === "error" ? t.retry : t.join}
        </button>
      )}
    </div>
  );
}
