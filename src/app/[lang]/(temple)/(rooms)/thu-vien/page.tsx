import Library from "@/components/Library";
import { localeOf, roomMetadata, type PageProps } from "@/lib/room-page";

export const generateMetadata = roomMetadata("thu-vien");

export default async function LibraryPage(props: PageProps) {
  const { t } = await localeOf(props);
  return <Library t={t} />;
}
