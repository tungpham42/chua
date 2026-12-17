import { locales, type Locale } from "@/i18n/config";
import { MAX_YEAR, MIN_YEAR, parseSolar, todayInVietnam, type LunarDate } from "./lunar";

export const ANCESTOR_NAME_MAX = 80;

/** One moment in both calendars. Both are stored: a family's own record may differ from the conversion. */
export type DualDate = { solar: string; lunar: LunarDate };
export type AncestorInput = { fullName: string; birth: DualDate; death: DualDate };
export type Ancestor = AncestorInput & { id: string };

function cleanDate(value: unknown): DualDate | null {
  const { solar, lunar } = (value ?? {}) as Partial<DualDate>;
  if (!parseSolar(solar) || solar! > todayInVietnam() || !lunar) return null;
  const { day, month, year, leap } = lunar;
  const within = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
  // A lunar year can begin before the first solar year we accept, hence MIN_YEAR - 1.
  if (!within(day, 1, 30) || !within(month, 1, 12) || !within(year, MIN_YEAR - 1, MAX_YEAR)) return null;
  if (typeof leap !== "boolean") return null;
  return { solar: solar!, lunar: { day, month, year, leap } };
}

/** Checks what the admin sent. Every field is required. */
export function cleanAncestor(value: unknown): AncestorInput | null {
  const v = (value ?? {}) as Record<string, unknown>;
  const fullName = typeof v.fullName === "string" ? v.fullName.replace(/\s+/g, " ").trim() : "";
  const birth = cleanDate(v.birth);
  const death = cleanDate(v.death);
  if (!fullName || fullName.length > ANCESTOR_NAME_MAX || !birth || !death || death.solar < birth.solar) return null;
  return { fullName, birth, death };
}

const can = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const chi = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

const intl: Record<(typeof locales)[number], string> = { vi: "vi-VN", en: "en-GB" };

export const formatSolar = (iso: string, locale: Locale) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(intl[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export function formatLunar({ day, month, year, leap }: LunarDate, locale: Locale) {
  const name = `${can[(year + 6) % 10]} ${chi[(year + 8) % 12]}`;
  return locale === "vi"
    ? `Ngày ${day} tháng ${month}${leap ? " nhuận" : ""} năm ${name} (${year})`
    : `Day ${day} of ${leap ? "leap " : ""}month ${month}, ${name} year (${year})`;
}
