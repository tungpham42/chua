import { useId } from "react";
import type { Deity } from "@/lib/deities";

// Three original drawings, told apart the way temple statues are: by posture, hand gesture and what is held.

const SKIN = "#f6d9a8";
const LINE = "#8a5a24";
const HAIR = "#1f3a5f";

function Lotus({ y }: { y: number }) {
  const petal = (x: number, h: number, w: number, fill: string) => (
    <path
      key={`${x}-${fill}`}
      d={`M${x} ${y + 26} C${x - w} ${y + 18} ${x - w * 0.6} ${y + 26 - h} ${x} ${y + 24 - h} C${x + w * 0.6} ${y + 26 - h} ${x + w} ${y + 18} ${x} ${y + 26}Z`}
      fill={fill}
      stroke="#9c5266"
      strokeWidth=".8"
    />
  );
  return (
    <g>
      {[46, 73, 100, 127, 154].map((x) => petal(x, 30, 17, "#d98a9c"))}
      {[59, 86, 114, 141].map((x) => petal(x, 22, 17, "#f3bcc4"))}
      <rect x="34" y={y + 25} width="132" height="7" rx="3.5" fill="#c9974f" />
    </g>
  );
}

/** A serene face with half-closed eyes and long earlobes, centred on (100, cy). */
function Face({ cy }: { cy: number }) {
  return (
    <g stroke={LINE} strokeWidth="1.1" strokeLinecap="round" fill="none">
      {[-1, 1].map((s) => (
        <path
          key={s}
          d={`M${100 + s * 17} ${cy - 5} q${s * 7} 1 ${s * 4} 17 q${-s * 1} 7 ${-s * 5} 3 z`}
          fill={SKIN}
        />
      ))}
      <ellipse cx="100" cy={cy} rx="18" ry="21" fill={SKIN} />
      <path d={`M87 ${cy - 6}q5-4 10 0M103 ${cy - 6}q5-4 10 0`} />
      <path d={`M88 ${cy}q4 3 8 0M104 ${cy}q4 3 8 0`} />
      <path d={`M100 ${cy - 3}v8q-1 2-4 1.500`} />
      <path d={`M93 ${cy + 11}q7 5 14 0`} stroke="#a5452f" strokeWidth="1.6" />
      <circle cx="100" cy={cy - 10} r="1.6" fill="#b23a2a" stroke="none" />
    </g>
  );
}

/** Tight blue curls and the raised crown of a Buddha. */
function Curls({ cy }: { cy: number }) {
  return (
    <g fill={HAIR} stroke="#47679a" strokeWidth=".6">
      <circle cx="100" cy={cy - 26} r="9" />
      <path
        d={`M81 ${cy - 4} C78 ${cy - 30} 122 ${cy - 30} 119 ${cy - 4} C114 ${cy - 19} 86 ${cy - 19} 81 ${cy - 4}Z`}
      />
      {[
        [-13, -15],
        [-7, -18.5],
        [0, -20],
        [7, -18.5],
        [13, -15],
        [-4, -27],
        [3, -30],
        [5, -24],
      ].map(([dx, dy]) => (
        <circle key={`${dx},${dy}`} cx={100 + dx} cy={cy + dy} r="2.6" />
      ))}
      <circle cx="100" cy={cy - 37} r="2.8" fill="#f4c781" stroke="none" />
    </g>
  );
}

function Hand({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${angle})`}
      fill={SKIN}
      stroke={LINE}
      strokeWidth="1"
    >
      <path
        d="M-6-8 C-8 2-7 9-5 14 q1 3 2.500 0 v-5 v8 q1.500 3 3 0 v-8 v7 q1.500 3 3 0 v-9 v6 q1.500 2.500 2.500-.500 C8 5 8-2 5-8Z"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Seated cross-legged, right hand touching the earth: the moment of awakening. */
function ThichCa() {
  return (
    <g>
      <Lotus y={216} />
      {/* lifted so the figure sits on the petals instead of covering them */}
      <g transform="translate(0 -16)">
        <g stroke="#8f4a16" strokeWidth="1.3" strokeLinejoin="round">
          <path
            d="M34 232 C30 208 58 190 100 192 C142 190 170 208 166 232 C140 240 60 240 34 232Z"
            fill="#d98a2b"
          />
          <path
            d="M68 116 C78 106 122 106 132 116 C150 128 152 172 146 204 C120 214 80 214 54 204 C48 172 50 128 68 116Z"
            fill="#e9a63a"
          />
          {/* right shoulder left bare */}
          <path
            d="M68 116 C76 110 86 108 90 110 L76 150 C70 158 60 156 56 152 C57 136 60 122 68 116Z"
            fill={SKIN}
          />
          <path d="M112 109 C102 140 80 162 56 170" fill="none" />
          <path
            d="M128 118 C122 150 100 180 66 194M138 150 C130 172 112 190 90 200"
            fill="none"
            strokeOpacity=".6"
          />
          <path
            d="M62 214 C84 232 126 226 150 206M50 226 C80 214 108 214 132 232"
            fill="none"
          />
          {/* right arm reaching down over the knee */}
          <path
            d="M60 134 C46 152 44 180 50 204 L64 204 C62 184 66 166 74 152Z"
            fill={SKIN}
            stroke={LINE}
          />
          {/* left arm resting in the lap */}
          <path
            d="M140 134 C154 156 150 184 118 192 L112 180 C132 176 136 162 128 148Z"
            fill="#e9a63a"
          />
        </g>
        <Hand x={57} y={211} />
        <path
          d="M84 184 q14-8 34-4 q2 8-8 10 q-16 4-26-6Z"
          fill={SKIN}
          stroke={LINE}
        />
        <rect x="92" y="94" width="16" height="17" fill={SKIN} />
        <Face cy={80} />
        <Curls cy={80} />
      </g>
    </g>
  );
}

/** Standing to welcome: right hand reaching down, left hand holding a lotus. */
function ADiDa() {
  return (
    <g>
      <Lotus y={220} />
      <g fill={SKIN} stroke={LINE}>
        <ellipse cx="88" cy="244" rx="9" ry="4" />
        <ellipse cx="112" cy="244" rx="9" ry="4" />
      </g>
      <g stroke="#7a1f1c" strokeWidth="1.3" strokeLinejoin="round">
        <path
          d="M74 98 C84 90 116 90 126 98 C142 114 136 180 134 240 C114 246 86 246 66 240 C64 180 58 114 74 98Z"
          fill="#b8402f"
        />
        <path d="M86 94 L100 134 L114 94Z" fill={SKIN} />
        <path
          d="M80 96 C92 140 112 150 132 148M100 134 C96 170 98 210 96 243M78 160 C80 190 78 220 76 242M120 165 C124 195 122 222 122 242"
          fill="none"
          stroke="#f4c781"
        />
        {/* right arm, lowered to lead beings upward */}
        <path
          d="M76 100 C58 118 52 144 52 164 L68 166 C68 148 74 134 84 124Z"
          fill="#c9543c"
        />
        {/* left arm, bent at the chest */}
        <path
          d="M124 100 C142 118 146 140 138 156 C128 164 112 152 108 142 L116 132 C122 140 126 140 128 136 C126 122 122 114 116 110Z"
          fill="#c9543c"
        />
      </g>
      <Hand x={60} y={173} />
      <path
        d="M112 134 C110 126 104 124 100 128 L104 142 C108 146 114 144 116 140Z"
        fill={SKIN}
        stroke={LINE}
      />
      <g fill="#f3bcc4" stroke="#9c5266" strokeWidth=".9">
        <path
          d="M107 132 q-2-10 0-16"
          fill="none"
          stroke="#3f7d5e"
          strokeWidth="2"
        />
        <path d="M107 118 q-13-2-12-13 q8 1 12 13Z" />
        <path d="M107 118 q13-2 12-13 q-8 1-12 13Z" />
        <path d="M107 118 q-9-10 0-20 q9 10 0 20Z" />
      </g>
      <rect x="92" y="76" width="16" height="18" fill={SKIN} />
      <path
        d="M92 108h16M96 104v8M104 104v8"
        stroke="#f4c781"
        strokeWidth="1.5"
      />
      <Face cy={62} />
      <Curls cy={62} />
    </g>
  );
}

/** White-robed and veiled, with the vase of pure water and a willow branch. */
function QuanAm() {
  return (
    <g>
      <Lotus y={220} />
      <g stroke="#7f9a9c" strokeWidth="1.3" strokeLinejoin="round">
        {/* veil */}
        <path
          d="M100 28 C66 28 70 70 68 92 C66 116 54 132 52 160 C66 150 74 132 80 114 L120 114 C126 132 134 150 148 160 C146 132 134 116 132 92 C130 70 134 28 100 28Z"
          fill="#dbe8e6"
        />
        <path
          d="M78 102 C88 94 112 94 122 102 C138 130 134 190 142 240 C118 248 82 248 58 240 C66 190 62 130 78 102Z"
          fill="#f8f6ef"
        />
        <path d="M84 102 Q100 130 116 102" fill={SKIN} />
        <path
          d="M100 160 C98 190 102 220 98 244M82 164 C82 196 76 222 72 241M118 164 C120 196 126 220 128 242M80 154 Q100 164 120 154"
          fill="none"
        />
        <path
          d="M80 110 C62 128 60 150 72 162 C82 168 92 156 96 144 L86 136 C82 144 78 142 78 138 C80 126 84 118 90 114Z"
          fill="#f8f6ef"
        />
        <path
          d="M120 110 C138 128 140 150 128 162 C118 168 108 160 104 150 L114 142 C118 148 122 144 122 138 C120 126 116 118 110 114Z"
          fill="#f8f6ef"
        />
      </g>
      {/* willow branch, held in the right hand */}
      <g stroke="#6fae8c" strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M86 140 C76 118 62 104 46 108 M68 110 C56 112 48 124 46 138 M58 108 C50 112 40 122 38 132" />
        {[
          [46, 118],
          [48, 128],
          [46, 136],
          [40, 120],
          [39, 130],
          [52, 112],
          [62, 114],
        ].map(([x, y]) => (
          <path key={`${x},${y}`} d={`M${x} ${y}q-5 3-5 9`} />
        ))}
      </g>
      <path d="M84 134 q10-4 14 6 q-4 10-14 4Z" fill={SKIN} stroke={LINE} />
      {/* vase of pure water */}
      <path
        d="M110 118 h10 l-2 5 v6 c10 6 10 24-1 28 h-6 c-11-4-11-22-1-28 v-6Z"
        fill="#8fc7c2"
        stroke="#3d7776"
        strokeWidth="1.2"
      />
      <path
        d="M106 140 q9 5 18 0"
        fill="none"
        stroke="#f4c781"
        strokeWidth="1.5"
      />
      <path d="M102 150 q14-6 22 4 q-8 8-20 4Z" fill={SKIN} stroke={LINE} />
      <rect x="93" y="80" width="14" height="20" fill={SKIN} />
      <Face cy={66} />
      <path d="M81 64 C80 36 120 36 119 64 C112 44 88 44 81 64Z" fill={HAIR} />
      {/* crown with the small figure of Amitabha */}
      <path
        d="M84 46 L88 34 L94 42 L100 24 L106 42 L112 34 L116 46 Q100 38 84 46Z"
        fill="#f4c781"
        stroke={LINE}
      />
      <circle cx="100" cy="37" r="2.6" fill="#b8402f" />
    </g>
  );
}

const figures = { "thich-ca": ThichCa, "a-di-da": ADiDa, "quan-am": QuanAm };
const halo = { "thich-ca": 66, "a-di-da": 64, "quan-am": 68 };

export default function BuddhaStatue({
  deity,
  className,
}: {
  deity: Deity;
  className?: string;
}) {
  const Figure = figures[deity];
  const id = useId();
  return (
    <svg viewBox="0 0 200 256" aria-hidden className={className}>
      <defs>
        <radialGradient id={id}>
          <stop offset="55%" stopColor="#f4c781" stopOpacity=".38" />
          <stop offset="100%" stopColor="#f4c781" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy={halo[deity] + 30} r="98" fill={`url(#${id})`} />
      <circle
        cx="100"
        cy={halo[deity]}
        r="46"
        fill="#f4c781"
        fillOpacity=".12"
        stroke="#f4c781"
        strokeWidth="1.5"
      />
      <circle
        cx="100"
        cy={halo[deity]}
        r="39"
        fill="none"
        stroke="#f4c781"
        strokeOpacity=".5"
        strokeDasharray="2 6"
      />
      <Figure />
    </svg>
  );
}
