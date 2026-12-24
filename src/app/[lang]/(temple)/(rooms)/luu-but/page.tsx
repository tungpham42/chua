import Guestbook from "@/components/Guestbook";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("luu-but");

export default async function GuestbookPage(props: PageProps) {
  const { lang, t } = await localeOf(props);
  return <Guestbook locale={lang} t={t.reflect} incense={t.memorial} />;
}
