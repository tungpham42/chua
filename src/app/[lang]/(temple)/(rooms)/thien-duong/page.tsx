import MeditationHall from "@/components/MeditationHall";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("thien-duong");

export default async function MeditationPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <MeditationHall t={t.zen} courtyard={t.courtyard} incense={t.memorial} />;
}
