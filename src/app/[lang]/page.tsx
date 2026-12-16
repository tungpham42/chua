import { notFound } from "next/navigation";
import Bell from "@/components/Bell";
import Breathing from "@/components/Breathing";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import PondScene from "@/components/PondScene";
import PrayerHall from "@/components/PrayerHall";
import Reflections from "@/components/Reflections";
import { isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

// Where the sun sits in the sky for each time of day.
const sittings = [
  { key: "morning", x: 14, y: 30 },
  { key: "midday", x: 40, y: 10 },
  { key: "evening", x: 66, y: 30 },
] as const;

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  const links = [
    { id: "pray", title: t.pray.nav },
    { id: "breathe", title: t.breathe.title },
    { id: "practice", title: t.practice.title },
    { id: "gather", title: t.gather.title },
    { id: "reflect", title: t.reflect.nav },
  ];

  return (
    <main>
      <section className="relative flex min-h-[max(100svh,48rem)] flex-col md:min-h-[max(100svh,40rem)]">
        <PondScene label={t.hero.scene} />

        <header className="relative z-10 flex items-center justify-between gap-4 px-6 py-5 md:px-12">
          <span className="font-display text-2xl">Bodhisara</span>
          <div className="flex items-center gap-8">
            <nav
              aria-label={t.nav.label}
              className="hidden gap-7 text-sm md:flex"
            >
              {links.map((l) => (
                <a
                  key={l.id}
                  href={`#${l.id}`}
                  className="text-moon/80 transition-colors hover:text-lantern"
                >
                  {l.title}
                </a>
              ))}
            </nav>
            <LanguageSwitcher current={lang} label={t.nav.language} />
          </div>
        </header>

        <div className="pointer-events-none relative z-10 px-6 pt-6 text-center md:my-auto md:max-w-[52%] md:pb-32 md:pl-12 md:text-left lg:pl-20">
          <h1 className="font-display text-[clamp(2rem,10vw,2.5rem)] font-light leading-[1.15] text-balance md:text-6xl lg:text-7xl">
            {t.hero.title}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-moon/85 md:mx-0">
            {t.hero.body}
          </p>
          <a href="#breathe" className="btn-primary pointer-events-auto mt-7">
            {t.hero.cta}
          </a>
        </div>

        <p
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-5 z-10 text-center text-sm text-moon/55"
        >
          {t.hero.hint}
        </p>
      </section>

      <section id="pray" className="section">
        <h2 className="heading">{t.pray.title}</h2>
        <p className="lede">{t.pray.body}</p>
        <PrayerHall locale={lang} t={t.pray} />
      </section>

      <section id="breathe" className="section">
        <h2 className="heading">{t.breathe.title}</h2>
        <p className="lede">{t.breathe.body}</p>
        <Breathing t={t.breathe} />
      </section>

      <section id="practice" className="section">
        <h2 className="heading">{t.practice.title}</h2>
        <p className="lede">{t.practice.body}</p>
        <ul className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4">
          {sittings.map((s) => (
            <li key={s.key} className="flex flex-col items-center gap-3">
              <svg viewBox="0 0 80 46" aria-hidden className="w-24 md:w-32">
                <path
                  d="M8 40 Q40 -18 72 40"
                  fill="none"
                  stroke="var(--color-jade)"
                  strokeOpacity=".35"
                  strokeDasharray="1 4"
                  strokeLinecap="round"
                />
                <circle
                  cx={s.x}
                  cy={s.y}
                  r="11"
                  fill="var(--color-lantern)"
                  opacity=".18"
                />
                <circle cx={s.x} cy={s.y} r="5" fill="var(--color-lantern)" />
                <line
                  x1="2"
                  x2="78"
                  y1="41"
                  y2="41"
                  stroke="var(--color-jade)"
                  strokeOpacity=".5"
                />
              </svg>
              <span className="font-display text-lg md:text-xl">
                {t.practice[s.key]}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section id="gather" className="section">
        <h2 className="heading">{t.gather.title}</h2>
        <p className="lede">{t.gather.body}</p>
        <Bell label={t.gather.bell} hint={t.gather.bellHint} />
      </section>

      <section id="reflect" className="section">
        <h2 className="heading">{t.reflect.title}</h2>
        <p className="lede mb-12">{t.reflect.body}</p>
        <Reflections locale={lang} t={t.reflect} />
      </section>

      <footer className="px-6 pb-12 pt-6 text-center text-sm text-mist/60">
        © {new Date().getFullYear()} Bodhisara · bodhisara.com
      </footer>
    </main>
  );
}
