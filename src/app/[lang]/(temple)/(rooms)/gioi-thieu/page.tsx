import Link from "next/link";
import { RoomSign, Vignette } from "@/components/Scenery";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("gioi-thieu");

export default async function AboutPage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return (
    <section className="room room-about">
      <RoomSign title={t.pages.names["gioi-thieu"]} body={t.about.lede} />

      <div className="mx-auto max-w-2xl px-4 text-center">
        <Vignette art="san" className="mx-auto mb-10 max-w-sm" />
        <article className="scroll">
          {t.about.sections.map((s) => (
            <div key={s.title} className="mb-8 last:mb-0">
              <h2 className="font-display text-2xl text-balance">{s.title}</h2>
              <p className="mt-2 text-pretty">{s.body}</p>
            </div>
          ))}
        </article>
        <Link href={`/${lang}`} className="btn-primary mt-10">{t.about.cta}</Link>
      </div>
    </section>
  );
}
