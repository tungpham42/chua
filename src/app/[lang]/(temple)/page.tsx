import Gate from "@/components/Gate";
import { localeOf, type PageProps } from "@/lib/room-page";

export default async function GatePage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return <Gate lang={lang} t={t.pages} title={t.meta.title} languageLabel={t.nav.language} shareLabel={t.nav.share} />;
}
