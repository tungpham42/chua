/** Every room of the temple has its own page. "cong", the gate, is the home page of each language. */
export const rooms = [
  "cong",
  "san",
  "chanh-dien",
  "tam-phat",
  "tam-bao",
  "niem-phat",
  "kinh-duong",
  "thien-duong",
  "cau-nguyen",
  "thinh-chuong",
  "thu-vien",
  "luu-but",
  "gioi-thieu",
  "gia-dinh",
] as const;
export type Room = (typeof rooms)[number];

export const roomPath = (lang: string, room: Room) =>
  room === "cong" ? `/${lang}` : `/${lang}/${room}`;
