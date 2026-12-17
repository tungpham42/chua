import { hashUid } from "./courtyard";

/** Seats come in blocks of this size, which fills whole rows of both four and six. */
export const SEAT_BLOCK = 12;

/**
 * Who sits where in the main hall: one entry per seat, null for an empty one.
 * It depends on the uids alone, so every visitor sees the same arrangement. Each keeps to a place in the
 * front block that follows from their uid, so others coming and going rarely moves them.
 */
export function seatVisitors(uids: string[]): (string | null)[] {
  const total = Math.max(1, Math.ceil(uids.length / SEAT_BLOCK)) * SEAT_BLOCK;
  const seats: (string | null)[] = Array(total).fill(null);
  for (const uid of [...uids].sort()) {
    let i = hashUid(uid) % SEAT_BLOCK;
    while (seats[i] !== null) i = (i + 1) % total;
    seats[i] = uid;
  }
  return seats;
}
