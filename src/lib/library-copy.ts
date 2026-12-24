import type { BookGroup, Lang, Level } from "./books";

/**
 * Reading guidance and labels for the library room. It lives here (not in the
 * dictionary) so the room works without touching `src/i18n/dictionaries.ts`,
 * the same way ThreeJewels does. Move it there later if you want every string
 * in one place.
 */
export interface LibraryCopy {
  eyebrow: string;
  /** The painting of the library and its alt text, one per language (the sign is part of the painting). */
  hero: { art: string; alt: string; browse: string };
  stats: { books: string; shelves: string; lines: string; read: string };
  search: { label: string; placeholder: string; empty: string };
  kind: { verse: string; name: string; jewel: string; book: string };
  shelf: Record<BookGroup, string>;
  filters: { all: string; temple: string; label: string };
  level: Record<Level, string>;
  page: {
    book: string; about: string; chant: string; verse: string; read: string; unread: string; prev: string; next: string;
    by: string; summary: string; ideas: string; tryToday: string; markRead: string; markUnread: string; disclaimer: string;
  };
  pdf: {
    read: string; download: string; checking: string; missing: string; loading: string; error: string; retry: string;
    close: string; page: string; prev: string; next: string; zoomIn: string; zoomOut: string; fit: string;
    paper: string; papers: Record<"lamp" | "sepia" | "night", string>;
  };
  daily: { eyebrow: string; open: string; lede: string };
  path: { title: string; lede: string; stages: Record<"begin" | "practice" | "deepen", { title: string; body: string }> };
  ritual: { title: string; lede: string; steps: readonly { title: string; body: string }[] };
  words: { title: string; items: readonly { term: string; body: string }[] };
  tip: string;
}

export const LIBRARY_COPY: Record<Lang, LibraryCopy> = {
  vi: {
    eyebrow: "Góc đọc ấm đèn của chùa",
    hero: {
      art: "/art/thu-vien-hall.webp",
      alt: "Thư viện chùa Bodhisara: mái ngói cong phủ những giá sách gỗ đầy kinh sách quanh bàn đọc, bức tranh Đức Phật tỏa ánh vàng, đèn lồng ấm áp giữa hoa sen và hoa đào",
      browse: "Xem kệ sách",
    },
    stats: { books: "Quyển sách", shelves: "Tầng kệ", lines: "Ý chính", read: "Bạn đã đọc" },
    search: { label: "Tìm sách trên kệ", placeholder: "Tìm kinh, tác giả hoặc chủ đề…", empty: "Không có quyển nào phù hợp. Thử một từ khác nhé." },
    kind: { verse: "Bài kệ", name: "Danh hiệu", jewel: "Tam Bảo", book: "Sách" },
    shelf: { sutra: "Kinh điển", intro: "Nhập môn", practice: "Thiền & thực hành", world: "Góc nhìn thế giới" },
    filters: { all: "Tất cả", temple: "Của chùa", label: "Lọc theo kệ" },
    level: { starter: "Dễ bắt đầu", steady: "Đọc đều tay", deep: "Đi sâu" },
    page: {
      book: "Quyển", about: "Giới thiệu", chant: "Câu niệm", verse: "Câu", read: "Đã đọc", unread: "Chưa đọc", prev: "Quyển trước", next: "Quyển sau",
      by: "Tác giả / nguồn", summary: "Về quyển sách", ideas: "Ba ý chính", tryToday: "Thử hôm nay", markRead: "Đánh dấu đã đọc", markUnread: "Bỏ đánh dấu",
      disclaimer: "Lời giới thiệu do chùa soạn bằng lời riêng, không thay cho bản gốc. Hãy tìm đọc quyển sách thật.",
    },
    pdf: {
      read: "Đọc sách", download: "Tải PDF", checking: "Đang tìm bản PDF…", missing: "Quyển này chưa có bản PDF.",
      loading: "Đang thắp đèn mở sách…", error: "Chưa mở được sách. Hãy kiểm tra mạng rồi thử lại, hoặc tải PDF về.", retry: "Thử lại",
      close: "Đóng sách", page: "Trang", prev: "Trang trước", next: "Trang sau", zoomIn: "Phóng to", zoomOut: "Thu nhỏ", fit: "Vừa khung",
      paper: "Màu giấy", papers: { lamp: "Giấy ngà", sepia: "Giấy cũ", night: "Ban đêm" },
    },
    daily: { eyebrow: "Sách hôm nay", open: "Mở quyển này", lede: "Mỗi ngày một quyển được thắp đèn trên kệ." },
    path: {
      title: "Lối đọc nhẹ nhàng",
      lede: "Nếu chưa biết bắt đầu từ đâu, hãy đi theo ba chặng này, từng quyển một.",
      stages: {
        begin: { title: "Khởi đầu", body: "Làm quen với Đức Phật và những điều Ngài dạy." },
        practice: { title: "Bước vào thực hành", body: "Đưa lời dạy vào hơi thở và bước chân." },
        deepen: { title: "Đi sâu hơn", body: "Khi đã quen, mở những bản kinh cô đọng." },
      },
    },
    ritual: {
      title: "Đọc sách trong chùa",
      lede: "Bốn bước nhỏ để một trang sách trở thành một khoảnh khắc yên tĩnh.",
      steps: [
        { title: "Lắng lòng", body: "Rửa tay, tắt thông báo và để những lo toan nằm lại ngoài cửa." },
        { title: "Ngồi thẳng", body: "Giữ lưng thẳng, vai thả lỏng, hít vào một hơi dài trước khi mở sách." },
        { title: "Đọc khe khẽ", body: "Đọc chậm thành tiếng nhẹ, để từng chữ có thời gian lắng xuống." },
        { title: "Hồi hướng", body: "Khép sách lại và gửi lời mong cho mọi người cùng được bình an." },
      ],
    },
    words: {
      title: "Vài từ trên kệ sách",
      items: [
        { term: "Kệ", body: "Bài thơ ngắn, cô đọng một ý dạy để dễ nhớ, dễ ngâm." },
        { term: "Danh hiệu", body: "Tên gọi của một vị Phật hay Bồ Tát, được niệm lên để nhiếp tâm." },
        { term: "Tam Bảo", body: "Phật, Pháp, Tăng: ba chỗ nương tựa của người học Phật." },
        { term: "Hồi hướng", body: "Chia sẻ phước lành của việc tu học cho tất cả chúng sinh." },
      ],
    },
    tip: "Gợi ý: chọn một quyển ngắn mỗi ngày, đọc ba lần. Ít mà đều thường nhẹ nhàng hơn nhiều mà vội.",
  },
  en: {
    eyebrow: "The temple's lamp-lit reading nook",
    hero: {
      art: "/art/thu-vien-hall-en.webp",
      alt: "The Bodhisara temple library: a curved tiled roof over wooden shelves of sutras around a reading desk, a golden painting of the Buddha, and glowing lanterns among lotus flowers and cherry blossoms",
      browse: "Browse the shelves",
    },
    stats: { books: "Books", shelves: "Shelves", lines: "Key ideas", read: "You have read" },
    search: { label: "Search the shelves", placeholder: "Find a sutra, author or theme…", empty: "No book matches that. Try another word." },
    kind: { verse: "Verses", name: "Holy name", jewel: "Three Jewels", book: "Book" },
    shelf: { sutra: "The Sutras", intro: "Starting out", practice: "Meditation & practice", world: "Voices from the wider world" },
    filters: { all: "All", temple: "Temple texts", label: "Filter by shelf" },
    level: { starter: "Easy start", steady: "Steady read", deep: "Deep dive" },
    page: {
      book: "Book", about: "About", chant: "To chant", verse: "Line", read: "Read", unread: "Unread", prev: "Previous book", next: "Next book",
      by: "Author / source", summary: "About the book", ideas: "Three key ideas", tryToday: "Try today", markRead: "Mark as read", markUnread: "Unmark",
      disclaimer: "These notes are the temple's own words and are no substitute for the book itself. Please seek out the real text.",
    },
    pdf: {
      read: "Read the book", download: "Download PDF", checking: "Looking for the PDF…", missing: "This book has no PDF yet.",
      loading: "Lighting the lamp…", error: "The book did not open. Check your connection and try again, or download the PDF.", retry: "Try again",
      close: "Close book", page: "Page", prev: "Previous page", next: "Next page", zoomIn: "Zoom in", zoomOut: "Zoom out", fit: "Fit to screen",
      paper: "Paper colour", papers: { lamp: "Ivory paper", sepia: "Old paper", night: "Night" },
    },
    daily: { eyebrow: "Book of the day", open: "Open this book", lede: "One book is lit on the shelf each day." },
    path: {
      title: "A gentle reading path",
      lede: "If you're not sure where to begin, follow these three stages, one book at a time.",
      stages: {
        begin: { title: "Begin", body: "Meet the Buddha and what he taught." },
        practice: { title: "Start practicing", body: "Bring the teaching into breath and footsteps." },
        deepen: { title: "Go deeper", body: "Once settled, open the most distilled sutras." },
      },
    },
    ritual: {
      title: "Reading in the temple",
      lede: "Four small steps that turn a page into a quiet moment.",
      steps: [
        { title: "Settle", body: "Wash your hands, silence notifications and leave the day's worries at the door." },
        { title: "Sit tall", body: "Straighten your back, soften your shoulders and take one long breath before opening the book." },
        { title: "Read softly", body: "Read slowly in a gentle voice, giving every word time to land." },
        { title: "Dedicate", body: "Close the book and wish that everyone may be at peace." },
      ],
    },
    words: {
      title: "A few words on the shelf",
      items: [
        { term: "Verse", body: "A short poem that packs one teaching into a line that is easy to remember and recite." },
        { term: "Holy name", body: "The name of a Buddha or Bodhisattva, recited to gather the mind." },
        { term: "Three Jewels", body: "Buddha, Dharma and Sangha: the three refuges of a Buddhist practitioner." },
        { term: "Dedication", body: "Sharing the merit of your practice with all beings." },
      ],
    },
    tip: "Tip: pick one short book a day and read it three times. A little, often, is gentler than a lot, rushed.",
  },
};
