/** What the browser and the server share about the courtyard. */

/** A Pusher presence channel: its member list is exactly who is in the courtyard now. */
export const COURTYARD_CHANNEL = "presence-courtyard";
export const MOVE_EVENT = "move";
/** A member changed gender, and with it perhaps their name. */
export const PROFILE_EVENT = "profile";

/** A place on the courtyard grounds: u runs left to right, v from the far edge to the near one, both 0 to 1. */
export type Spot = { u: number; v: number };
/** A spot and when its owner chose it, so that a late message never overrides a newer one. */
export type Move = Spot & { at: number };

export const clampSpot = ({ u, v }: Spot): Spot => ({
  u: Math.min(0.98, Math.max(0.02, u)),
  v: Math.min(1, Math.max(0, v)),
});

// The bank of Buddhist names: two words, a first from one list and a last from another, kept apart for men
// and women: a visitor says which, and picks a name from that list or is given one. To add words, extend a list; names already
// given to visitors do not change (see usernames.ts).
const words = (list: string) => list.split(" ");

export const nameBank = {
  male: {
    first: words(
      "Ngộ Minh Huệ Thiện Trí Tâm Đức Tánh Hải Thanh Trừng Thật Tế Đại Nguyên Quang Phước Bảo Tịnh Như Hòa An Kiến Chứng Giác Tổ Đạo Pháp Chánh Chân Chơn Viên Thông Quảng Nhuận Bổn Từ Phong Hoằng Viễn Hạnh Giải Siêu Đạt Linh Phổ Tường Khai Định Vĩnh",
    ),
    last: words(
      "Huy Minh Đức An Thành Phúc Tâm Trí Bảo Dũng Lâm Quang Khôi Nam Hòa Tín Nghĩa Kiệt Tuấn Việt Nhân Nhật Gia Tài Khánh Khang Phong Sơn Hải Long Vũ Quân Kiên Cường Thịnh Đạt Tùng Lộc Hưng Nguyên Bình Tường Vinh Thiện Quý Đăng Phú Toàn Thắng Trung",
    ),
  },
  female: {
    first: words(
      "Giác Diệu Huệ Tịnh Tâm Tuệ Thiện Minh An Ngọc Thanh Nhã Bảo Pháp Chánh Phương Tánh Đại Tế Tường Trừng Nguyên Bổn Hoằng Viễn Diễm Chân Chơn Như Liên Hạnh Từ Phúc Quảng Viên Phổ Nhuận Hòa Hải Thảo Kim Trúc Vân Quỳnh Hương Nguyệt Nhẫn Di Xuân",
    ),
    last: words(
      "Yến Anh Linh Châu Ngọc Mai Lan Hương Hoa Hạnh An Tâm Minh Hà Thu Xuân Vân Quỳnh Trúc Diễm Thúy Huyền Như Lệ Thư Chi Hân Nhi Vy My Trâm Đào Dung Oanh Phương Thảo Ngân Khanh Tiên Tuyết Nhung Loan Hiền Nghi Uyên Giao Ái Tường Diệu Thiên",
    ),
  },
};

export type Gender = keyof typeof nameBank;
export const isGender = (value: unknown): value is Gender =>
  value === "male" || value === "female";

/** A visitor's name and gender. changedAt is set once they have switched, so that an older copy never wins. */
export type Profile = { name: string; gender?: Gender; changedAt?: number };

/** Pairs that read as an everyday word or a title rather than a name. Add to this list after review. */
const excluded = new Set([
  "An Toàn",
  "Đại Gia",
  "Đại Tiên",
  "Siêu Nhân",
  "Thông Gia",
]);

/** Every name on offer for one gender, once each: no doubled word ("Minh Minh"), and no excluded pair. */
const namesFrom = ({ first, last }: (typeof nameBank)[Gender]) =>
  [
    ...new Set(
      first.flatMap((a) => last.filter((b) => b !== a).map((b) => `${a} ${b}`)),
    ),
  ].filter((name) => !excluded.has(name));

export const buddhistNames: Record<Gender, string[]> = {
  male: namesFrom(nameBank.male),
  female: namesFrom(nameBank.female),
};

/** FNV-1a: a small, stable number from a Firebase uid. */
export function hashUid(uid: string) {
  let h = 2166136261;
  for (let i = 0; i < uid.length; i++)
    h = Math.imul(h ^ uid.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** How many names are tried before a number is added. */
const TRIES = 50;

/**
 * The names to try for a visitor, in order; they follow from the uid and gender. Used when the visitor has not picked one.
 * The first TRIES are two words. After those come numbered ones ("Minh An 2"), so the supply never runs out.
 */
export function nameCandidate(uid: string, gender: Gender, attempt: number) {
  const names = buddhistNames[gender];
  const name = names[hashUid(`${uid}:${attempt}`) % names.length];
  const round = Math.floor(attempt / TRIES);
  return round ? `${name} ${round + 1}` : name;
}

/** Where a visitor first appears: somewhere near the foot of the stone path. */
export function spawnFor(uid: string): Spot {
  const h = hashUid(uid);
  return {
    u: 0.15 + ((h % 1000) / 1000) * 0.7,
    v: 0.55 + (((h >>> 10) % 1000) / 1000) * 0.35,
  };
}
