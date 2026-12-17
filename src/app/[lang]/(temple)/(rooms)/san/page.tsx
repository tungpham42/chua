import Courtyard from "@/components/Courtyard";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("san");

export default async function CourtyardPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <Courtyard t={t.courtyard} />;
}
