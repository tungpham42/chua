import BuddhaBath from "@/components/BuddhaBath";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("tam-phat");

export default async function BuddhaBathPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <BuddhaBath pages={t.pages} t={t.courtyard} />;
}
