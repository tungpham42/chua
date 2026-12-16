"use client";
import { localeCookie, locales, type Locale } from "@/i18n/config";

const names: Record<Locale, string> = { vi: "Tiếng Việt", en: "English" };

export default function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  function choose(e: React.MouseEvent<HTMLAnchorElement>, locale: Locale) {
    document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
    // Stay on the same section after switching.
    e.currentTarget.href = `/${locale}${window.location.hash}`;
  }

  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-moon/20 bg-night/30 p-1 text-xs backdrop-blur">
      {locales.map((l) => (
        <a
          key={l}
          href={`/${l}`}
          hrefLang={l}
          lang={l}
          title={names[l]}
          aria-label={names[l]}
          aria-current={l === current ? "true" : undefined}
          onClick={(e) => choose(e, l)}
          className={`rounded-full px-3 py-1 font-semibold transition-colors ${l === current ? "bg-moon text-night" : "text-moon/75 hover:text-moon"}`}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
