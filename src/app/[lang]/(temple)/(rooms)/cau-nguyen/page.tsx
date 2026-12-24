import CommunityMemorial from "@/components/CommunityMemorial";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("cau-nguyen");

export default async function CommunityMemorialPage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return (
    <CommunityMemorial
      locale={lang}
      t={t.community}
      memorial={t.memorial}
      ancestors={t.ancestors}
      deities={t.hall.deities}
      courtyard={t.courtyard}
    />
  );
}
