import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { roomPath, type Room } from "./pages";

export type PageProps = { params: Promise<{ lang: string }> };

export async function localeOf({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { lang, t: dictionaries[lang] };
}

/** The title and social card of a room's page. */
export const roomMetadata = (room: Room) =>
  async function generateMetadata(props: PageProps): Promise<Metadata> {
    const { lang, t } = await localeOf(props);
    const title = `${t.pages.names[room]} — Bodhisara`;
    const { description } = t.meta;
    const url = roomPath(lang, room);
    return {
      title,
      description,
      openGraph: {
        type: "website",
        siteName: "BODHISARA",
        title,
        description,
        url,
        images: ["/1200x630.jpg"],
      },
      alternates: {
        languages: { vi: roomPath("vi", room), en: roomPath("en", room) },
      },
    };
  };
