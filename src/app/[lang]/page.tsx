import { notFound } from "next/navigation";
import Courtyard from "@/components/Courtyard";
import { CourtyardProvider } from "@/components/CourtyardProvider";
import Gate from "@/components/Gate";
import MainHall from "@/components/MainHall";
import MeditationHall from "@/components/MeditationHall";
import MemorialCorner from "@/components/MemorialCorner";
import PathNav from "@/components/PathNav";
import SutraHall from "@/components/SutraHall";
import { TempleProvider } from "@/components/TempleContext";
import { isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

// The visit follows the plan of a temple: gate, courtyard, then the halls in the order a visitor walks.
export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  const path = [
    { id: "cong", title: "Bodhisara" },
    { id: "san", title: t.courtyard.nav },
    { id: "chanh-dien", title: t.hall.nav },
    { id: "kinh-duong", title: t.sutra.nav },
    { id: "thien-duong", title: t.zen.nav },
    { id: "tuong-niem", title: t.memorial.nav },
  ];

  return (
    <TempleProvider>
      <CourtyardProvider>
        <main>
          <PathNav items={path} label={t.nav.label} />
          <Gate lang={lang} t={t.gate} navLabel={t.nav.label} languageLabel={t.nav.language} you={t.courtyard.you} />
          <Courtyard t={t.courtyard} />
          <MainHall t={t.hall} courtyard={t.courtyard} />
          <SutraHall lang={lang} t={t.sutra} reflect={t.reflect} you={t.courtyard.you} />
          <MeditationHall t={t.zen} you={t.courtyard.you} />
          <MemorialCorner locale={lang} t={t.memorial} deities={t.hall.deities} you={t.courtyard.you} />
          <footer className="bg-[#b9a56c] px-6 pb-12 pt-6 text-center text-sm text-wood-dark">
            <p className="font-display text-lg">{t.footer.farewell}</p>
            <p className="mt-2 opacity-70">© {new Date().getFullYear()} BODHISARA · bodhisara.com</p>
          </footer>
        </main>
      </CourtyardProvider>
    </TempleProvider>
  );
}
