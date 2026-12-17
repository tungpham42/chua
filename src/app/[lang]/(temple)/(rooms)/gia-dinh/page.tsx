import MemorialCorner from "@/components/MemorialCorner";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("gia-dinh");

export default async function MemorialPage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return (
    <MemorialCorner
      locale={lang}
      t={t.memorial}
      deities={t.hall.deities}
      you={t.courtyard.you}
      courtyard={t.courtyard}
      ancestors={t.ancestors}
    />
  );
}
