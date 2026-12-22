import Link from "next/link";
import GenderSwitch from "@/components/GenderSwitch";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import TempleNav from "@/components/TempleNav";
import { localeOf } from "@/lib/room-page";

export default async function RoomsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang, t } = await localeOf({ params });
  return (
    <>
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3">
        <Link href={`/${lang}`} className="font-display rounded-full bg-ivory/85 px-4 py-1 text-lg tracking-wide text-wood-dark shadow">
          BODHISARA
        </Link>
        <LanguageSwitcher current={lang} label={t.nav.language} />
      </div>
      <main>{children}</main>
      <GenderSwitch t={t.courtyard} />
      <footer className="bg-wood-dark px-6 pb-28 pt-6 text-center text-sm text-cream">
        <p className="font-display text-lg">{t.footer.farewell}</p>
        <p className="mt-2 opacity-70">© {new Date().getFullYear()} BODHISARA · bodhisara.com</p>
      </footer>
      <TempleNav lang={lang} label={t.nav.label} previous={t.nav.previous} next={t.nav.next} share={t.nav.share} names={t.pages.names} />
    </>
  );
}
