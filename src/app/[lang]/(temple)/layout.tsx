import { CourtyardProvider } from "@/components/CourtyardProvider";
import { TempleProvider } from "@/components/TempleContext";
import "../../rooms.css";

// Shared by the gate and every room, so that lit incense, bead counts and the visitor's place in the
// courtyard all stay while walking from page to page.
export default function TempleLayout({ children }: { children: React.ReactNode }) {
  return (
    <TempleProvider>
      <CourtyardProvider>{children}</CourtyardProvider>
    </TempleProvider>
  );
}
