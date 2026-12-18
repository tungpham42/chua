"use client";
import { useFloorPopulated } from "./CourtyardProvider";
import RoomControls from "./RoomControls";
import RoomStage, { FLOOR_CAMERA } from "./RoomStage";
import type { Room } from "@/lib/room";
import type { Dictionary } from "@/i18n/dictionaries";

/**
 * A room's own floor, below what there is to read: novices walk on it and nowhere else.
 * breath: a breathing guide's chest rise (0 to 1), which the seated novices follow.
 */
export default function RoomFloor({
  room,
  label,
  courtyard,
  breath,
}: {
  room: Room;
  label: string;
  courtyard: Dictionary["courtyard"];
  breath?: number | null;
}) {
  const populated = useFloorPopulated();

  return (
    <div className="relative mx-auto mt-10 max-w-6xl px-3 text-center text-wood-dark">
      <div className="hall-floor">
        <p className="hall-floor__label">{label}</p>
        <div className="hall-floor__stage">
          {populated && (
            <RoomStage room={room} label={label} className="absolute inset-0" camera={FLOOR_CAMERA} you={courtyard.you} breath={breath} />
          )}
        </div>
        <RoomControls t={courtyard} withJoin />
      </div>
    </div>
  );
}
