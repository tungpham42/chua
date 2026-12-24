import Reflections from "./Reflections";
import RoomIncense from "./RoomIncense";
import { Blossoms, RoomSign } from "./Scenery";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** The guestbook as a wishing tree: every reflection hangs from the bodhi branches on a red thread. */
export default function Guestbook({
  locale,
  t,
  incense,
}: {
  locale: Locale;
  t: Dictionary["reflect"];
  incense: Dictionary["memorial"];
}) {
  return (
    <section className="room room-wish">
      <Blossoms />
      <RoomSign title={t.title} body={t.body} />
      <div className="relative mx-auto mb-8 max-w-2xl px-4 text-center">
        <RoomIncense t={incense} />
      </div>

      <div className="wishing-tree relative px-4">
        <Reflections locale={locale} t={t} />
      </div>
    </section>
  );
}
