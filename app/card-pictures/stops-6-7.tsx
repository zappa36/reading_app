// The word card pictures first needed at stops 6 and 7 (the Schneeberg and the
// big tree), as drawings for a 200×200 picture, in the style of the approved samples.

import type { PictureId } from "@/lib/card-pictures";
import type { Drawing } from "./index";
import { Flocke, FlockeBody, Flower, GlowWorm, Heart, Hill, Owl, Shadow, Snowflake, Sparkle, Squirrel, Tree } from "./parts";

const SKY = "#E3F0FA";
const WARM = "#FBEFD9";
const NIGHT = "#2E3D73";
const SNOW_SKY = "#DCE8F5";

// Stop 6: the Schneeberg.

const tief: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SNOW_SKY} />
    <Snowflake x={30} y={34} r={6} />
    <Snowflake x={170} y={30} r={7} />
    <Snowflake x={180} y={84} r={5} />
    <FlockeBody x={100} y={116} eyes="scared" />
    <path d="M0 132 Q30 124 60 130 Q76 120 92 130 Q106 122 120 130 Q136 120 150 130 Q176 124 200 128 L200 200 L0 200 Z" fill="#FFFFFF" />
    <path d="M0 160 Q100 148 200 162" stroke="#D3DCEB" strokeWidth="4" fill="none" />
    <path d="M70 140 q10 4 20 0 M110 140 q10 4 20 0" stroke="#D3DCEB" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const kuscheln: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FCEEF3" />
    <path d="M110 76 C76 62 50 82 20 70" stroke="#F7B2D0" strokeWidth="14" fill="none" strokeLinecap="round" />
    <path d="M106 100 C70 92 48 116 14 108" stroke="#F49AC1" strokeWidth="15" fill="none" strokeLinecap="round" />
    <Owl x={70} y={118} scale={0.76} eyes="asleep" wings="hugging" feet={false} />
    <path d="M108 136 C84 140 64 156 22 156" stroke="#E87FAE" strokeWidth="15" fill="none" strokeLinecap="round" />
    <path d="M110 156 C86 166 68 182 38 186" stroke="#F7B2D0" strokeWidth="13" fill="none" strokeLinecap="round" />
    <Flocke x={146} y={128} scale={2.3} eyes="happy" blush />
    <Heart x={36} y={40} scale={0.9} />
    <Heart x={96} y={30} scale={0.7} />
  </g>
);

const tal: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <path d="M-30 164 L48 46 L118 164 Z" fill="#9AA6B8" />
    <path d="M28 76 L48 46 L68 76 Q58 70 48 78 Q38 70 28 76 Z" fill="#FFFFFF" />
    <path d="M84 164 L158 38 L232 164 Z" fill="#8792A6" />
    <path d="M138 72 L158 38 L178 72 Q168 66 158 74 Q148 66 138 72 Z" fill="#FFFFFF" />
    <path d="M0 150 Q50 128 100 134 Q150 128 200 150 L200 200 L0 200 Z" fill="#A9D49A" />
    <path d="M96 134 C88 152 122 164 100 200 L128 200 C146 162 110 152 106 134 Z" fill="#6FB6E8" />
    <Tree x={40} y={164} scale={0.32} />
    <Tree x={160} y={168} scale={0.36} />
    <Tree x={62} y={182} scale={0.3} />
  </g>
);

const riesig: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SKY} />
    <Hill y={186} line={null} />
    <path d="M48 196 C62 150 68 80 62 0 L138 0 C132 80 138 150 152 196 Z" fill="#8A6A47" />
    <path d="M40 196 Q56 186 70 180 M160 196 Q144 186 130 180" stroke="#8A6A47" strokeWidth="10" strokeLinecap="round" />
    <path d="M80 20 Q76 70 82 130 M112 30 Q118 90 112 160 M96 80 Q94 110 98 140" stroke="#6B4E33" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <circle cx="30" cy="0" r="40" fill="#4E9A5B" />
    <circle cx="100" cy="-10" r="44" fill="#3F8A4D" />
    <circle cx="170" cy="0" r="40" fill="#4E9A5B" />
    <Shadow x={174} y={186} rx={12} ry={3} />
    <Owl x={174} y={172} scale={0.36} eyes="open" wings="folded" />
  </g>
);

const flattern: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <g opacity="0.3">
      <Owl x={100} y={106} scale={0.9} eyes="open" wings="spread" feet={false} />
    </g>
    <Owl x={100} y={106} scale={0.9} eyes="open" wings="raised" beak="open" feet={false} />
    <path d="M16 70 q-8 14 0 28 M184 70 q8 14 0 28 M30 56 q-6 10 0 20 M170 56 q6 10 0 20" stroke="#5B6F96" strokeWidth="3" fill="none" strokeLinecap="round" />
    <ellipse cx="60" cy="160" rx="7" ry="3" transform="rotate(-30 60 160)" fill="#B08A5B" />
    <ellipse cx="144" cy="172" rx="7" ry="3" transform="rotate(20 144 172)" fill="#B08A5B" />
  </g>
);

const landen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={SNOW_SKY} />
    <Snowflake x={24} y={30} r={6} />
    <Snowflake x={180} y={40} r={6} />
    <path d="M58 42 l0 -16 M142 42 l0 -16 M100 30 l0 -14" stroke="#9AA3B8" strokeWidth="3" strokeLinecap="round" />
    <path d="M0 152 Q100 140 200 152 L200 200 L0 200 Z" fill="#FFFFFF" />
    <path d="M0 176 Q100 166 200 178" stroke="#D3DCEB" strokeWidth="4" fill="none" />
    <Owl x={100} y={106} scale={0.85} eyes="happy" wings="spread" />
    <circle cx="80" cy="148" r="6" fill="#FFFFFF" stroke="#D3DCEB" strokeWidth="2" />
    <circle cx="120" cy="148" r="6" fill="#FFFFFF" stroke="#D3DCEB" strokeWidth="2" />
    <circle cx="70" cy="140" r="3.5" fill="#FFFFFF" stroke="#D3DCEB" strokeWidth="1.5" />
    <circle cx="130" cy="140" r="3.5" fill="#FFFFFF" stroke="#D3DCEB" strokeWidth="1.5" />
  </g>
);

const weich: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#D6CCEE" />
    <Shadow x={100} y={170} rx={72} ry={8} />
    <path
      d="M34 88 C28 66 48 58 68 62 C88 66 112 66 132 62 C152 58 172 66 166 88 C162 106 162 122 166 140 C172 162 152 170 132 166 C112 162 88 162 68 166 C48 170 28 162 34 140 C38 122 38 106 34 88 Z"
      fill="#FFFFFF"
      stroke="#C9C2DE"
      strokeWidth="3"
    />
    <ellipse cx="100" cy="114" rx="38" ry="22" fill="#EEEAF7" />
    <path d="M62 86 Q100 96 138 86 M62 142 Q100 132 138 142" stroke="#E2DCEF" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M30 70 l-8 -6 M170 70 l8 -6 M30 158 l-8 6 M170 158 l8 6" stroke="#C9C2DE" strokeWidth="3" strokeLinecap="round" />
    <path d="M150 30 q6 -8 12 0 q-6 8 -12 0 M40 34 q5 -7 10 0 q-5 7 -10 0" fill="#FFFFFF" stroke="#C9C2DE" strokeWidth="1.5" />
  </g>
);

// Stop 7: the big tree.

const abend: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#6A5AA8" />
    <path d="M0 50 Q100 40 200 50 L200 200 L0 200 Z" fill="#B65F98" />
    <path d="M0 84 Q100 74 200 84 L200 200 L0 200 Z" fill="#E8708A" />
    <path d="M0 114 Q100 104 200 114 L200 200 L0 200 Z" fill="#F49A5A" />
    <path d="M0 138 Q100 130 200 138 L200 200 L0 200 Z" fill="#FFC46B" />
    <circle cx="100" cy="156" r="32" fill="#FFD86B" />
    <path d="M0 156 Q60 140 110 158 Q160 146 200 156 L200 200 L0 200 Z" fill="#4A3B6E" />
    <path d="M40 60 q6 -6 12 0 q6 -6 12 0 M140 40 q5 -5 10 0 q5 -5 10 0" stroke="#3B2E5A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="170" cy="22" r="2" fill="#FFF3C4" />
  </g>
);

const SKIN = "#E9B48A";

const kind: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <Hill y={170} line={null} />
    <Shadow x={100} y={174} rx={30} ry={4} />
    <rect x="86" y="138" width="11" height="32" rx="4" fill="#3A57D6" />
    <rect x="103" y="138" width="11" height="32" rx="4" fill="#3A57D6" />
    <ellipse cx="90" cy="172" rx="9" ry="5" fill="#6B4E33" />
    <ellipse cx="110" cy="172" rx="9" ry="5" fill="#6B4E33" />
    <path d="M84 106 Q70 124 72 140" stroke="#F2A33A" strokeWidth="10" fill="none" strokeLinecap="round" />
    <circle cx="72" cy="143" r="6" fill={SKIN} />
    <path d="M116 106 Q132 92 136 68" stroke="#F2A33A" strokeWidth="10" fill="none" strokeLinecap="round" />
    <circle cx="137" cy="62" r="7" fill={SKIN} />
    <path d="M150 52 q6 8 0 16 M158 46 q9 14 0 28" stroke="#8A6A47" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <rect x="80" y="98" width="40" height="46" rx="14" fill="#F2A33A" />
    <circle cx="100" cy="76" r="22" fill={SKIN} />
    <path d="M78 74 Q78 50 100 50 Q122 50 122 74 Q114 62 100 64 Q86 62 78 74 Z" fill="#5A3A22" />
    <circle cx="92" cy="78" r="2.8" fill="#1F2440" />
    <circle cx="108" cy="78" r="2.8" fill="#1F2440" />
    <path d="M92 87 Q100 93 108 87" stroke="#9A4A3A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="86" cy="86" r="3" fill="#F2A0A0" opacity="0.7" />
    <circle cx="114" cy="86" r="3" fill="#F2A0A0" opacity="0.7" />
  </g>
);

function Candle({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 2.5} y="134" width="5" height="16" rx="2" fill="#8FA8F5" />
      <path d={`M${x} 124 Q${x + 5} 130 ${x} 134 Q${x - 5} 130 ${x} 124 Z`} fill="#FFC94D" />
    </g>
  );
}

const fest: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#3E4C86" />
    <path d="M84 200 L90 110 L110 110 L116 200 Z" fill="#8A6A47" />
    <ellipse cx="100" cy="64" rx="98" ry="58" fill="#3F7A4D" />
    <path d="M6 82 Q100 118 194 82" stroke="#5A4632" strokeWidth="2" fill="none" />
    {(
      [
        [26, 90, "#FFE38A"], [52, 98, "#F49AC1"], [78, 103, "#8FA8F5"], [100, 104, "#FFE38A"],
        [122, 103, "#F49AC1"], [148, 98, "#8FA8F5"], [174, 90, "#FFE38A"],
      ] as const
    ).map(([x, y, c], i) => (
      <g key={i}>
        <circle cx={x} cy={y + 6} r="10" fill={c} opacity="0.3" />
        <circle cx={x} cy={y + 6} r="5.5" fill={c} />
      </g>
    ))}
    <GlowWorm x={60} y={50} scale={0.6} />
    <GlowWorm x={146} y={44} scale={0.6} flip />
    <rect y="178" width="200" height="22" fill="#4E6F58" />
    <Candle x={86} />
    <Candle x={100} />
    <Candle x={114} />
    <rect x="68" y="150" width="64" height="30" rx="5" fill="#F7E3C4" />
    <path d="M68 156 Q76 164 84 156 Q92 164 100 156 Q108 164 116 156 Q124 164 132 156 L132 150 L68 150 Z" fill="#FFFFFF" />
    <circle cx="80" cy="168" r="3.5" fill="#9A6535" />
    <circle cx="100" cy="170" r="3.5" fill="#9A6535" />
    <circle cx="120" cy="168" r="3.5" fill="#9A6535" />
    <Owl x={36} y={164} scale={0.36} eyes="happy" wings="raised" />
    <Squirrel x={168} y={160} scale={0.38} pose="wave" />
  </g>
);

const tanzen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={NIGHT} />
    <ellipse cx="100" cy="110" rx="60" ry="46" fill="none" stroke="#FFF3A0" strokeWidth="2.5" opacity="0.45" strokeDasharray="6 8" />
    <path d="M152 78 l8 -2 l-1 8" stroke="#FFF3A0" strokeWidth="2.5" fill="none" opacity="0.6" strokeLinecap="round" />
    <path d="M48 142 l-8 2 l1 -8" stroke="#FFF3A0" strokeWidth="2.5" fill="none" opacity="0.6" strokeLinecap="round" />
    <GlowWorm x={100} y={62} scale={1.05} />
    <GlowWorm x={158} y={106} scale={1.05} flip />
    <GlowWorm x={130} y={156} scale={1.05} flip />
    <GlowWorm x={70} y={156} scale={1.05} />
    <GlowWorm x={42} y={106} scale={1.05} />
    <Sparkle x={100} y={110} r={6} />
    <Sparkle x={22} y={34} r={4} />
    <Sparkle x={178} y={30} r={5} />
  </g>
);

const reise: Drawing = () => (
  <g>
    <rect width="200" height="200" fill={WARM} />
    <g transform="rotate(-4 100 100)">
      <rect x="24" y="34" width="152" height="132" rx="6" fill="#F6E7C1" stroke="#D9C38E" strokeWidth="3" />
      <path d="M75 34 L75 166 M125 34 L125 166" stroke="#E8D5A6" strokeWidth="2" />
      <ellipse cx="56" cy="142" rx="24" ry="14" fill="#C9E6B8" />
      <Flower x={46} y={150} color="#F49AC1" scale={0.5} />
      <Flower x={58} y={148} color="#FFC94D" scale={0.5} />
      <Flower x={68} y={152} color="#8FA8F5" scale={0.5} />
      <path d="M88 116 L102 92 L116 116 Z" fill="#B9C2D0" />
      <path d="M97 101 L102 92 L107 101 Z" fill="#FFFFFF" />
      <path d="M60 128 C80 140 90 120 104 124 C124 130 128 100 144 86" stroke="#C2582A" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray="2 7" />
      <Tree x={148} y={86} scale={0.38} />
    </g>
  </g>
);

const freund: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#EAF4FB" />
    <Hill y={166} line={null} />
    <Shadow x={86} y={174} rx={42} ry={5} />
    <FlockeBody x={84} y={134} scale={0.85} eyes="happy" mouth="smile" />
    <Owl x={72} y={109} scale={0.42} eyes="happy" wings="raised" feet={false} />
    <Squirrel x={160} y={140} scale={0.55} pose="wave" />
    <GlowWorm x={128} y={180} scale={0.8} />
    <GlowWorm x={32} y={182} scale={0.7} flip />
    <Heart x={100} y={28} scale={0.9} />
    <Heart x={140} y={46} scale={0.7} />
  </g>
);

export const STOPS_6_7 = {
  tief, kuscheln, tal, riesig, flattern, landen, weich, abend, kind, fest, tanzen, reise, freund,
} satisfies Partial<Record<PictureId, Drawing>>;
