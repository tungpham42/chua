import Recitation from "@/components/Recitation";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("niem-phat");

export default async function RecitationPage(props: PageProps) {
  const { t: dict } = await localeOf(props);
  return (
    <Recitation
      t={dict.hall}
      pages={dict.pages}
      courtyard={dict.courtyard}
      incense={dict.memorial}
    />
  );
}
