import SutraHall from "@/components/SutraHall";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("kinh-duong");

export default async function SutraHallPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <SutraHall t={t.sutra} courtyard={t.courtyard} incense={t.memorial} />;
}
