import type { MetadataRoute } from "next";

const LOCALES = ["vi", "en"] as const;
const DEFAULT_LOCALE = "vi";

// Public pages of the temple (the part after /[lang]). "" is the gate / home page.
const PAGES: {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
}[] = [
  { path: "", priority: 1.0, changeFrequency: "weekly" },
  { path: "/san", priority: 0.9, changeFrequency: "weekly" },
  { path: "/tam-phat", priority: 0.8, changeFrequency: "monthly" },
  { path: "/chanh-dien", priority: 0.9, changeFrequency: "weekly" },
  { path: "/tam-bao", priority: 0.8, changeFrequency: "monthly" },
  { path: "/niem-phat", priority: 0.8, changeFrequency: "monthly" },
  { path: "/kinh-duong", priority: 0.8, changeFrequency: "monthly" },
  { path: "/thien-duong", priority: 0.8, changeFrequency: "monthly" },
  { path: "/cau-nguyen", priority: 0.7, changeFrequency: "monthly" },
  { path: "/thinh-chuong", priority: 0.7, changeFrequency: "monthly" },
  { path: "/thu-vien", priority: 0.7, changeFrequency: "monthly" },
  { path: "/luu-but", priority: 0.6, changeFrequency: "daily" },
  { path: "/gioi-thieu", priority: 0.5, changeFrequency: "monthly" },
];

function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const lastModified = new Date();

  return PAGES.flatMap(({ path, priority, changeFrequency }) => {
    const languages = Object.fromEntries(
      LOCALES.map((l) => [l, `${base}/${l}${path}`]),
    );
    languages["x-default"] = `${base}/${DEFAULT_LOCALE}${path}`;

    return LOCALES.map((locale) => ({
      url: `${base}/${locale}${path}`,
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
