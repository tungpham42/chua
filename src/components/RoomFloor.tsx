"use client";
import { useCourtyard } from "./CourtyardProvider";
import RoomControls from "./RoomControls";
import RoomStage, { FLOOR_CAMERA } from "./RoomStage";
import type { Room } from "@/lib/room";
import type { Dictionary } from "@/i18n/dictionaries";

/** A room's own floor, below what there is to read: novices walk on it and nowhere else. */
export default function RoomFloor({ room, label, courtyard }: { room: Room; label: string; courtyard: Dictionary["courtyard"] }) {
  const { status } = useCourtyard();

  return (
    <div className="relative mx-auto mt-10 max-w-5xl px-3 text-center text-wood-dark">
      <div className="hall-floor">
        <p className="hall-floor__label">{label}</p>
        <div className="relative mx-auto h-60 max-w-3xl sm:h-72 lg:h-80">
          {status === "joined" && (
            <RoomStage room={room} label={label} className="absolute inset-0" camera={FLOOR_CAMERA} you={courtyard.you} />
          )}
        </div>
        <RoomControls t={courtyard} withJoin />
      </div>
    </div>
  );
}
