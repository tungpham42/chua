/** Longest name a visitor may leave with a prayer or reflection. */
export const NAME_MAX_LENGTH = 60;

/** Trims a visitor's optional name and drops control characters. Returns "" when there is none. */
export function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, NAME_MAX_LENGTH)
    .trim();
}
