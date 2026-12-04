// The word card pictures first needed at stops 1 and 2 (the meadow and the forest),
// as drawings for a 200×200 picture, in the style of the approved samples.

import type { PictureId } from "@/lib/card-pictures";
import type { Drawing } from "./index";
import {
  Cloud,
  Drop,
  Flocke,
  FlockeBody,
  Flower,
  GlowWorm,
  Heart,
  Hill,
  Owl,
  Pine,
  Shadow,
  Snowflake,
  Sparkle,
  Squirrel,
  Stone,
  Sun,
  Tree,
} from "./parts";

const SKY = "#E3F0FA";
const WARM = "#FBEFD9";
const NIGHT = "#2E3D73";
const BRANCH = "#8A6A47";
const LINE = "#9AA3B8";

/** Points along a quadratic curve, for planks and stepping stones. */
function along(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t ** 2 * y1;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  });
}

/** A rope bridge from (x0, y0) to (x1, y0), sagging to `sag` in the middle. */
function RopeBridge({ x0, x1, y0, sag }: { x0: number; x1: number; y0: number; sag: number }) {
  const cx = (x0 + x1) / 2;
  const planks = along(x0, y0, cx, y0 + 2 * sag, x1, y0, 11);
  const rail = y0 - 30;
  return (
    <g>
      <path d={`M${x0} ${rail} Q${cx} ${rail + 2 * sag} ${x1} ${rail}`} stroke={BRANCH} strokeWidth="3" fill="none" />
      {planks.map(([px, py], i) => {
        const t = (i + 0.5) / planks.length;
        const ry = (1 - t) ** 2 * rail + 2 * t * (1 - t) * (rail + 2 * sag) + t ** 2 * rail;
        return <path key={`r${i}`} d={`M${px} ${py} L${px} ${ry.toFixed(1)}`} stroke={BRANCH} strokeWidth="1.5" />;
      })}
      <path d={`M${x0} ${y0} Q${cx} ${y0 + 2 * sag} ${x1} ${y0}`} stroke="#6B4E33" strokeWidth="3" fill="none" />
      {planks.map(([px, py], i) => (
        <rect key={i} x={px - 4.5} y={py - 3} width="9" height="9" rx="1.5" fill="#B88A55" stroke="#8A6A47" strokeWidth="1.5" />
      ))}
      <rect x={x0 - 4} y={rail - 6} width="8" height={y0 - rail + 12} rx="3" fill="#6B4E33" />
      <rect x={x1 - 4} y={rail - 6} width="8" height={y0 - rail + 12} rx="3" fill="#6B4E33" />
    </g>
  );
}

/** A small mouse (facing left); (x, y) is the middle of its body. */
function Mouse({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M15 4 Q32 4 30 -8 Q28 -18 38 -18" stroke="#8F8A9B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="0" rx="17" ry="12" fill="#8F8A9B" />
      <ellipse cx="-4" cy="11" rx="5" ry="2.5" fill="#76718A" />
      <ellipse cx="8" cy="11" rx="5" ry="2.5" fill="#76718A" />
      <circle cx="-8" cy="-14" r="7" fill="#8F8A9B" />
      <circle cx="-8" cy="-14" r="4" fill="#F4B6C6" />
      <path d="M-6 -8 C-14 -12 -26 -6 -28 -1 C-22 4 -10 4 -6 2 Z" fill="#A29DB0" />
      <circle cx="-17" cy="-4" r="2" fill="#1F2440" />
      <circle cx="-28" cy="-1.5" r="2.2" fill="#F07C8C" />
      <path d="M-24 1 L-34 4 M-24 -1 L-35 -2" stroke="#8F8A9B" strokeWidth="1" />
    </g>
  );
}

// Stop 1: the meadow.

const nacht: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <circle cx="118" cy="80" r="54" fill="#FFF3C4" opacity="0.12" />
    <circle cx="118" cy="80" r="40" fill="#FFF3C4" />
    <circle cx="104" cy="68" r="8" fill="#F2E3A6" />
    <circle cx="132" cy="94" r="10" fill="#F2E3A6" />
    <circle cx="134" cy="64" r="4.5" fill="#F2E3A6" />
    <circle cx="102" cy="98" r="3.5" fill="#F2E3A6" />
    <Sparkle x={34} y={34} r={6} />
    <Sparkle x={182} y={28} r={5} />
    <Sparkle x={28} y={108} r={4} />
    <Sparkle x={184} y={122} r={4.5} />
    <circle cx="60" cy="18" r="2" fill="#FFF3C4" />
    <circle cx="56" cy="132" r="2" fill="#FFF3C4" />
    <circle cx="170" cy="76" r="2" fill="#FFF3C4" />
    <path d="M0 162 Q50 140 100 158 Q150 140 200 156 L200 200 L0 200 Z" fill="#1F2A55" />
  </g>
);

const sonne: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#BFE3FA" />
    <Sun x={100} y={80} r={34} />
    <Cloud x={36} y={132} scale={0.9} />
    <Cloud x={168} y={118} scale={0.8} />
    <Hill y={172} fill="#B9DFA5" line={null} />
  </g>
);

const schnee: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#D5E1F0" />
    <Snowflake x={30} y={30} r={8} />
    <Snowflake x={86} y={22} r={6} />
    <Snowflake x={146} y={36} r={8} />
    <Snowflake x={184} y={84} r={6} />
    <Snowflake x={56} y={74} r={7} />
    <Snowflake x={116} y={80} r={9} />
    <Snowflake x={24} y={118} r={6} />
    <Snowflake x={164} y={128} r={7} />
    <Snowflake x={92} y={124} r={6} />
    <path d="M0 146 Q60 126 112 144 Q160 158 200 138 L200 200 L0 200 Z" fill="#FFFFFF" />
    <path d="M0 176 Q90 160 200 178" stroke="#D3DCEB" strokeWidth="4" fill="none" />
    <circle cx="60" cy="150" r="9" fill="#FFFFFF" stroke="#D3DCEB" strokeWidth="2" />
    <circle cx="148" cy="160" r="7" fill="#FFFFFF" stroke="#D3DCEB" strokeWidth="2" />
  </g>
);

const gross: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={170} line={null} />
    <Shadow x={104} y={180} rx={78} ry={6} />
    <rect x="66" y="120" width="22" height="56" rx="9" fill="#8E99AB" />
    <rect x="140" y="120" width="22" height="56" rx="9" fill="#8E99AB" />
    <path d="M178 96 Q192 110 186 128" stroke="#8E99AB" strokeWidth="4" fill="none" strokeLinecap="round" />
    <ellipse cx="120" cy="104" rx="64" ry="48" fill="#A3ADBF" />
    <rect x="86" y="124" width="24" height="54" rx="9" fill="#A3ADBF" />
    <rect x="158" y="122" width="24" height="56" rx="9" fill="#A3ADBF" />
    <path d="M90 172 h20 M162 172 h16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    <circle cx="58" cy="84" r="38" fill="#A3ADBF" />
    <path d="M28 96 C10 112 10 146 24 158 C30 162 37 158 34 151 C26 138 30 118 46 108 Z" fill="#A3ADBF" />
    <path d="M40 110 Q30 124 20 122" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" />
    <ellipse cx="84" cy="86" rx="26" ry="33" fill="#8E99AB" />
    <ellipse cx="86" cy="88" rx="17" ry="23" fill="#F2B8C6" />
    <circle cx="46" cy="74" r="5" fill="#1F2440" />
    <circle cx="47.6" cy="72.4" r="1.6" fill="#FFFFFF" />
    <Flower x={20} y={182} color="#F49AC1" scale={0.6} />
  </g>
);

const nass: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#DCE8F3" />
    <Cloud x={100} y={26} scale={1.6} fill="#A9B8CC" />
    <path d="M70 46 l-4 10 M96 50 l-4 10 M124 46 l-4 10 M146 42 l-4 10 M52 40 l-4 10" stroke="#6FB6E8" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="100" cy="164" rx="56" ry="10" fill="#9FCBEA" />
    <Owl x={100} y={116} eyes="worried" wings="folded" />
    <path d="M82 84 l0 9 M118 86 l0 11 M90 132 l0 8" stroke="#6FB6E8" strokeWidth="3" strokeLinecap="round" />
    <Drop x={60} y={140} scale={0.6} />
    <Drop x={142} y={134} scale={0.6} />
    <Drop x={128} y={154} scale={0.45} />
  </g>
);

const muede: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E4DEF3" />
    <circle cx="170" cy="34" r="14" fill="#FFF3C4" />
    <circle cx="177" cy="29" r="12" fill="#E4DEF3" />
    <Flocke x={96} y={130} scale={3} eyes="closed" mouth="yawn" />
  </g>
);

const sturm: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#9AA5B8" />
    <path d="M44 60 L32 86 L44 86 L34 110 L58 78 L46 78 L56 60 Z" fill="#FFD84D" />
    <Cloud x={56} y={44} scale={1.7} fill="#6E7A90" />
    <Cloud x={144} y={36} scale={1.9} fill="#5D687D" />
    <path d="M108 74 l-8 16 M132 70 l-8 16 M160 76 l-8 16 M86 96 l-8 16 M184 96 l-8 16 M120 110 l-8 16 M24 120 l-8 16 M70 126 l-8 16" stroke="#E3EAF5" strokeWidth="3" strokeLinecap="round" />
    <Hill y={170} fill="#8FB27F" line={null} />
    <path d="M152 174 C152 144 142 120 118 104" stroke="#6B4E33" strokeWidth="10" fill="none" strokeLinecap="round" />
    <ellipse cx="104" cy="98" rx="28" ry="18" fill="#4E7F55" />
    <ellipse cx="84" cy="110" rx="18" ry="12" fill="#4E7F55" />
    <path d="M14 150 q22 -8 44 0 M30 162 q18 -6 36 0" stroke="#E3EAF5" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const klein: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#F4EEE0" />
    <Hill y={162} line={null} />
    <Flower x={150} y={170} color="#F49AC1" scale={4.2} />
    <Shadow x={64} y={170} rx={22} ry={4} />
    <Mouse x={64} y={158} scale={1.15} />
  </g>
);

const alt: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#F3EBDD" />
    <Hill y={166} fill="#D9E6C4" line={null} />
    <Shadow x={110} y={162} rx={40} />
    <path d="M136 76 Q136 64 146 64 Q156 64 156 76 L156 164" stroke={BRANCH} strokeWidth="6" fill="none" strokeLinecap="round" />
    <Owl x={100} y={114} eyes="open" wings="folded" colors={{ body: "#A39686", belly: "#E2D8C8", wing: "#857868" }} />
    <ellipse cx="148" cy="118" rx="9" ry="7" fill="#857868" />
    <circle cx="87" cy="100" r="13.5" fill="none" stroke="#3B3F55" strokeWidth="3" />
    <circle cx="113" cy="100" r="13.5" fill="none" stroke="#3B3F55" strokeWidth="3" />
    <path d="M73 98 l-8 -3 M127 98 l8 -3" stroke="#3B3F55" strokeWidth="3" strokeLinecap="round" />
    <path d="M74 82 q8 -7 18 -3 M126 82 q-8 -7 -18 -3" stroke="#FFFFFF" strokeWidth="4.5" fill="none" strokeLinecap="round" />
  </g>
);

const weiss: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M0 148 Q100 136 200 148 L200 200 L0 200 Z" fill="#A9D49A" />
    <Shadow x={102} y={168} rx={50} />
    <rect x="76" y="136" width="9" height="30" rx="4" fill="#3B3F55" />
    <rect x="90" y="138" width="9" height="30" rx="4" fill="#3B3F55" />
    <rect x="114" y="138" width="9" height="30" rx="4" fill="#3B3F55" />
    <rect x="128" y="136" width="9" height="30" rx="4" fill="#3B3F55" />
    <g fill="#D5DBE6">
      <circle cx="82" cy="116" r="21" />
      <circle cx="102" cy="104" r="23" />
      <circle cx="124" cy="108" r="22" />
      <circle cx="138" cy="124" r="19" />
      <circle cx="116" cy="132" r="21" />
      <circle cx="92" cy="134" r="20" />
    </g>
    <g fill="#FFFFFF">
      <circle cx="82" cy="116" r="19" />
      <circle cx="102" cy="104" r="21" />
      <circle cx="124" cy="108" r="20" />
      <circle cx="138" cy="124" r="17" />
      <circle cx="116" cy="132" r="19" />
      <circle cx="92" cy="134" r="18" />
    </g>
    <ellipse cx="60" cy="114" rx="14" ry="18" fill="#3B3F55" />
    <ellipse cx="48" cy="104" rx="9" ry="5" transform="rotate(-25 48 104)" fill="#3B3F55" />
    <circle cx="64" cy="97" r="9" fill="#FFFFFF" />
    <circle cx="55" cy="112" r="3" fill="#FFFFFF" />
    <circle cx="55" cy="112" r="1.5" fill="#1F2440" />
  </g>
);

const gelb: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E8F1F8" />
    <path d="M0 148 Q100 136 200 148 L200 200 L0 200 Z" fill="#E6D3B3" />
    <Shadow x={104} y={152} rx={56} ry={6} />
    <path d="M44 114 C50 80 96 70 132 80 C154 86 164 102 160 120 C154 142 106 152 74 142 C56 136 42 126 44 114 Z" fill="#FFD93B" />
    <ellipse cx="42" cy="116" rx="7" ry="5" fill="#FFD93B" />
    <ellipse cx="164" cy="104" rx="6" ry="5" fill="#FFD93B" />
    <path d="M72 94 Q94 84 120 88" stroke="#FFF0A0" strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cx="96" cy="118" r="2" fill="#F2C21F" />
    <circle cx="118" cy="126" r="2" fill="#F2C21F" />
    <circle cx="136" cy="110" r="2" fill="#F2C21F" />
    <circle cx="76" cy="124" r="2" fill="#F2C21F" />
    <path d="M124 78 Q134 54 160 56 Q150 78 124 78 Z" fill="#6DB35A" />
    <path d="M128 75 Q140 64 154 59" stroke="#4E9A5B" strokeWidth="2" fill="none" />
  </g>
);

const rot: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#F6ECE6" />
    <path d="M0 148 Q100 136 200 148 L200 200 L0 200 Z" fill="#E6D3B3" />
    <Shadow x={100} y={160} rx={52} ry={6} />
    <path d="M100 74 C80 58 46 68 46 106 C46 142 74 164 92 160 C96 159 98 157 100 157 C102 157 104 159 108 160 C126 164 154 142 154 106 C154 68 120 58 100 74 Z" fill="#E5484D" />
    <ellipse cx="70" cy="100" rx="8" ry="15" transform="rotate(18 70 100)" fill="#F48A8D" />
    <path d="M100 76 Q102 60 110 50" stroke="#6B4E33" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M106 62 Q122 42 144 50 Q126 68 106 62 Z" fill="#6DB35A" />
  </g>
);

const einhorn: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF0FB" />
    <Hill y={164} line={null} />
    <Shadow x={100} y={176} rx={52} ry={6} />
    <FlockeBody x={94} y={134} />
    <Sparkle x={150} y={34} r={9} fill="#FFC94D" />
    <Sparkle x={168} y={62} r={5} fill="#FFC94D" />
    <Sparkle x={124} y={18} r={5} fill="#F49AC1" />
    <Sparkle x={40} y={48} r={7} fill="#F49AC1" />
    <Sparkle x={24} y={84} r={4} fill="#FFC94D" />
  </g>
);

const eule: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <path d="M0 154 Q100 142 200 158" stroke={BRANCH} strokeWidth="12" fill="none" strokeLinecap="round" />
    <ellipse cx="26" cy="146" rx="14" ry="7" fill="#4E9A5B" />
    <ellipse cx="176" cy="150" rx="14" ry="7" fill="#4E9A5B" />
    <Owl x={100} y={98} scale={1.1} eyes="open" wings="folded" />
  </g>
);

const laufen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E6F1FA" />
    <Hill y={162} line={null} />
    <path d="M10 96 h30 M4 114 h34 M14 132 h26" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
    <circle cx="40" cy="160" r="8" fill="#E5DCC8" />
    <circle cx="26" cy="154" r="5.5" fill="#E5DCC8" />
    <FlockeBody x={108} y={124} legs="run" />
  </g>
);

const stehen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E6F1FA" />
    <Hill y={162} line={null} />
    <Shadow x={102} y={168} rx={44} ry={5} />
    <FlockeBody x={98} y={126} />
  </g>
);

const FLOWER_COLOURS = ["#F49AC1", "#FFC94D", "#E5484D", "#8FA8F5", "#FFFFFF", "#F2A33A"];

const blumenwiese: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Sun x={170} y={30} r={13} />
    <path d="M0 96 Q100 80 200 96 L200 200 L0 200 Z" fill="#A9D49A" />
    {[
      [22, 118], [60, 110], [100, 116], [140, 108], [178, 118],
      [40, 146], [80, 140], [120, 146], [160, 140],
      [16, 178], [58, 176], [100, 180], [142, 174], [184, 180],
    ].map(([x, y], i) => (
      <Flower key={i} x={x} y={y} color={FLOWER_COLOURS[i % FLOWER_COLOURS.length]} scale={0.7 + (y - 108) / 240} />
    ))}
  </g>
);

const wiese: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Cloud x={50} y={40} scale={0.9} />
    <Cloud x={150} y={56} scale={0.7} />
    <path d="M0 96 Q100 80 200 96 L200 200 L0 200 Z" fill="#A9D49A" />
    <path d="M0 140 Q100 124 200 142" stroke="#97C788" strokeWidth="4" fill="none" />
    <path
      d="M24 120 l4 -10 l4 10 M70 112 l4 -10 l4 10 M120 118 l4 -10 l4 10 M164 112 l4 -10 l4 10 M40 160 l5 -12 l5 12 M96 154 l5 -12 l5 12 M146 162 l5 -12 l5 12 M18 190 l5 -12 l5 12 M120 190 l5 -12 l5 12 M178 186 l5 -12 l5 12"
      stroke="#6FAE5C"
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const hoehle: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M0 172 L0 108 Q30 58 92 52 Q154 48 184 92 Q198 112 200 134 L200 172 Z" fill="#A79A88" />
    <path d="M150 58 Q178 70 190 100 Q198 118 200 134 L200 172 L156 172 Q170 120 150 58 Z" fill="#958877" />
    <path d="M30 96 Q50 76 76 74 M120 70 Q140 72 152 84" stroke="#C5BBAD" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M58 172 L58 132 Q58 90 100 90 Q142 90 142 132 L142 172 Z" fill="#2B2420" />
    <rect y="168" width="200" height="32" fill="#C9E6B8" />
    <Stone x={44} y={176} scale={0.4} />
    <Stone x={160} y={178} scale={0.5} />
  </g>
);

const wasserfall: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M0 28 Q30 22 66 32 L72 166 L0 166 Z" fill="#9A8D7B" />
    <path d="M134 32 Q170 22 200 28 L200 166 L128 166 Z" fill="#A79A88" />
    <path d="M0 28 Q30 22 66 32 L66 40 Q30 30 0 36 Z M134 32 Q170 22 200 28 L200 36 Q170 30 134 40 Z" fill="#7FBF6A" />
    <path d="M66 32 L134 32 L130 164 L70 164 Z" fill="#6FB6E8" />
    <path d="M84 40 L82 150 M100 36 L100 156 M116 40 L118 150" stroke="#BFE3FA" strokeWidth="4" strokeLinecap="round" />
    <rect y="172" width="200" height="28" fill="#A9D49A" />
    <ellipse cx="100" cy="172" rx="76" ry="16" fill="#6FB6E8" />
    <circle cx="76" cy="162" r="10" fill="#FFFFFF" opacity="0.9" />
    <circle cx="100" cy="158" r="12" fill="#FFFFFF" opacity="0.9" />
    <circle cx="124" cy="162" r="10" fill="#FFFFFF" opacity="0.9" />
    <path d="M60 176 q8 -4 16 0 M124 178 q8 -4 16 0" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const ast: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#F1ECE2" />
    <path d="M-4 70 Q70 74 182 46" stroke={BRANCH} strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M70 72 L98 40 M120 64 L150 76 M150 56 L168 28 M40 72 L54 52" stroke={BRANCH} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M-4 140 Q80 126 176 150" stroke="#7A5A3A" strokeWidth="9" fill="none" strokeLinecap="round" />
    <path d="M60 134 L74 108 M110 132 L126 112 M140 140 L160 168 M30 138 L22 116" stroke="#7A5A3A" strokeWidth="4.5" fill="none" strokeLinecap="round" />
  </g>
);

const stein: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EEF1E8" />
    <Hill y={150} line={null} />
    <Stone x={100} y={154} scale={2.2} />
    <Stone x={168} y={168} scale={0.4} />
    <Stone x={30} y={170} scale={0.3} />
  </g>
);

const blume: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={162} line={null} />
    <Flower x={64} y={168} color="#F49AC1" scale={2.2} />
    <Flower x={104} y={170} color="#FFC94D" scale={2.8} />
    <Flower x={142} y={168} color="#8FA8F5" scale={2.1} />
  </g>
);

function Leaf({ x, y, angle, fill }: { x: number; y: number; angle: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M0 0 C14 -16 14 -44 0 -62 C-14 -44 -14 -16 0 0 Z" fill={fill} />
      <path d="M0 -4 L0 -54 M0 -20 L-7 -28 M0 -20 L7 -28 M0 -36 L-6 -43 M0 -36 L6 -43" stroke="#3F8A4D" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  );
}

const blaetter: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#F2F6EA" />
    <g transform="translate(-36 -58) scale(1.36)">
      <path d="M100 176 L100 120" stroke={BRANCH} strokeWidth="5" strokeLinecap="round" />
      <Leaf x={100} y={124} angle={-60} fill="#6DB35A" />
      <Leaf x={100} y={124} angle={-20} fill="#5FA14C" />
      <Leaf x={100} y={124} angle={20} fill="#7FBF6A" />
      <Leaf x={100} y={124} angle={60} fill="#5FA14C" />
      <Leaf x={100} y={150} angle={-100} fill="#7FBF6A" />
      <Leaf x={100} y={150} angle={100} fill="#6DB35A" />
    </g>
  </g>
);

const tropfen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Drop x={56} y={112} scale={2.3} />
    <Drop x={106} y={84} scale={2.8} />
    <Drop x={152} y={124} scale={2.1} />
  </g>
);

const hoeren: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF2FB" />
    <path d="M58 34 Q70 56 58 78 M42 24 Q60 56 42 88 M26 14 Q50 56 26 98" stroke="#3A57D6" strokeWidth="4" fill="none" strokeLinecap="round" />
    <Flocke x={122} y={128} scale={2.7} eyes="open" ear="up" />
  </g>
);

const essen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={162} line={null} />
    <Shadow x={100} y={158} rx={34} />
    <Owl x={100} y={110} eyes="happy" wings="hugging" beak="open" />
    <ellipse cx="100" cy="137" rx="13" ry="15" fill="#B5783F" />
    <path d="M85 131 Q100 114 115 131 Z" fill="#6B4424" />
    <path d="M100 118 L102 111" stroke="#6B4424" strokeWidth="3" strokeLinecap="round" />
    <path d="M92 142 Q96 148 104 147" stroke="#D29A60" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M52 166 a8 6 0 0 1 16 0 Z M136 170 a8 6 0 0 1 16 0 Z" fill="#B5783F" />
    <circle cx="78" cy="128" r="2.2" fill="#B5783F" />
    <circle cx="124" cy="132" r="2.2" fill="#B5783F" />
  </g>
);

const piepen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M0 158 Q100 148 200 162" stroke={BRANCH} strokeWidth="10" fill="none" strokeLinecap="round" />
    <ellipse cx="26" cy="152" rx="13" ry="6" fill="#4E9A5B" />
    <ellipse cx="180" cy="156" rx="13" ry="6" fill="#4E9A5B" />
    <Owl x={100} y={110} scale={0.95} eyes="open" wings="folded" beak="open" />
    <path d="M140 98 l13 -8 M143 110 l16 0 M140 122 l13 8 M60 98 l-13 -8 M57 110 l-16 0 M60 122 l-13 8" stroke="#3A57D6" strokeWidth="4" strokeLinecap="round" />
  </g>
);

const fliegen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#CFE6F7" />
    <Cloud x={38} y={156} scale={0.9} />
    <Cloud x={164} y={44} scale={0.8} />
    <Cloud x={156} y={164} scale={0.6} />
    <Owl x={100} y={98} scale={0.85} eyes="open" wings="spread" feet={false} />
    <path d="M70 146 q6 6 12 0 M118 146 q6 6 12 0" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const sitzen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M0 136 Q100 124 200 136 L200 200 L0 200 Z" fill="#A9D49A" />
    <Owl x={100} y={116} eyes="open" wings="folded" feet={false} />
    <Flower x={52} y={190} color="#F49AC1" scale={1.4} />
    <Flower x={78} y={196} color="#FFC94D" scale={1.2} />
    <Flower x={122} y={196} color="#8FA8F5" scale={1.25} />
    <Flower x={150} y={190} color="#E5484D" scale={1.4} />
    <Flower x={24} y={176} color="#FFFFFF" scale={1.1} />
    <Flower x={178} y={178} color="#F2A33A" scale={1.1} />
  </g>
);

const gluecklich: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FCEEF3" />
    <Heart x={40} y={50} scale={1.2} />
    <Heart x={166} y={40} scale={1.5} />
    <Heart x={176} y={96} scale={0.9} />
    <Heart x={26} y={110} scale={0.8} />
    <Flocke x={98} y={130} scale={2.9} eyes="happy" mouth="smile" blush />
  </g>
);

const nest: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M0 150 Q90 156 200 128" stroke={BRANCH} strokeWidth="12" fill="none" strokeLinecap="round" />
    <path d="M146 144 L170 176" stroke={BRANCH} strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="22" cy="140" rx="16" ry="8" fill="#4E9A5B" />
    <ellipse cx="184" cy="118" rx="14" ry="7" fill="#4E9A5B" />
    <path d="M34 100 Q100 82 166 100 Q160 154 100 156 Q40 154 34 100 Z" fill="#9A7350" />
    <ellipse cx="100" cy="100" rx="62" ry="13" fill="#6B4E33" />
    <path d="M42 116 L158 110 M46 130 L154 132 M60 144 L140 146 M32 100 l-10 -8 M168 100 l10 -8 M58 92 l-6 -10 M140 90 l8 -9 M98 88 l2 -10" stroke="#7A5638" strokeWidth="3.5" strokeLinecap="round" />
  </g>
);

function Lantern({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="26" r="34" fill="#FFE38A" opacity="0.22" />
      <path d="M0 -8 L0 2" stroke="#5A4632" strokeWidth="2" />
      <rect x="-11" y="2" width="22" height="7" rx="2" fill="#5A4632" />
      <rect x="-15" y="9" width="30" height="34" rx="6" fill="#FFE38A" />
      <path d="M-5 9 L-5 43 M5 9 L5 43" stroke="#E8B84A" strokeWidth="2" />
      <rect x="-11" y="43" width="22" height="6" rx="2" fill="#5A4632" />
    </g>
  );
}

const lampe: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#34437A" />
    <path d="M0 34 Q100 70 200 34" stroke="#5A4632" strokeWidth="2.5" fill="none" />
    <Lantern x={64} y={58} />
    <Lantern x={136} y={58} />
    <path d="M0 176 Q100 164 200 176 L200 200 L0 200 Z" fill="#2A3766" />
  </g>
);

const fallen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M78 64 Q140 58 204 68" stroke={BRANCH} strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M114 34 Q150 18 186 34 Q182 62 150 62 Q118 62 114 34 Z" fill="#9A7350" />
    <ellipse cx="150" cy="34" rx="36" ry="7" fill="#6B4E33" />
    <path d="M120 44 L180 42 M126 53 L174 53" stroke="#7A5638" strokeWidth="3" strokeLinecap="round" />
    <path d="M120 70 Q108 82 100 88" stroke={LINE} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="5 6" />
    <Hill y={182} line={null} />
    <g transform="rotate(-38 76 128)">
      <Owl x={76} y={128} scale={0.8} eyes="worried" wings="raised" beak="open" />
    </g>
    <ellipse cx="128" cy="100" rx="6" ry="3" transform="rotate(30 128 100)" fill="#B08A5B" />
    <ellipse cx="36" cy="72" rx="6" ry="3" transform="rotate(-20 36 72)" fill="#B08A5B" />
  </g>
);

const baum: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Hill y={168} line={null} />
    <Shadow x={100} y={176} rx={52} ry={6} />
    <Tree x={100} y={176} scale={1.5} />
  </g>
);

const hause: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#3E4C86" />
    <circle cx="34" cy="30" r="2" fill="#FFF3C4" />
    <circle cx="170" cy="26" r="2.5" fill="#FFF3C4" />
    <circle cx="150" cy="60" r="2" fill="#FFF3C4" />
    <Hill y={160} fill="#5E7F64" line={null} />
    <path d="M130 56 C122 46 138 40 130 28 M140 52 C134 44 146 38 140 28" stroke="#C3C9DA" strokeWidth="3" fill="none" strokeLinecap="round" />
    <rect x="126" y="56" width="16" height="30" fill="#8C4A30" />
    <rect x="52" y="96" width="96" height="66" fill="#E8C9A0" />
    <path d="M40 100 L100 50 L160 100 Z" fill="#C2582A" />
    <circle cx="76" cy="124" r="24" fill="#FFD86B" opacity="0.25" />
    <rect x="62" y="110" width="28" height="28" rx="3" fill="#FFD86B" />
    <path d="M76 110 L76 138 M62 124 L90 124" stroke="#C9A04A" strokeWidth="3" />
    <rect x="108" y="118" width="24" height="44" rx="3" fill="#8C5A3A" />
    <circle cx="126" cy="142" r="2" fill="#FFD86B" />
  </g>
);

const schneeberg: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#B9D3EC" />
    <Tree x={160} y={112} scale={0.8} crown="#3F7A4D" trunk="#6B4E33" />
    <path d="M0 172 L76 62 Q100 34 124 62 L200 172 Z" fill="#8E9AAE" />
    <path d="M22 140 L76 62 Q100 34 124 62 L178 140 Q164 132 152 140 Q140 130 128 140 Q114 130 100 140 Q86 130 74 140 Q62 132 50 140 Q38 132 22 140 Z" fill="#FFFFFF" />
    <path d="M100 44 Q114 46 124 62 L178 140 Q164 132 152 140 Q140 130 128 140 Q124 96 100 44 Z" fill="#DCE4F0" />
    <path d="M0 168 Q100 156 200 168 L200 200 L0 200 Z" fill="#FFFFFF" />
    <path d="M0 184 Q100 174 200 186" stroke="#D3DCEB" strokeWidth="4" fill="none" />
  </g>
);

const wald: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Pine x={16} y={150} scale={1.05} fill="#3F7A4D" />
    <Pine x={62} y={146} scale={1.15} fill="#3F7A4D" />
    <Pine x={110} y={150} scale={1.1} fill="#3F7A4D" />
    <Pine x={158} y={146} scale={1.2} fill="#3F7A4D" />
    <Pine x={198} y={150} scale={1.05} fill="#3F7A4D" />
    <Hill y={170} fill="#A9D49A" line={null} />
    <Pine x={38} y={186} scale={1.3} />
    <Pine x={88} y={190} scale={1.4} />
    <Pine x={138} y={186} scale={1.3} />
    <Pine x={186} y={190} scale={1.35} />
  </g>
);

const weit: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Cloud x={46} y={40} scale={0.7} />
    <Cloud x={160} y={30} scale={0.6} />
    <path d="M0 100 Q60 90 120 98 Q160 94 200 100 L200 200 L0 200 Z" fill="#A9D49A" />
    <path d="M0 102 Q50 94 100 100" stroke="#C9E6B8" strokeWidth="4" fill="none" />
    <path d="M58 200 L142 200 L102 100 L98 100 Z" fill="#E8D5B0" />
    <path d="M58 200 L98 100 M142 200 L102 100" stroke="#D4BE94" strokeWidth="2" />
    <Tree x={100} y={101} scale={0.17} />
  </g>
);

const warm: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <ellipse cx="100" cy="162" rx="58" ry="11" fill="#E8DCCB" />
    <path d="M140 110 Q168 112 164 132 Q160 148 136 144" stroke="#E5484D" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M58 98 L142 98 L136 156 Q100 166 64 156 Z" fill="#E5484D" />
    <ellipse cx="100" cy="98" rx="42" ry="9" fill="#C53A3F" />
    <ellipse cx="100" cy="99" rx="36" ry="6" fill="#7A4E2A" />
    <Heart x={100} y={128} scale={0.9} fill="#FFFFFF" />
    <path d="M82 82 C74 70 90 62 82 46 M100 80 C92 66 108 58 100 40 M118 82 C110 70 126 62 118 46" stroke="#C7B9A8" strokeWidth="4" fill="none" strokeLinecap="round" />
  </g>
);

const angst: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#DCE8F5" />
    <path d="M0 150 L18 150 L26 200 L0 200 Z" fill="#A79A88" />
    <path d="M200 150 L182 150 L174 200 L200 200 Z" fill="#958877" />
    <path d="M26 196 Q100 188 174 196 L174 200 L26 200 Z" fill="#6FB6E8" />
    <RopeBridge x0={14} x1={186} y0={150} sag={8} />
    <FlockeBody x={102} y={114} scale={0.95} eyes="scared" mouth="scared" />
    <path d="M30 64 q-7 10 0 20 M18 58 q-9 16 0 32 M180 64 q7 10 0 20 M192 58 q9 16 0 32" stroke="#5B6F96" strokeWidth="3" fill="none" strokeLinecap="round" />
    <Drop x={168} y={34} scale={0.45} fill="#9FCBEA" />
  </g>
);

const bruecke: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M0 160 Q100 150 200 160 L200 200 L0 200 Z" fill="#6FB6E8" />
    <path d="M70 176 q8 -4 16 0 M110 184 q8 -4 16 0 M96 166 q6 -3 12 0" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M0 100 L48 100 L60 200 L0 200 Z" fill="#A79A88" />
    <path d="M200 100 L152 100 L140 200 L200 200 Z" fill="#958877" />
    <path d="M0 100 L48 100 L48 108 L0 108 Z M152 100 L200 100 L200 108 L152 108 Z" fill="#7FBF6A" />
    <RopeBridge x0={44} x1={156} y0={102} sag={14} />
  </g>
);

const ruecken: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={164} line={null} />
    <Shadow x={98} y={172} rx={46} ry={5} />
    <FlockeBody x={96} y={130} eyes="happy" />
    <Owl x={74} y={97} scale={0.5} eyes="happy" wings="folded" feet={false} />
  </g>
);

const dunkel: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#6E6458" />
    <path d="M0 0 L60 0 Q40 20 30 50 M200 30 Q180 20 160 4" stroke="#857A6C" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M26 200 L26 112 Q26 36 100 36 Q174 36 174 112 L174 200 Z" fill="#14161F" />
    <ellipse cx="84" cy="112" rx="10" ry="8" fill="#FFE066" />
    <ellipse cx="116" cy="112" rx="10" ry="8" fill="#FFE066" />
    <ellipse cx="84" cy="112" rx="3" ry="6" fill="#14161F" />
    <ellipse cx="116" cy="112" rx="3" ry="6" fill="#14161F" />
  </g>
);

// Stop 2: the forest.

const hoch: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#D6ECFA" />
    <Cloud x={36} y={116} scale={0.9} />
    <Cloud x={168} y={142} scale={0.8} />
    <Cloud x={160} y={40} scale={0.6} />
    <rect y="190" width="200" height="10" fill="#A9D49A" />
    <rect x="66" y="166" width="68" height="28" rx="10" fill="#958877" />
    <rect x="72" y="140" width="58" height="28" rx="10" fill="#A79A88" />
    <rect x="76" y="116" width="50" height="26" rx="9" fill="#958877" />
    <rect x="80" y="94" width="42" height="24" rx="8" fill="#A79A88" />
    <rect x="84" y="74" width="34" height="22" rx="8" fill="#958877" />
    <path d="M74 154 h20 M100 128 h16 M90 106 h14" stroke="#C5BBAD" strokeWidth="3" strokeLinecap="round" />
    <Owl x={101} y={46} scale={0.62} eyes="open" wings="raised" />
  </g>
);

const langsam: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EEF5E6" />
    <Hill y={150} fill="#B9DFA5" line={null} />
    <path d="M10 158 h10 M28 158 h10" stroke="#8DBB7A" strokeWidth="4" strokeLinecap="round" />
    <Shadow x={106} y={160} rx={56} />
    <ellipse cx="70" cy="152" rx="10" ry="7" fill="#C8B27A" />
    <ellipse cx="138" cy="152" rx="10" ry="7" fill="#C8B27A" />
    <path d="M150 128 Q166 124 170 112 Q172 100 162 98 Q148 98 146 114 Z" fill="#C8B27A" />
    <circle cx="160" cy="108" r="2.6" fill="#1F2440" />
    <path d="M160 118 Q165 120 168 116" stroke="#6B5A33" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M48 146 L42 150" stroke="#C8B27A" strokeWidth="5" strokeLinecap="round" />
    <path d="M50 146 Q54 92 100 90 Q146 92 152 146 Z" fill="#7FAE5A" />
    <path d="M100 92 L100 146 M76 100 L88 120 L76 146 M124 100 L112 120 L124 146 M88 120 L112 120" stroke="#5F8F3E" strokeWidth="3" fill="none" strokeLinejoin="round" />
    <rect x="46" y="142" width="110" height="8" rx="4" fill="#5F8F3E" />
  </g>
);

const weg: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#A9D49A" />
    <rect width="200" height="44" fill={SKY} />
    <path d="M0 44 Q100 34 200 44 L200 52 L0 52 Z" fill="#97C788" />
    <path d="M64 200 C64 160 150 152 140 118 C132 94 80 92 88 66 C90 58 96 52 100 48 L106 48 C102 54 98 60 98 68 C96 86 148 90 154 118 C162 152 104 166 116 200 Z" fill="#E8D5B0" />
    <ellipse cx="30" cy="80" rx="18" ry="10" fill="#6FAE5C" />
    <ellipse cx="174" cy="70" rx="16" ry="9" fill="#6FAE5C" />
    <ellipse cx="174" cy="176" rx="20" ry="11" fill="#6FAE5C" />
    <path d="M24 140 l4 -10 l4 10 M44 186 l4 -10 l4 10 M176 126 l4 -10 l4 10 M120 70 l4 -10 l4 10" stroke="#6FAE5C" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const springen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <path d="M100 38 Q150 34 204 42" stroke={BRANCH} strokeWidth="10" fill="none" strokeLinecap="round" />
    <ellipse cx="178" cy="30" rx="16" ry="8" fill="#4E9A5B" />
    <ellipse cx="130" cy="28" rx="12" ry="6" fill="#4E9A5B" />
    <path d="M140 54 Q130 66 122 72 M156 58 Q150 70 142 78" stroke={LINE} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="5 6" />
    <Hill y={178} line={null} />
    <g transform="rotate(-32 84 112)">
      <Squirrel x={84} y={112} scale={0.95} pose="leap" />
    </g>
  </g>
);

const hallo: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={158} line={null} />
    <Shadow x={110} y={164} rx={44} />
    <Squirrel x={112} y={128} pose="wave" />
  </g>
);

const mama: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <path d="M0 172 Q100 160 200 172" stroke={BRANCH} strokeWidth="12" fill="none" strokeLinecap="round" />
    <Owl x={82} y={108} scale={1.25} eyes="happy" wings="folded" lashes />
    <Owl x={158} y={143} scale={0.5} eyes="happy" wings="raised" />
    <Heart x={132} y={70} scale={1.1} />
  </g>
);

const gluehwuermchen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <circle cx="30" cy="30" r="2" fill="#FFF3C4" />
    <circle cx="170" cy="22" r="2" fill="#FFF3C4" />
    <circle cx="120" cy="40" r="1.6" fill="#FFF3C4" />
    <path d="M0 168 Q100 150 200 168 L200 200 L0 200 Z" fill="#24315F" />
    <path d="M20 170 l4 -14 l4 14 M170 166 l4 -14 l4 14 M90 160 l4 -12 l4 12" stroke="#34447A" strokeWidth="3" fill="none" strokeLinecap="round" />
    <GlowWorm x={58} y={128} scale={1.5} />
    <GlowWorm x={142} y={96} scale={1.6} flip />
    <GlowWorm x={112} y={160} scale={1.2} />
    <circle cx="40" cy="80" r="3" fill="#FFF3A0" opacity="0.7" />
    <circle cx="170" cy="150" r="2.5" fill="#FFF3A0" opacity="0.7" />
    <circle cx="96" cy="60" r="2.5" fill="#FFF3A0" opacity="0.7" />
  </g>
);

const rufen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={162} line={null} />
    <Shadow x={82} y={160} rx={34} />
    <Owl x={82} y={114} eyes="open" wings="calling" beak="open" />
    <path d="M122 102 Q132 116 122 130 M138 90 Q154 116 138 142 M154 78 Q176 116 154 154" stroke="#3A57D6" strokeWidth="4.5" fill="none" strokeLinecap="round" />
  </g>
);

const huepfen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={186} line={null} />
    <Tree x={22} y={192} scale={1.05} />
    <Tree x={178} y={192} scale={1.05} />
    <path d="M150 104 Q100 22 46 100" stroke={LINE} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="4 8" />
    <path d="M46 100 l-2 -12 M46 100 l10 -6" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
    <Squirrel x={104} y={76} scale={0.85} pose="leap" />
  </g>
);

const lachen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FDEBD8" />
    <Hill y={162} line={null} />
    <Shadow x={100} y={160} rx={34} />
    <Owl x={100} y={112} eyes="happy" wings="hugging" beak="open" />
    <path d="M56 62 l-10 -7 M50 80 l-12 0 M144 62 l10 -7 M150 80 l12 0" stroke="#F2A33A" strokeWidth="3.5" strokeLinecap="round" />
    <Drop x={74} y={100} scale={0.35} fill="#9FCBEA" />
    <Drop x={126} y={100} scale={0.35} fill="#9FCBEA" />
  </g>
);

const treppe: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Hill y={178} line={null} />
    <path d="M14 184 L14 158 L44 158 L44 132 L74 132 L74 106 L104 106 L104 80 L134 80 L134 54 L164 54 L164 28 L194 28 L194 184 Z" fill="#A79A88" />
    <path d="M14 158 h30 M44 132 h30 M74 106 h30 M104 80 h30 M134 54 h30 M164 28 h30" stroke="#C5BBAD" strokeWidth="5" strokeLinecap="round" />
    <path d="M44 158 v26 M74 132 v52 M104 106 v78 M134 80 v104 M164 54 v130 M30 172 h0 M88 150 h16 M150 110 h14 M120 136 h14" stroke="#8C7F6E" strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

const gehen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={152} line={null} />
    <path d="M0 160 Q100 150 200 160 L200 178 Q100 170 0 178 Z" fill="#E8D5B0" />
    <path d="M14 168 a4 4 0 0 1 8 0 M34 164 a4 4 0 0 1 8 0 M52 170 a4 4 0 0 1 8 0" stroke="#B89E72" strokeWidth="3" fill="none" strokeLinecap="round" />
    <FlockeBody x={122} y={124} legs="walk" />
  </g>
);

const laut: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FFF1DF" />
    <path d="M42 84 Q28 110 42 136 M26 72 Q6 110 26 148 M158 84 Q172 110 158 136 M174 72 Q194 110 174 148" stroke="#3A57D6" strokeWidth="5" fill="none" strokeLinecap="round" />
    <Shadow x={100} y={170} rx={46} ry={6} />
    <ellipse cx="100" cy="158" rx="42" ry="12" fill="#C53A3F" />
    <rect x="58" y="102" width="84" height="56" fill="#E5484D" />
    <path d="M58 106 L72 154 L86 106 L100 154 L114 106 L128 154 L142 106" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinejoin="round" />
    <ellipse cx="100" cy="102" rx="42" ry="12" fill="#F3E7D3" stroke="#C9B79C" strokeWidth="3" />
    <path d="M128 34 L108 94 M66 44 L90 94" stroke={BRANCH} strokeWidth="6" strokeLinecap="round" />
    <circle cx="129" cy="31" r="7" fill="#F3E7D3" />
    <circle cx="64" cy="41" r="7" fill="#F3E7D3" />
    <path d="M100 74 L100 60 M84 78 L76 66 M116 78 L124 66" stroke="#F2A33A" strokeWidth="4" strokeLinecap="round" />
  </g>
);

export const STOPS_1_2 = {
  nacht, sonne, schnee, gross, nass, muede, sturm, klein, alt, weiss, gelb, rot, einhorn, eule, laufen, stehen,
  blumenwiese, wiese, hoehle, wasserfall, ast, stein, blume, blaetter, tropfen, hoeren, essen, piepen, fliegen,
  sitzen, gluecklich, nest, lampe, fallen, baum, hause, schneeberg, wald, weit, warm, angst, bruecke, ruecken, dunkel,
  hoch, langsam, weg, springen, hallo, mama, gluehwuermchen, rufen, huepfen, lachen, treppe, gehen, laut,
} satisfies Partial<Record<PictureId, Drawing>>;
