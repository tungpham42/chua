import Recitation from "@/components/Recitation";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("niem-phat");

export default async function RecitationPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <Recitation t={t.hall} pages={t.pages} />;
}
