import type { MetadataRoute } from "next";

const LOCALES = ["vi", "en"];

function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // API routes and the admin panel are not for search engines.
        disallow: ["/api/", ...LOCALES.map((l) => `/${l}/admin`)],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
