import type { MetadataRoute } from "next";
import { dictionaries } from "@/i18n/dictionaries";

// What "Add to Home Screen" saves: the name and icon under the shortcut, and how the temple opens from it.
// The start address has no language, so the proxy sends each visitor to the one they last picked.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "BODHISARA",
    short_name: "BODHISARA",
    description: dictionaries.vi.meta.description,
    lang: "vi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#1b0842",
    theme_color: "#f4dfa0",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
