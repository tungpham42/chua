import type { Locale } from "@/i18n/config";

export const sampleKinds = ["prayers", "reflections"] as const;
export type SampleKind = (typeof sampleKinds)[number];

type Sample = { id: string } & Record<Locale, string>;

// Visitors can only post these. A post stores the id, so each reader sees it in their own language.
// Never reuse or rename an id: existing posts point to it.
export const samples: Record<SampleKind, Sample[]> = {
  prayers: [
    {
      id: "pray-family",
      vi: "Con cầu cho gia đình được bình an, khỏe mạnh.",
      en: "May my family be safe and healthy.",
    },
    {
      id: "pray-parents",
      vi: "Con cầu cho cha mẹ được sống lâu, an vui.",
      en: "May my parents live long and in peace.",
    },
    {
      id: "pray-healing",
      vi: "Nguyện cho người đang bệnh sớm được bình phục.",
      en: "May those who are ill recover soon.",
    },
    {
      id: "pray-departed",
      vi: "Nguyện cho người đã khuất được siêu thoát, an nghỉ.",
      en: "May those who have passed rest in peace.",
    },
    {
      id: "pray-calm",
      vi: "Con nguyện giữ được tâm bình lặng trước mọi khó khăn.",
      en: "May I keep a calm mind through every difficulty.",
    },
    {
      id: "pray-world",
      vi: "Nguyện cho thế giới hòa bình, muôn loài an lạc.",
      en: "May the world know peace and all beings be happy.",
    },
  ],
  reflections: [
    {
      id: "reflect-breath",
      vi: "Một hơi thở chậm, lòng tôi nhẹ đi.",
      en: "One slow breath, and my heart feels lighter.",
    },
    {
      id: "reflect-grateful",
      vi: "Hôm nay, tôi biết ơn những điều nhỏ bé quanh mình.",
      en: "Today I am grateful for the small things around me.",
    },
    {
      id: "reflect-letting-go",
      vi: "Buông được một chút, thấy bình yên hơn một chút.",
      en: "I let go a little and found a little more peace.",
    },
    {
      id: "reflect-present",
      vi: "Ngồi yên ở đây, không cần vội đi đâu.",
      en: "Sitting still here, with nowhere to rush to.",
    },
    {
      id: "reflect-kind",
      vi: "Tôi muốn dịu dàng hơn, với người và với chính mình.",
      en: "I want to be gentler, with others and with myself.",
    },
    {
      id: "reflect-new-day",
      vi: "Ngày mới, tôi bắt đầu lại bằng một tâm an.",
      en: "A new day: I begin again with a quiet mind.",
    },
  ],
};

export function findSample(kind: SampleKind, id: unknown) {
  return samples[kind].find((s) => s.id === id);
}

/** A sample post in the reader's language; posts written before samples keep their own words. */
export function postText(
  post: { text?: string; sampleId?: string },
  kind: SampleKind,
  locale: Locale,
) {
  return findSample(kind, post.sampleId)?.[locale] ?? post.text ?? "";
}
