import BellTower from "@/components/BellTower";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("thinh-chuong");

export default async function BellTowerPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <BellTower t={t.courtyard} pages={t.pages} incense={t.memorial} />;
}
