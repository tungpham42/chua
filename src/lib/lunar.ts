// Vietnamese lunar calendar (UTC+7), after Hồ Ngọc Đức's algorithm.
// Family records from before 1968, or from the South before 1975, may follow a UTC+8 calendar and differ
// from these results, so a converted date is a suggestion that the admin can correct.

export type LunarDate = { day: number; month: number; year: number; leap: boolean };

export const MIN_YEAR = 1800;
export const MAX_YEAR = 2199;
const TZ = 7;
const RAD = Math.PI / 180;
const int = Math.floor;

/** Julian day number of a Gregorian date. */
function julian(day: number, month: number, year: number) {
  const a = int((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + int((153 * m + 2) / 5) + 365 * y + int(y / 4) - int(y / 100) + int(y / 400) - 32045;
}

const toIso = (jd: number) => new Date((jd - 2440588) * 86400000).toISOString().slice(0, 10);

/** The day on which the k-th new moon after January 1900 falls. */
function newMoon(k: number) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  let jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  jd += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * RAD);
  const M = (359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3) * RAD;
  const Mp = (306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3) * RAD;
  const F = (21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3) * RAD;
  const c =
    (0.1734 - 0.000393 * T) * Math.sin(M) + 0.0021 * Math.sin(2 * M) - 0.4068 * Math.sin(Mp) +
    0.0161 * Math.sin(2 * Mp) - 0.0004 * Math.sin(3 * Mp) + 0.0104 * Math.sin(2 * F) -
    0.0051 * Math.sin(M + Mp) - 0.0074 * Math.sin(M - Mp) + 0.0004 * Math.sin(2 * F + M) -
    0.0004 * Math.sin(2 * F - M) - 0.0006 * Math.sin(2 * F + Mp) + 0.001 * Math.sin(2 * F - Mp) +
    0.0005 * Math.sin(2 * Mp + M);
  const dt =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return int(jd + c - dt + 0.5 + TZ / 24);
}

/** Which twelfth of the ecliptic the sun is in at the start of a day. */
function sunSector(jd: number) {
  const T = (jd - 0.5 - TZ / 24 - 2451545) / 36525;
  const T2 = T * T;
  const M = (357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2) * RAD;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const dL =
    (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.00029 * Math.sin(3 * M);
  const L = (((L0 + dL) % 360) + 360) % 360;
  return int(L / 30);
}

/** Start of the 11th lunar month, the one holding the winter solstice. */
function month11(year: number) {
  const k = int((julian(31, 12, year) - 2415021) / 29.530588853);
  const nm = newMoon(k);
  return sunSector(nm) >= 9 ? newMoon(k - 1) : nm;
}

/** How many months after the 11th the leap month comes, in a year of 13 months. */
function leapOffset(a11: number) {
  const k = int((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1;
  let arc = sunSector(newMoon(k + i));
  let last: number;
  do {
    last = arc;
    arc = sunSector(newMoon(k + ++i));
  } while (arc !== last && i < 14);
  return i - 1;
}

/** Reads "YYYY-MM-DD", refusing dates that do not exist or are out of range. */
export function parseSolar(iso: unknown) {
  const m = typeof iso === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [year, month, day] = [+m[1], +m[2], +m[3]];
  if (year < MIN_YEAR || year > MAX_YEAR || toIso(julian(day, month, year)) !== iso) return null;
  return { day, month, year };
}

export function solarToLunar(iso: string): LunarDate | null {
  const s = parseSolar(iso);
  if (!s) return null;
  const jd = julian(s.day, s.month, s.year);
  let k = int((jd - 2415021.076998695) / 29.530588853) + 1;
  let start = newMoon(k);
  while (start > jd) start = newMoon(--k);
  let a11 = month11(s.year);
  let b11 = a11;
  let year: number;
  if (a11 >= start) {
    year = s.year;
    a11 = month11(s.year - 1);
  } else {
    year = s.year + 1;
    b11 = month11(s.year + 1);
  }
  const diff = int((start - a11) / 29);
  let month = diff + 11;
  let leap = false;
  if (b11 - a11 > 365) {
    const offset = leapOffset(a11);
    if (diff >= offset) {
      month = diff + 10;
      leap = diff === offset;
    }
  }
  if (month > 12) month -= 12;
  if (month >= 11 && diff < 4) year -= 1;
  return { day: jd - start + 1, month, year, leap };
}

/** Returns "YYYY-MM-DD", or null if that lunar date does not exist. */
export function lunarToSolar({ day, month, year, leap }: LunarDate): string | null {
  if (![day, month, year].every(Number.isInteger)) return null;
  if (day < 1 || day > 30 || month < 1 || month > 12 || year < MIN_YEAR - 1 || year > MAX_YEAR) return null;
  const a11 = month11(month < 11 ? year - 1 : year);
  const b11 = month11(month < 11 ? year : year + 1);
  const k = int(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = month - 11;
  if (off < 0) off += 12;
  if (b11 - a11 > 365) {
    const leapOff = leapOffset(a11);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) leapMonth += 12;
    if (leap && month !== leapMonth) return null;
    if (leap || off >= leapOff) off += 1;
  } else if (leap) return null;
  const start = newMoon(k + off);
  if (day > newMoon(k + off + 1) - start) return null;
  return toIso(start + day - 1);
}

/** Today in Vietnam, as "YYYY-MM-DD". */
export const todayInVietnam = () => new Date(Date.now() + TZ * 3600000).toISOString().slice(0, 10);

/**
 * The next death anniversary (giỗ) on or after today, as a solar date. It is kept in the regular month
 * even if the death fell in a leap month, and on the 29th in years when that month has no 30th.
 */
export function nextAnniversary(death: LunarDate, today = todayInVietnam()) {
  const from = solarToLunar(today);
  if (!from) return null;
  for (let year = from.year; year <= from.year + 2; year++) {
    const base = { month: death.month, year, leap: false };
    const date = lunarToSolar({ ...base, day: death.day }) ?? lunarToSolar({ ...base, day: 29 });
    if (date && date >= today) return date;
  }
  return null;
}
