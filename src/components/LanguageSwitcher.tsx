"use client";
import { usePathname } from "next/navigation";
import { localeCookie, locales, type Locale } from "@/i18n/config";
import Link from "next/link";
import OnlineCounter from "./OnlineCounter";
import ViewCounter from "./ViewCounter";

const names: Record<Locale, string> = { vi: "Tiếng Việt", en: "English" };

export default function LanguageSwitcher({
  current,
  label,
}: {
  current: Locale;
  label: string;
}) {
  // Stay on the same page after switching.
  const rest = usePathname().split("/").slice(2).join("/");
  const hrefFor = (locale: Locale) =>
    rest ? `/${locale}/${rest}` : `/${locale}`;
  function choose(locale: Locale) {
    document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <OnlineCounter lang={current} />
      <ViewCounter lang={current} />
      <div
        role="group"
        aria-label={label}
        className="flex rounded-full border border-wood/30 bg-ivory/70 p-1 text-xs backdrop-blur"
      >
        {locales.map((l) => (
          <Link
            key={l}
            href={hrefFor(l)}
            hrefLang={l}
            lang={l}
            title={names[l]}
            aria-label={names[l]}
            aria-current={l === current ? "true" : undefined}
            onClick={() => choose(l)}
            className={`rounded-full px-3 py-1 pointer-coarse:px-3.5 pointer-coarse:py-2 font-semibold transition-colors ${l === current ? "bg-wood text-ivory" : "text-wood hover:text-wood-dark"}`}
          >
            {l.toUpperCase()}
          </Link>
        ))}
      </div>
    </div>
  );
}
