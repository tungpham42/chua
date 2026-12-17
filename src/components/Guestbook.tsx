import Reflections from "./Reflections";
import { Blossoms, RoomSign } from "./Scenery";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** The guestbook as a wishing tree: every reflection hangs from the bodhi branches on a red thread. */
export default function Guestbook({ locale, t }: { locale: Locale; t: Dictionary["reflect"] }) {
  return (
    <section className="room room-wish">
      <Blossoms />
      <RoomSign title={t.title} body={t.body} />
      <div className="wishing-tree relative px-4">
        <Reflections locale={locale} t={t} />
      </div>
    </section>
  );
}
