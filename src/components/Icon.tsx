const icons = {
  grid: "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z",
  lotus: "M12 5c3 3 3 8 0 11-3-3-3-8 0-11ZM3 10c5 0 8 2 9 6-5 1-8-1-9-6Zm18 0c-5 0-8 2-9 6 5 1 8-1 9-6ZM6 20h12",
  home: "M3 11 12 4l9 7M6 10v10h12V10M10 20v-6h4v6",
  flame: "M12 3c3 4 4 6 2 8s-5 0-4-3l2-5ZM5 15h14c-1 4-4 6-7 6s-6-2-7-6Z",
  beads: "M12 3a9 9 0 1 0 .1 0ZM12 8a4 4 0 1 0 .1 0Z",
  bell: "M6 17c1-2 1-4 1-7a5 5 0 0 1 10 0c0 3 0 5 1 7H6Zm4 3h4M12 3v2",
  sit: "M12 4a2.5 2.5 0 1 0 .1 0ZM8 17c0-5 1-7 4-7s4 2 4 7M4 20c3-4 13-4 16 0H4Z",
  book: "M3 5c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2V5Zm9 2v13",
  people: "M12 4a3 3 0 1 0 .1 0ZM6 9a2 2 0 1 0 .1 0Zm12 0a2 2 0 1 0 .1 0ZM7 20c0-9 10-9 10 0H7Zm-4-2c0-3 2-5 4-4m14 4c0-3-2-5-4-4",
  jewels: "M12 3l3 4-3 4-3-4 3-4ZM6 12l3 4-3 4-3-4 3-4Zm12 0 3 4-3 4-3-4 3-4Z",
  scroll: "M6 4h12v16H6V4Zm-2 0h16M4 20h16M9 8h6M9 12h6M9 16h4",
  leaf: "M12 21v-6M12 15C4 14 4 7 12 3c8 4 8 11 0 12Z",
  heart: "M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11Z",
  mail: "M3 6h18v12H3V6Zm0 1 9 7 9-7",
  search: "M10.5 4a6.5 6.5 0 1 0 .1 0ZM15.5 15.5 21 21",
  user: "M12 4a4 4 0 1 0 .1 0ZM4 21c0-10 16-10 16 0",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  share: "M12 15V4m0 0L8 8m4-4 4 4M5 12v7h14v-7",
  copy: "M9 9h11v11H9V9Zm-4 7V4h11",
  install: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm7 4v8m-4-4h8",
  temple: "M3 9c4 0 7-2 9-5 2 3 5 5 9 5M5 10h14M7 10v10M17 10v10M10 20v-6h4v6M4 20h16",
};
export type IconName = keyof typeof icons;

export default function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={`${className} shrink-0 fill-none stroke-current`}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
