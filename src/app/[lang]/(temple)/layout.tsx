import { CourtyardProvider } from "@/components/CourtyardProvider";
import SwipeNavigation from "@/components/SwipeNavigation";
import { TempleProvider } from "@/components/TempleContext";
import "../../rooms.css";

// Shared by the gate and every room, so that lit incense, bead counts and the visitor's place in the
// courtyard all stay while walking from page to page.
export default async function TempleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <TempleProvider>
      <CourtyardProvider>
        {children}
        <SwipeNavigation lang={lang} />
      </CourtyardProvider>
    </TempleProvider>
  );
}
