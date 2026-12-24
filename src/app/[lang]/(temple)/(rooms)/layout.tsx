import GenderSwitch from "@/components/GenderSwitch";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import RoomFooter from "@/components/RoomFooter";
import TempleNav from "@/components/TempleNav";
import { localeOf } from "@/lib/room-page";

export default async function RoomsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang, t } = await localeOf({ params });
  return (
    <>
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-end px-4 py-3">
        <LanguageSwitcher current={lang} label={t.nav.language} />
      </div>
      <main>{children}</main>
      <GenderSwitch t={t.courtyard} />
      <RoomFooter farewell={t.footer.farewell} />
      <TempleNav
        lang={lang}
        label={t.nav.label}
        previous={t.nav.previous}
        next={t.nav.next}
        share={t.nav.share}
        names={t.pages.names}
      />
    </>
  );
}
