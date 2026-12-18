import { CourtyardProvider } from "@/components/CourtyardProvider";
import ShareProvider from "@/components/ShareProvider";
import { TempleProvider } from "@/components/TempleContext";
import { localeOf, type PageProps } from "@/lib/room-page";
import "../../rooms.css";

// Shared by the gate and every room, so that lit incense, bead counts and the visitor's place in the
// courtyard all stay while walking from page to page.
export default async function TempleLayout({
  children,
  params,
}: PageProps & { children: React.ReactNode }) {
  const { t } = await localeOf({ params });
  return (
    <TempleProvider>
      <CourtyardProvider>
        <ShareProvider t={t.share}>{children}</ShareProvider>
      </CourtyardProvider>
    </TempleProvider>
  );
}
