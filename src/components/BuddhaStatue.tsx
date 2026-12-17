import type { Deity } from "@/lib/deities";

/** The painted figures, /public/phat: each on a lotus throne with its halo. Sizes are the files' own. */
const art: Record<Deity, { width: number; height: number }> = {
  "thich-ca": { width: 430, height: 750 },
  "a-di-da": { width: 304, height: 650 },
  "quan-am": { width: 304, height: 650 },
};

/** Always beside the figure's name, so the picture itself is hidden from screen readers. */
export default function BuddhaStatue({ deity, className = "" }: { deity: Deity; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/phat/${deity}.webp`} alt="" {...art[deity]} className={`block object-cover object-top ${className}`} />;
}
