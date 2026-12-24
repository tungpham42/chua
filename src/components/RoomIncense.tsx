"use client";
import Incense from "./Incense";
import { useTemple } from "./TempleContext";
import type { Dictionary } from "@/i18n/dictionaries";

/**
 * The incense burner of a room, offering to the statue the visitor is facing. What is burning is kept in
 * TempleContext, so it goes on burning while the visitor walks from room to room.
 */
export default function RoomIncense({ t }: { t: Dictionary["memorial"] }) {
  const { deity, lit, offerIncense } = useTemple();
  return (
    <Incense
      endsAt={lit[deity]}
      onOffer={offerIncense}
      label={t.incense}
      burningLabel={t.burning}
    />
  );
}
