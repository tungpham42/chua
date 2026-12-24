import MainHall from "@/components/MainHall";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("chanh-dien");

export default async function MainHallPage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return <MainHall lang={lang} t={t.hall} courtyard={t.courtyard} names={t.pages.names} incense={t.memorial} />;
}
