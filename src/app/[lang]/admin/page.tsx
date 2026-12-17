import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdminPanel from "@/components/AdminPanel";
import { isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    title: `${dictionaries[lang].admin.title} — Bodhisara`,
    robots: { index: false, follow: false },
  };
}

export default async function Admin({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <a
        href={`/${lang}`}
        className="text-sm text-leaf-dark hover:text-gold-dark"
      >
        ← {t.admin.back}
      </a>
      <h1 className="heading mt-6">{t.admin.title}</h1>
      <AdminPanel
        locale={lang}
        t={t.admin}
        ancestors={t.ancestors}
        deityNames={t.hall.deities}
        visitor={t.reflect.visitor}
      />
    </main>
  );
}
