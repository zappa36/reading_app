// The word card pictures first needed at stops 3 to 5 (the waterfall, the rope
// bridge and the cave), as drawings for a 200×200 picture, in the style of the
// approved samples.

import type { PictureId } from "@/lib/card-pictures";
import type { Drawing } from "./index";
import {
  Cloud,
  Drop,
  Flocke,
  FlockeBody,
  Flower,
  GlowWorm,
  Hill,
  Leaf,
  Owl,
  RopeBridge,
  Shadow,
  Snowflake,
  Sparkle,
  Stone,
  Sun,
} from "./parts";

const SKY = "#E3F0FA";
const WARM = "#FBEFD9";
const NIGHT = "#2E3D73";
const BRANCH = "#8A6A47";
const ROPE = "#C89B5E";

/** A five-pointed star. */
function Star({ x, y, r, fill = "#FFD84D" }: { x: number; y: number; r: number; fill?: string }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 === 0 ? r : r * 0.45;
    return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  }).join(" ");
  return <polygon points={points} fill={fill} strokeLinejoin="round" />;
}

/** An acorn; (x, y) is its middle. */
function Nut({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <ellipse cx="0" cy="4" rx="11" ry="13" fill="#B5783F" />
      <ellipse cx="-4" cy="6" rx="2.5" ry="5" fill="#D29A60" />
      <path d="M-12 -2 Q0 -17 12 -2 Q0 2 -12 -2 Z" fill="#6B4424" />
      <path d="M0 -10 L1.5 -16" stroke="#6B4424" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/** The end of a log, seen from the front. */
function LogEnd({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="20" fill="#8A6A47" />
      <circle r="16" fill="#D9A86A" />
      <circle r="11" fill="none" stroke="#B07B45" strokeWidth="2" />
      <circle r="5.5" fill="none" stroke="#B07B45" strokeWidth="2" />
      <circle r="1.5" fill="#B07B45" />
    </g>
  );
}

/** Glowing dots in rows, for the numbers. */
function Dots({ at, r = 7 }: { at: [number, number][]; r?: number }) {
  return (
    <g>
      {at.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r * 1.9} fill="#FFF3A0" opacity="0.3" />
          <circle cx={x} cy={y} r={r} fill="#FFE14D" />
        </g>
      ))}
    </g>
  );
}

function BigNumber({ text }: { text: string }) {
  return (
    <text x="100" y="74" textAnchor="middle" fontSize="58" fontWeight="700" fill="#FFF3C4" style={{ fontFamily: "var(--display)" }}>
      {text}
    </text>
  );
}

function Note({ x, y, angle = 0, fill = "#3A57D6" }: { x: number; y: number; angle?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <ellipse cx="0" cy="0" rx="9" ry="7" transform="rotate(-20)" fill={fill} />
      <path d="M8 -2 L8 -40 Q20 -34 22 -22" stroke={fill} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

// Stop 3: the waterfall.

const wasser: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M0 150 Q100 138 200 150 L200 200 L0 200 Z" fill="#E6D3B3" />
    <Shadow x={100} y={162} rx={40} ry={5} />
    <path d="M67 84 L133 84 L127 156 Q100 164 73 156 Z" fill="#6FB6E8" opacity="0.9" />
    <ellipse cx="100" cy="84" rx="33" ry="5" fill="#9FD0F0" />
    <path d="M62 46 L138 46 L127 156 Q100 164 73 156 Z" fill="#FFFFFF" opacity="0.35" stroke="#AFC0D6" strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="100" cy="46" rx="38" ry="6" fill="none" stroke="#AFC0D6" strokeWidth="3" />
    <path d="M76 60 L80 146" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
  </g>
);

const holz: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={166} line={null} />
    <Shadow x={100} y={172} rx={70} ry={6} />
    <LogEnd x={58} y={150} />
    <LogEnd x={100} y={150} />
    <LogEnd x={142} y={150} />
    <LogEnd x={79} y={114} />
    <LogEnd x={121} y={114} />
    <LogEnd x={100} y={78} />
  </g>
);

const nuss: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={166} line={null} />
    <Shadow x={100} y={170} rx={66} ry={6} />
    {(
      [
        [52, 154, -10], [78, 156, 8], [104, 155, -4], [130, 156, 12], [154, 154, -8],
        [64, 130, 6], [90, 130, -12], [116, 130, 6], [142, 131, -6],
        [78, 106, -8], [104, 106, 10], [128, 107, -4],
        [92, 82, 4], [116, 83, -10],
      ] as const
    ).map(([x, y, a], i) => (
      <Nut key={i} x={x} y={y} angle={a} />
    ))}
  </g>
);

const felsen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Cloud x={160} y={36} scale={0.7} />
    <Hill y={170} line={null} />
    <path d="M14 174 L28 108 L66 78 L104 96 L120 174 Z" fill="#A79A88" />
    <path d="M66 78 L104 96 L120 174 L84 174 Z" fill="#958877" />
    <path d="M94 174 L116 92 L156 72 L186 112 L192 174 Z" fill="#9A8D7B" />
    <path d="M156 72 L186 112 L192 174 L160 174 Z" fill="#8A7E6D" />
    <path d="M36 112 L60 92 M122 98 L148 82" stroke="#C5BBAD" strokeWidth="4" strokeLinecap="round" />
    <Stone x={66} y={182} scale={0.6} />
  </g>
);

const spritzen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M0 150 Q100 140 200 150 L200 200 L0 200 Z" fill="#6FB6E8" />
    <path d="M56 152 Q66 108 78 140 Q88 92 100 134 Q112 92 122 140 Q134 108 144 152 Z" fill="#BFE3FA" />
    <path d="M30 172 q14 -6 28 0 M142 176 q14 -6 28 0" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
    <Drop x={100} y={60} scale={1.3} />
    <Drop x={66} y={86} scale={1.1} />
    <Drop x={134} y={84} scale={1.1} />
    <Drop x={80} y={50} scale={0.8} />
    <Drop x={122} y={46} scale={0.8} />
    <Drop x={42} y={112} scale={0.75} />
    <Drop x={158} y={110} scale={0.75} />
  </g>
);

const glitzern: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Sun x={160} y={38} r={16} />
    <path d="M0 96 Q100 86 200 96 L200 200 L0 200 Z" fill="#6FB6E8" />
    <path d="M0 130 Q100 120 200 132 M0 168 Q100 158 200 170" stroke="#8FC7EE" strokeWidth="6" fill="none" />
    <Sparkle x={40} y={128} r={10} fill="#FFFFFF" />
    <Sparkle x={84} y={112} r={6} fill="#FFFFFF" />
    <Sparkle x={124} y={140} r={11} fill="#FFFFFF" />
    <Sparkle x={166} y={118} r={7} fill="#FFFFFF" />
    <Sparkle x={62} y={170} r={8} fill="#FFFFFF" />
    <Sparkle x={146} y={178} r={9} fill="#FFFFFF" />
    <Sparkle x={102} y={168} r={5} fill="#FFFFFF" />
    <Sparkle x={20} y={180} r={5} fill="#FFFFFF" />
  </g>
);

const schauen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={162} line={null} />
    <Shadow x={76} y={160} rx={32} />
    <g transform="rotate(10 76 112)">
      <Owl x={76} y={112} eyes="open" wings="folded" />
    </g>
    <path d="M150 168 a14 12 0 0 1 28 0 Z" fill="#E5484D" />
    <path d="M164 156 L164 168" stroke="#1F2440" strokeWidth="2" />
    <circle cx="157" cy="163" r="2.4" fill="#1F2440" />
    <circle cx="170" cy="162" r="2.4" fill="#1F2440" />
    <circle cx="149" cy="165" r="5" fill="#1F2440" />
    <path d="M118 122 L102 106" stroke="#6B4E33" strokeWidth="7" strokeLinecap="round" />
    <circle cx="134" cy="138" r="21" fill="#DFF0FB" opacity="0.55" stroke="#6B4E33" strokeWidth="5" />
    <path d="M124 128 q6 -5 12 -4" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const geheim: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M30 0 L170 0 L180 200 L20 200 Z" fill="#9A7350" />
    <path d="M48 20 L44 80 M150 30 L156 100 M60 140 L56 190 M146 150 L150 196" stroke="#7A5638" strokeWidth="4" strokeLinecap="round" />
    <path d="M70 182 L70 120 Q70 92 100 92 Q130 92 130 120 L130 182 Z" fill="#6B4424" />
    <path d="M85 98 L85 182 M100 92 L100 182 M115 98 L115 182" stroke="#55361C" strokeWidth="2.5" />
    <circle cx="121" cy="140" r="3.5" fill="#FFC94D" />
    <rect y="178" width="200" height="22" fill="#A9D49A" />
    <g>
      {(
        [
          [64, 100, -30, "#4E9A5B"], [76, 86, 10, "#5FA14C"], [92, 80, -10, "#6DB35A"], [108, 84, 20, "#4E9A5B"],
          [66, 128, -60, "#6DB35A"], [80, 112, 30, "#4E9A5B"], [72, 150, -80, "#5FA14C"], [90, 132, 60, "#6DB35A"],
          [84, 160, -40, "#4E9A5B"], [64, 176, -100, "#6DB35A"], [98, 108, 50, "#5FA14C"],
        ] as const
      ).map(([x, y, a, fill], i) => (
        <ellipse key={i} cx={x} cy={y} rx="16" ry="8" transform={`rotate(${a} ${x} ${y})`} fill={fill} />
      ))}
    </g>
    <path d="M52 92 Q60 140 56 184 M110 76 Q104 96 112 112" stroke="#3F8A4D" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const glatt: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={172} line={null} />
    <path d="M28 176 C30 154 70 146 104 146 C142 146 174 156 176 176 Z" fill="#8E9AAE" />
    <path d="M52 158 Q80 150 108 152 M126 156 Q144 158 156 166" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.9" />
    <Sparkle x={152} y={152} r={6} fill="#FFFFFF" />
    <g transform="rotate(-14 100 112)">
      <FlockeBody x={100} y={108} legs="run" eyes="scared" mouth="scared" />
    </g>
    <path d="M34 140 q10 6 20 2 M150 170 q12 -2 22 4" stroke="#5B6F96" strokeWidth="3" fill="none" strokeLinecap="round" />
    <Drop x={60} y={168} scale={0.4} />
    <Drop x={140} y={140} scale={0.35} />
  </g>
);

const festhalten: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M10 130 h24 M6 148 h20 M14 166 h22" stroke="#B5C4D9" strokeWidth="4" strokeLinecap="round" />
    <Flocke x={140} y={126} scale={2.3} eyes="open" />
    <path d="M104 98 C84 86 58 86 28 96" stroke="#F49AC1" strokeWidth="12" fill="none" strokeLinecap="round" />
    <Owl x={70} y={122} scale={0.66} eyes="worried" wings="raised" />
    <ellipse cx="38" cy="98" rx="7" ry="6" fill="#8F6D45" />
    <ellipse cx="103" cy="98" rx="7" ry="6" fill="#8F6D45" />
  </g>
);

const maehne: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FCEEF3" />
    <path d="M104 74 C70 60 44 80 18 66" stroke="#F7B2D0" strokeWidth="13" fill="none" strokeLinecap="round" />
    <path d="M100 96 C66 88 46 112 14 104" stroke="#F49AC1" strokeWidth="14" fill="none" strokeLinecap="round" />
    <path d="M100 120 C70 118 52 142 20 140" stroke="#E87FAE" strokeWidth="14" fill="none" strokeLinecap="round" />
    <path d="M102 142 C76 146 62 170 34 172" stroke="#F7B2D0" strokeWidth="12" fill="none" strokeLinecap="round" />
    <path d="M108 160 C92 170 84 186 66 194" stroke="#F49AC1" strokeWidth="11" fill="none" strokeLinecap="round" />
    <Flocke x={140} y={126} scale={2.4} eyes="happy" />
  </g>
);

const fluegel: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <path d="M0 168 Q100 156 200 170" stroke={BRANCH} strokeWidth="12" fill="none" strokeLinecap="round" />
    <Owl x={100} y={118} scale={1.05} eyes="happy" wings="spread" />
    <path d="M28 96 l-8 -6 M24 108 l-10 0 M172 96 l8 -6 M176 108 l10 0" stroke="#F2A33A" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const schuetteln: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={166} line={null} />
    <Shadow x={102} y={174} rx={46} ry={5} />
    <FlockeBody x={100} y={130} eyes="closed" />
    <path d="M36 92 q-8 12 0 24 M26 86 q-11 18 0 36 M178 44 q8 10 4 22 M188 36 q12 16 4 34" stroke="#5B6F96" strokeWidth="3" fill="none" strokeLinecap="round" />
    <Drop x={30} y={60} scale={0.6} />
    <Drop x={60} y={30} scale={0.55} />
    <Drop x={176} y={98} scale={0.6} />
    <Drop x={160} y={20} scale={0.5} />
    <Drop x={20} y={140} scale={0.5} />
    <Drop x={186} y={140} scale={0.5} />
  </g>
);

const stern: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <circle cx="106" cy="122" r="44" fill="#FFD84D" opacity="0.1" />
    <Star x={58} y={70} r={26} />
    <Star x={146} y={56} r={20} />
    <Star x={108} y={126} r={32} />
    <Star x={42} y={154} r={15} />
    <Star x={168} y={146} r={17} />
    <circle cx="20" cy="30" r="2" fill="#FFF3C4" />
    <circle cx="186" cy="100" r="2" fill="#FFF3C4" />
  </g>
);

const haengen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <rect x="0" y="14" width="200" height="16" fill={BRANCH} />
    <path d="M100 30 L100 70" stroke={ROPE} strokeWidth="5" />
    <path d="M93 36 h14" stroke={ROPE} strokeWidth="6" strokeLinecap="round" />
    <rect x="91" y="64" width="18" height="12" rx="3" fill="#B13A3E" />
    <path d="M46 132 L154 132 L128 74 L72 74 Z" fill="#E5484D" />
    <path d="M60 116 L140 116" stroke="#F07C80" strokeWidth="4" strokeLinecap="round" />
    <circle cx="100" cy="140" r="13" fill="#FFE38A" />
    <path d="M46 132 L154 132" stroke="#B13A3E" strokeWidth="4" strokeLinecap="round" />
    <Shadow x={100} y={186} rx={40} ry={5} />
  </g>
);

const lang: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EEF5E6" />
    <Hill y={168} fill="#C9E6B8" line={null} />
    <path d="M10 150 C34 116 58 180 86 148 C114 116 134 180 160 148 C172 134 176 118 166 106" stroke="#6DB35A" strokeWidth="18" fill="none" strokeLinecap="round" />
    <path d="M10 150 C34 116 58 180 86 148 C114 116 134 180 160 148 C172 134 176 118 166 106" stroke="#4E9A5B" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="2 12" />
    <ellipse cx="166" cy="98" rx="16" ry="12" fill="#6DB35A" />
    <circle cx="170" cy="94" r="3" fill="#1F2440" />
    <path d="M181 101 l9 -2 M190 99 l5 -4 M190 99 l5 3" stroke="#E5484D" strokeWidth="2" strokeLinecap="round" />
  </g>
);

// Stop 4: the rope bridge.

const dick: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <rect x="58" y="10" width="40" height="180" rx="12" fill={ROPE} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M58 ${22 + i * 14} L98 ${10 + i * 14}`} stroke="#A97C42" strokeWidth="4" strokeLinecap="round" />
    ))}
    <path d="M150 10 L150 190" stroke={ROPE} strokeWidth="3" strokeLinecap="round" />
  </g>
);

const seil: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Shadow x={100} y={164} rx={70} ry={8} />
    <ellipse cx="100" cy="140" rx="62" ry="24" fill="none" stroke={ROPE} strokeWidth="13" />
    <ellipse cx="100" cy="124" rx="56" ry="21" fill="none" stroke="#D6AC70" strokeWidth="13" />
    <ellipse cx="100" cy="108" rx="50" ry="18" fill="none" stroke={ROPE} strokeWidth="13" />
    <ellipse cx="100" cy="94" rx="42" ry="14" fill="none" stroke="#D6AC70" strokeWidth="12" />
    <path d="M150 140 Q176 156 188 136" stroke={ROPE} strokeWidth="11" fill="none" strokeLinecap="round" />
    <path d="M62 108 l6 -6 M80 120 l6 -6 M120 122 l6 -6 M138 110 l6 -6 M76 140 l6 -6 M124 144 l6 -6" stroke="#A97C42" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const wild: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M0 56 Q100 44 200 56 L200 70 L0 70 Z" fill="#7FBF6A" />
    <rect y="66" width="200" height="134" fill="#4F9FD6" />
    <path d="M0 100 Q16 78 32 100 Q48 76 64 100 Q80 78 96 100 Q112 76 128 100 Q144 78 160 100 Q176 76 192 100 L200 100 L200 112 L0 112 Z" fill="#FFFFFF" />
    <path d="M0 150 Q20 122 40 150 Q60 120 80 150 Q100 122 120 150 Q140 120 160 150 Q180 122 200 150 L200 162 L0 162 Z" fill="#FFFFFF" />
    <path d="M12 96 q6 -8 14 -4 M76 96 q6 -8 14 -4 M140 96 q6 -8 14 -4 M30 146 q6 -8 14 -4 M110 146 q6 -8 14 -4" stroke="#4F9FD6" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M60 196 L72 172 L92 176 L100 196 Z" fill="#6E6458" />
    <path d="M140 196 L150 178 L166 182 L172 196 Z" fill="#6E6458" />
    <circle cx="70" cy="170" r="5" fill="#FFFFFF" />
    <circle cx="160" cy="176" r="4" fill="#FFFFFF" />
    <circle cx="36" cy="80" r="3" fill="#FFFFFF" />
    <circle cx="170" cy="78" r="3" fill="#FFFFFF" />
  </g>
);

function Hoofprint({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M-11 7 C-13 -9 -7 -15 0 -15 C7 -15 13 -9 11 7 L5 7 C6 -3 3 -8 0 -8 C-3 -8 -6 -3 -5 7 Z"
      fill="#9C7E52"
    />
  );
}

const schritt: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E8D5B0" />
    <path d="M0 40 Q100 30 200 46" stroke="#D9C397" strokeWidth="6" fill="none" />
    <path d="M0 120 Q90 112 200 126" stroke="#D9C397" strokeWidth="5" fill="none" />
    <Hoofprint x={40} y={176} scale={1.5} />
    <Hoofprint x={78} y={150} scale={1.35} />
    <Hoofprint x={96} y={118} scale={1.2} />
    <Hoofprint x={128} y={96} scale={1.05} />
    <Hoofprint x={138} y={68} scale={0.9} />
    <Hoofprint x={166} y={50} scale={0.78} />
    <Hoofprint x={170} y={28} scale={0.65} />
  </g>
);

const wackeln: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M0 168 Q100 158 200 168 L200 200 L0 200 Z" fill="#6FB6E8" />
    <path d="M0 104 L30 104 L42 200 L0 200 Z" fill="#A79A88" />
    <path d="M200 104 L170 104 L158 200 L200 200 Z" fill="#958877" />
    <g opacity="0.25" transform="rotate(5 100 110)">
      <RopeBridge x0={26} x1={174} y0={108} sag={16} />
    </g>
    <g transform="rotate(-4 100 110)">
      <RopeBridge x0={26} x1={174} y0={108} sag={16} />
    </g>
    <path d="M70 150 q30 14 60 0 M80 162 q20 9 40 0" stroke="#3A57D6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path d="M86 50 q14 -9 28 0 M92 40 q8 -5 16 0" stroke="#3A57D6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  </g>
);

const lied: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FFF7E6" />
    <path d="M10 150 C50 120 90 170 130 130 C150 110 170 112 190 120" stroke="#F2D9A6" strokeWidth="4" fill="none" strokeLinecap="round" />
    <Note x={42} y={132} angle={-10} />
    <Note x={86} y={98} angle={8} fill="#F06C9B" />
    <Note x={134} y={76} angle={-6} />
    <Note x={162} y={146} angle={12} fill="#F06C9B" />
    <g transform="translate(60 172) rotate(-8)">
      <ellipse cx="0" cy="0" rx="8" ry="6" transform="rotate(-20)" fill="#3A57D6" />
      <ellipse cx="30" cy="-6" rx="8" ry="6" transform="rotate(-20 30 -6)" fill="#3A57D6" />
      <path d="M7 -2 L7 -34 L37 -40 L37 -8" stroke="#3A57D6" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 -30 L37 -36" stroke="#3A57D6" strokeWidth="6" />
    </g>
  </g>
);

const schaukeln: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Hill y={176} line={null} />
    <path d="M0 30 Q100 22 200 34" stroke={BRANCH} strokeWidth="12" fill="none" strokeLinecap="round" />
    <ellipse cx="24" cy="22" rx="18" ry="9" fill="#4E9A5B" />
    <ellipse cx="180" cy="26" rx="18" ry="9" fill="#4E9A5B" />
    <g opacity="0.25" transform="rotate(-20 100 30)">
      <path d="M80 30 L80 142 M120 30 L120 142" stroke={ROPE} strokeWidth="3" />
      <rect x="70" y="140" width="60" height="9" rx="3" fill="#C2582A" />
    </g>
    <g transform="rotate(20 100 30)">
      <path d="M80 30 L80 142 M120 30 L120 142" stroke={ROPE} strokeWidth="3.5" />
      <rect x="70" y="140" width="60" height="9" rx="3" fill="#C2582A" />
    </g>
    <path d="M44 160 Q100 190 156 160" stroke="#3A57D6" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray="6 7" />
    <path d="M44 160 l2 -10 M44 160 l10 2 M156 160 l-2 -10 M156 160 l-10 2" stroke="#3A57D6" strokeWidth="3.5" strokeLinecap="round" />
  </g>
);

const loch: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#CFE0F2" />
    <path d="M-10 180 L84 40 Q100 22 116 40 L210 180 Z" fill="#9AA6B8" />
    <path d="M100 30 Q110 32 116 40 L210 180 L130 180 Q132 110 100 30 Z" fill="#8792A6" />
    <path d="M62 74 L84 40 Q100 22 116 40 L138 74 Q126 68 118 76 Q108 66 100 76 Q90 66 82 76 Q72 68 62 74 Z" fill="#FFFFFF" />
    <rect y="176" width="200" height="24" fill="#A9D49A" />
    <ellipse cx="100" cy="150" rx="36" ry="32" fill="#4C4A52" />
    <ellipse cx="100" cy="152" rx="30" ry="27" fill="#14161F" />
  </g>
);

// Stop 5: the cave.

const stolpern: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={168} line={null} />
    <g transform="rotate(16 96 120)">
      <FlockeBody x={92} y={116} legs="run" eyes="scared" mouth="scared" />
    </g>
    <Stone x={140} y={172} scale={0.75} />
    <Sparkle x={128} y={144} r={9} fill="#F2A33A" />
    <path d="M162 54 l10 -10 M168 70 l14 -2 M150 44 l2 -14" stroke="#F2A33A" strokeWidth="3.5" strokeLinecap="round" />
  </g>
);

const leuchten: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#1F2A55" />
    <circle cx="80" cy="122" r="76" fill="#FFF3A0" opacity="0.08" />
    <circle cx="80" cy="122" r="54" fill="#FFF3A0" opacity="0.12" />
    <path d="M80 50 L80 36 M80 194 L80 180 M8 122 L22 122 M30 72 L40 82 M130 72 L120 82 M30 172 L40 162 M130 172 L120 162" stroke="#FFE14D" strokeWidth="4" strokeLinecap="round" />
    <GlowWorm x={130} y={110} scale={2.6} />
  </g>
);

const licht: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#1F2440" />
    <circle cx="100" cy="104" r="64" fill="#FFE38A" opacity="0.08" />
    <circle cx="100" cy="104" r="42" fill="#FFE38A" opacity="0.15" />
    <circle cx="100" cy="104" r="26" fill="#FFE38A" opacity="0.3" />
    <circle cx="100" cy="104" r="12" fill="#FFF6C8" />
  </g>
);

const row = (n: number, y: number, step = 30): [number, number][] =>
  Array.from({ length: n }, (_, i) => [100 + (i - (n - 1) / 2) * step, y]);

const eins: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <BigNumber text="1" />
    <Dots at={row(1, 140)} r={10} />
  </g>
);

const drei: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <BigNumber text="3" />
    <Dots at={row(3, 140, 40)} r={10} />
  </g>
);

const zehn: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <BigNumber text="10" />
    <Dots at={[...row(5, 122), ...row(5, 160)]} r={7} />
  </g>
);

const hundert: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <BigNumber text="100" />
    <Dots at={Array.from({ length: 10 }, (_, j) => row(10, 100 + j * 9.6, 15)).flat()} r={2.6} />
  </g>
);

const schoen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    {(["#E5484D", "#F2A33A", "#FFD84D", "#6DB35A", "#6FB6E8", "#9A7BD8"] as const).map((c, i) => (
      <path key={c} d={`M${10 + i * 10} 170 A${90 - i * 10} ${90 - i * 10} 0 0 1 ${190 - i * 10} 170`} stroke={c} strokeWidth="10" fill="none" />
    ))}
    <Cloud x={22} y={160} scale={0.9} />
    <Cloud x={178} y={160} scale={0.9} />
    <Hill y={170} fill="#A9D49A" line={null} />
    <Flower x={60} y={196} color="#F49AC1" scale={0.8} />
    <Flower x={100} y={194} color="#FFC94D" scale={0.8} />
    <Flower x={140} y={196} color="#8FA8F5" scale={0.8} />
  </g>
);

const hell: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#D9D2E6" />
    <rect y="160" width="200" height="40" fill="#C9B89E" />
    <path d="M30 30 L96 30 L196 200 L60 200 Z" fill="#FFE38A" opacity="0.5" />
    <rect x="22" y="22" width="82" height="96" rx="4" fill="#FFFFFF" />
    <rect x="28" y="28" width="70" height="84" fill="#FFF3B0" />
    <circle cx="63" cy="66" r="20" fill="#FFC94D" />
    <path d="M63 28 L63 112 M28 70 L98 70" stroke="#FFFFFF" strokeWidth="6" />
    <ellipse cx="136" cy="184" rx="44" ry="10" fill="#FFE38A" opacity="0.7" />
  </g>
);

const kalt: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#DCE8F5" />
    <path d="M-4 56 Q100 44 204 60" stroke="#6B4E33" strokeWidth="13" fill="none" strokeLinecap="round" />
    <path d="M-4 48 Q100 36 204 52 L204 56 Q100 42 -4 54 Z" fill="#FFFFFF" />
    {(
      [
        [30, 56, 54], [52, 54, 90], [74, 52, 64], [98, 51, 116], [120, 52, 74], [144, 54, 100], [168, 57, 60],
      ] as const
    ).map(([x, y, len], i) => (
      <g key={i}>
        <path d={`M${x - 7} ${y} L${x + 7} ${y} L${x} ${y + len} Z`} fill="#BFE3FA" stroke="#9FCBEA" strokeWidth="1.5" strokeLinejoin="round" />
        <path d={`M${x - 2} ${y + 4} L${x - 1} ${y + len * 0.6}`} stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </g>
    ))}
    <Sparkle x={182} y={110} r={7} fill="#FFFFFF" />
    <Sparkle x={20} y={130} r={6} fill="#FFFFFF" />
    <Snowflake x={60} y={176} r={7} />
    <Snowflake x={150} y={180} r={6} />
  </g>
);

const wind: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M8 70 H112 C136 70 138 42 118 42 C104 42 102 58 114 60" stroke="#9AB8D8" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M24 112 H140 C164 112 166 140 146 140 C134 140 132 126 142 124" stroke="#9AB8D8" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M4 150 H84" stroke="#9AB8D8" strokeWidth="5" strokeLinecap="round" />
    <Leaf x={150} y={66} angle={70} fill="#6DB35A" scale={0.6} />
    <Leaf x={178} y={128} angle={110} fill="#F2A33A" scale={0.6} />
    <Leaf x={104} y={156} angle={60} fill="#E5484D" scale={0.6} />
    <Leaf x={56} y={100} angle={-60} fill="#5FA14C" scale={0.55} />
    <Hill y={186} line={null} />
  </g>
);

export const STOPS_3_5 = {
  wasser, holz, nuss, felsen, spritzen, glitzern, schauen, geheim, glatt, festhalten, maehne, fluegel, schuetteln,
  stern, haengen, lang, dick, seil, wild, schritt, wackeln, lied, schaukeln, loch, stolpern, leuchten, licht, zehn,
  eins, drei, hundert, schoen, hell, kalt, wind,
} satisfies Partial<Record<PictureId, Drawing>>;
