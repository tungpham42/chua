import ThreeJewels from "@/components/ThreeJewels";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("tam-bao");

export default async function ThreeJewelsPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <ThreeJewels t={t.hall.tamBao} courtyard={t.courtyard} scene={t.pages.jewelsScene} incense={t.memorial} />;
}
