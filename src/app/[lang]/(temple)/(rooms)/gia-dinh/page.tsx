import type { Metadata } from "next";
import FamilyGate from "@/components/FamilyGate";
import MemorialCorner from "@/components/MemorialCorner";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

const metadata = roomMetadata("gia-dinh");

// Only the family can open this page, so search engines are asked to leave it out.
export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return { ...(await metadata(props)), robots: { index: false, follow: false } };
}

export default async function MemorialPage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return (
    <FamilyGate title={t.memorial.title} t={t.family}>
      <MemorialCorner
        locale={lang}
        t={t.memorial}
        deities={t.hall.deities}
        you={t.courtyard.you}
        courtyard={t.courtyard}
        ancestors={t.ancestors}
      />
    </FamilyGate>
  );
}
