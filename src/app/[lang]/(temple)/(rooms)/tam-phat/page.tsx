import BuddhaBath from "@/components/BuddhaBath";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("tam-phat");

export default async function BuddhaBathPage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return <BuddhaBath lang={lang} pages={t.pages} t={t.courtyard} incense={t.memorial} />;
}
