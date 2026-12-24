import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { AuthProvider } from "@/components/AuthProvider";
import { isLocale, locales } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
// Self-hosted fonts, both with full Vietnamese glyph coverage.
import "@fontsource-variable/newsreader";
import "@fontsource/be-vietnam-pro/300.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "../globals.css";
import GoogleTagManager from "@/components/GoogleTagManager";

type Props = { params: Promise<{ lang: string }> };

// Social crawlers need absolute image URLs, so set this to the public address.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
const ogLocales = { vi: "vi_VN", en: "en_US" } as const;

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#f4dfa0" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { title, descriptions } = dictionaries[lang].meta;
  // The gate is the home page, so it takes this layout's description.
  const description = descriptions.cong;
  const image = { url: "/1200x630.jpg", width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    openGraph: {
      type: "website",
      siteName: "BODHISARA",
      url: `/${lang}`,
      locale: ogLocales[lang],
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])),
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <GoogleTagManager />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
