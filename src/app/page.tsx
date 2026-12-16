import Pagoda from "@/components/Pagoda";
import Reflections from "@/components/Reflections";

const tiers = [
  {
    id: "breathe",
    title: "Breathe",
    body: "Three slow breaths. In through the nose, out through the mouth. Nothing else is asked of you here.",
  },
  {
    id: "practice",
    title: "Practice",
    body: "Short guided sittings for the morning, the lunch break and the end of the day, each under ten minutes.",
  },
  {
    id: "gather",
    title: "Gather",
    body: "Join an evening sit, a tea gathering or a walking meditation with others who value a slower pace.",
  },
];

export default function Home() {
  return (
    <main className="bg-gradient-to-b from-night via-dusk to-night">
      <header className="flex items-center justify-between px-6 py-5 md:px-12">
        <span className="font-display text-2xl tracking-wide">Bodhisara</span>
        <nav className="flex gap-6 text-sm text-mist">
          {tiers.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="hover:text-lantern">
              {t.title}
            </a>
          ))}
          <a href="#reflect" className="hover:text-lantern">
            Reflect
          </a>
        </nav>
      </header>

      <section className="px-6 pb-24 pt-8 text-center">
        <Pagoda />
        <h1 className="font-display mt-6 text-4xl md:text-6xl">
          Rest your mind. The lanterns are lit.
        </h1>
        <p className="mx-auto mt-5 max-w-md text-mist">
          Bodhisara is a quiet place to breathe, sit and reflect, at your own
          pace.
        </p>
        <a
          href="#breathe"
          className="mt-8 inline-block rounded-full bg-lantern px-8 py-3 font-semibold text-night"
        >
          Begin with a breath
        </a>
      </section>

      {tiers.map((t, i) => (
        <section
          key={t.id}
          id={t.id}
          className="mx-auto px-6 py-20 text-center"
          style={{ maxWidth: `${46 - i * 4}rem` }}
        >
          <div aria-hidden className="mx-auto mb-8 h-px w-24 bg-jade/50" />
          <h2 className="font-display text-3xl">{t.title}</h2>
          <p className="mx-auto mt-4 max-w-prose text-mist">{t.body}</p>
        </section>
      ))}

      <section id="reflect" className="px-6 py-24">
        <h2 className="font-display mb-3 text-center text-3xl">
          Leave a reflection
        </h2>
        <p className="mx-auto mb-10 max-w-md text-center text-mist">
          A sentence is enough. Add a photo if you like.
        </p>
        <Reflections />
      </section>

      <footer className="py-10 text-center text-sm text-mist/60">
        © {new Date().getFullYear()} Bodhisara · bodhisara.com
      </footer>
    </main>
  );
}
