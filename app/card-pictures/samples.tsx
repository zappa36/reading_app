// The nine sample pictures approved on the design canvas
// (docs/superpowers/specs/2026-12-03-word-card-samples/), as drawings for a 200×200 picture.

import type { PictureId } from "@/lib/card-pictures";
import type { Drawing } from "./index";
import { Owl } from "./parts";

const berg: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E3F0FA" />
    <circle cx="164" cy="42" r="16" fill="#FFC94D" />
    <path d="M10 160 L70 80 L120 160 Z" fill="#B9C2D0" />
    <path d="M70 80 L82 100 L75 96 L69 103 L62 96 L55 100 Z" fill="#FFFFFF" />
    <path d="M50 160 L110 40 L175 160 Z" fill="#9AA6B8" />
    <path d="M110 40 L175 160 L126 160 Z" fill="#7F8BA0" />
    <path d="M110 40 L129 76 L120 70 L111 80 L102 70 L92 76 Z" fill="#FFFFFF" />
    <path d="M110 40 L129 76 L120 70 Z" fill="#E1E7F0" />
    <path d="M0 155 Q100 140 200 155 L200 200 L0 200 Z" fill="#C9E6B8" />
    <path d="M0 172 Q100 160 200 172" stroke="#B4DA9F" strokeWidth="4" fill="none" />
  </g>
);

const hund: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FBEFD9" />
    <path d="M0 150 Q100 138 200 150 L200 200 L0 200 Z" fill="#C9E6B8" />
    <ellipse cx="98" cy="167" rx="56" ry="6" fill="#000000" opacity="0.08" />
    <path d="M136 104 Q162 92 160 66" stroke="#B57D48" strokeWidth="10" fill="none" strokeLinecap="round" />
    <rect x="80" y="122" width="12" height="42" rx="6" fill="#9E6A3B" />
    <rect x="128" y="122" width="12" height="42" rx="6" fill="#9E6A3B" />
    <rect x="56" y="94" width="88" height="44" rx="22" fill="#C38B55" />
    <path d="M66 101 Q100 94 134 101" stroke="#E2B582" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
    <rect x="64" y="122" width="12" height="44" rx="6" fill="#C38B55" />
    <rect x="114" y="122" width="12" height="44" rx="6" fill="#C38B55" />
    <circle cx="56" cy="80" r="25" fill="#C38B55" />
    <ellipse cx="34" cy="90" rx="15" ry="11" fill="#EBCB9F" />
    <ellipse cx="22" cy="86" rx="6" ry="5" fill="#2B2420" />
    <path d="M28 98 Q34 103 41 99" stroke="#2B2420" strokeWidth="2" fill="none" strokeLinecap="round" />
    <ellipse cx="36" cy="105" rx="4" ry="5" fill="#F07C8C" />
    <circle cx="50" cy="73" r="4" fill="#1F2440" />
    <circle cx="51.3" cy="71.7" r="1.3" fill="#FFFFFF" />
    <path d="M60 58 Q84 55 79 93 Q66 91 60 58 Z" fill="#7A4E2A" />
  </g>
);

const fluss: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#CFE8BF" />
    <rect width="200" height="58" fill="#E3F0FA" />
    <path d="M0 62 Q50 40 100 58 Q150 42 200 60 L200 66 L0 66 Z" fill="#A9D49A" />
    <rect x="168" y="62" width="6" height="16" fill="#8A6A47" />
    <circle cx="171" cy="56" r="14" fill="#4E9A5B" />
    <path d="M92 58 C80 84 130 96 112 126 C95 152 35 160 24 200 L116 200 C126 166 178 150 160 122 C146 96 102 84 106 58 Z" fill="#6FB6E8" />
    <path d="M98 68 C94 82 118 92 112 108" stroke="#BFE3FA" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M64 176 q10 -6 20 0 M94 152 q8 -5 16 0 M120 130 q7 -4 14 0" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.9" />
    <ellipse cx="22" cy="178" rx="9" ry="6" fill="#A79A88" />
    <ellipse cx="152" cy="186" rx="10" ry="6" fill="#A79A88" />
    <ellipse cx="172" cy="120" rx="6" ry="4" fill="#A79A88" />
    <path d="M40 152 L42 128 M46 152 L50 124 M52 152 L53 132" stroke="#4E9A5B" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const eichhoernchen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FBEFD9" />
    <path d="M0 156 Q100 144 200 156 L200 200 L0 200 Z" fill="#C9E6B8" />
    <ellipse cx="104" cy="167" rx="52" ry="6" fill="#000000" opacity="0.08" />
    <path d="M112 156 C150 162 182 132 176 96 C171 62 140 40 116 52 C100 60 104 82 120 84 C136 86 146 98 140 116 C134 134 116 140 104 146 Z" fill="#C2582A" />
    <path d="M124 66 C142 62 160 80 162 100 C164 120 150 140 128 148" stroke="#E08A55" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
    <ellipse cx="96" cy="126" rx="27" ry="33" fill="#D7703A" />
    <ellipse cx="86" cy="132" rx="14" ry="23" fill="#F3D2AE" />
    <ellipse cx="108" cy="158" rx="14" ry="6" fill="#C2582A" />
    <ellipse cx="82" cy="159" rx="11" ry="5" fill="#C2582A" />
    <path d="M70 70 L70 50 L80 64 Z" fill="#B24E22" />
    <circle cx="80" cy="84" r="21" fill="#D7703A" />
    <path d="M84 67 L92 44 L99 67 Z" fill="#D7703A" />
    <path d="M89 52 L92 39 L95 52 Z" fill="#9C3F18" />
    <ellipse cx="64" cy="90" rx="10" ry="8" fill="#F3D2AE" />
    <circle cx="56" cy="88" r="3.2" fill="#3B2A20" />
    <circle cx="76" cy="79" r="4.2" fill="#1F2440" />
    <circle cx="77.4" cy="77.6" r="1.4" fill="#FFFFFF" />
    <ellipse cx="66" cy="115" rx="9" ry="10" fill="#9A6535" />
    <path d="M57 111 Q66 100 75 111 Z" fill="#6B4424" />
    <ellipse cx="75" cy="110" rx="5" ry="4" fill="#D7703A" />
    <ellipse cx="75" cy="121" rx="5" ry="4" fill="#D7703A" />
  </g>
);

const fisch: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#D6ECFA" />
    <path d="M0 172 Q100 160 200 172 L200 200 L0 200 Z" fill="#E9DDC2" />
    <path d="M30 178 Q20 152 32 132 Q44 112 34 94" stroke="#4E9A5B" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M172 178 Q184 154 172 134" stroke="#3F8A4D" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M80 72 Q100 50 122 74 Z" fill="#E59A2C" />
    <path d="M140 100 L176 74 L168 100 L176 126 Z" fill="#E59A2C" />
    <ellipse cx="96" cy="100" rx="50" ry="32" fill="#F2B33D" />
    <path d="M92 70 Q84 100 92 130" stroke="#E59A2C" strokeWidth="7" fill="none" />
    <path d="M116 74 Q110 100 116 126" stroke="#E59A2C" strokeWidth="7" fill="none" />
    <path d="M70 80 Q90 72 112 76" stroke="#F8D27E" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="66" cy="94" r="8" fill="#FFFFFF" />
    <circle cx="64" cy="94" r="4.5" fill="#1F2440" />
    <path d="M48 106 Q54 111 59 106" stroke="#9A5A1A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="38" cy="72" r="6" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
    <circle cx="30" cy="54" r="4" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
    <circle cx="40" cy="38" r="3" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
  </g>
);

const schnecke: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E7F3DC" />
    <path d="M8 162 Q100 122 192 162 Q100 192 8 162 Z" fill="#7FBF6A" />
    <path d="M20 162 Q100 152 180 162" stroke="#5FA14C" strokeWidth="3" fill="none" />
    <path d="M34 154 C34 140 46 134 60 136 L150 136 C162 136 168 148 170 154 Z" fill="#E9C9A6" />
    <path d="M44 142 C40 120 48 102 62 102 C72 102 76 114 74 136 Z" fill="#E9C9A6" />
    <path d="M54 104 L46 76 M64 103 L70 74" stroke="#D9B48C" strokeWidth="4" strokeLinecap="round" />
    <circle cx="46" cy="74" r="5" fill="#1F2440" />
    <circle cx="70" cy="72" r="5" fill="#1F2440" />
    <path d="M56 124 Q62 128 68 124" stroke="#9A6B43" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="118" cy="104" r="40" fill="#C98A4B" />
    <circle cx="118" cy="104" r="40" fill="none" stroke="#A86E35" strokeWidth="3" />
    <path d="M118 104 C118 98 128 98 128 106 C128 116 112 118 108 106 C104 92 124 84 134 96 C146 110 132 134 112 130 C92 126 86 100 100 86" stroke="#8C5A2B" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M94 76 Q110 66 128 70" stroke="#DDA56A" strokeWidth="4" fill="none" strokeLinecap="round" />
  </g>
);

const singen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#FFF1C4" />
    <path d="M40 10 L40 2 M40 70 L40 78 M10 40 L2 40 M70 40 L78 40 M19 19 L13 13 M61 19 L67 13 M19 61 L13 67 M61 61 L67 67" stroke="#FFB627" strokeWidth="4" strokeLinecap="round" />
    <circle cx="40" cy="40" r="18" fill="#FFC94D" />
    <path d="M0 162 Q100 150 200 162 L200 200 L0 200 Z" fill="#B9DFA5" />
    <circle cx="28" cy="180" r="5" fill="#F49AC1" />
    <circle cx="174" cy="184" r="5" fill="#FFFFFF" />
    <ellipse cx="100" cy="158" rx="34" ry="5" fill="#000000" opacity="0.08" />
    <Owl x={100} y={112} eyes="happy" wings="raised" beak="open" />
    <path d="M154 30 L154 58 M154 30 L172 26 L172 54" stroke="#3A57D6" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx="149" cy="59" rx="6" ry="4.5" fill="#3A57D6" />
    <ellipse cx="167" cy="55" rx="6" ry="4.5" fill="#3A57D6" />
    <path d="M182 74 L182 96 M182 74 Q191 78 189 86" stroke="#3A57D6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <ellipse cx="177" cy="97" rx="6" ry="4.5" fill="#3A57D6" />
  </g>
);

const schlafen: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#2E3D73" />
    <circle cx="40" cy="40" r="18" fill="#FFF3C4" />
    <circle cx="49" cy="34" r="16" fill="#2E3D73" />
    <circle cx="92" cy="24" r="2" fill="#FFF3C4" />
    <circle cx="124" cy="46" r="2" fill="#FFF3C4" />
    <circle cx="178" cy="28" r="2.5" fill="#FFF3C4" />
    <circle cx="22" cy="96" r="2" fill="#FFF3C4" />
    <circle cx="182" cy="104" r="2" fill="#FFF3C4" />
    <circle cx="24" cy="124" r="2.5" fill="#FFF3C4" />
    <path d="M0 160 Q100 150 200 166" stroke="#6B4E33" strokeWidth="12" fill="none" strokeLinecap="round" />
    <ellipse cx="22" cy="150" rx="12" ry="6" fill="#4E9A5B" />
    <ellipse cx="184" cy="154" rx="12" ry="6" fill="#4E9A5B" />
    <Owl x={100} y={108} eyes="asleep" wings="folded" feet={false} />
    <path d="M44 132 Q100 118 156 132 Q150 166 100 168 Q50 166 44 132 Z" fill="#9A7350" />
    <path d="M50 138 L150 134 M54 148 L146 150 M62 158 L138 160" stroke="#7A5638" strokeWidth="3" strokeLinecap="round" />
    <path d="M46 134 L36 128 M154 134 L166 126" stroke="#9A7350" strokeWidth="4" strokeLinecap="round" />
    <path d="M140 66 h12 l-12 12 h12 M158 48 h9 l-9 9 h9" stroke="#FFF3C4" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const zittern: Drawing = () => (
  <g>
    <rect width="200" height="200" fill="#E3EAF5" />
    <path d="M8 58 q18 -6 36 0 M14 70 q14 -5 28 0" stroke="#AFC0DA" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="24" cy="28" r="4" fill="#FFFFFF" />
    <circle cx="62" cy="18" r="3" fill="#FFFFFF" />
    <circle cx="120" cy="14" r="3.5" fill="#FFFFFF" />
    <circle cx="152" cy="30" r="4" fill="#FFFFFF" />
    <circle cx="184" cy="56" r="3" fill="#FFFFFF" />
    <circle cx="18" cy="100" r="3.5" fill="#FFFFFF" />
    <circle cx="182" cy="120" r="4" fill="#FFFFFF" />
    <circle cx="36" cy="132" r="3" fill="#FFFFFF" />
    <path d="M0 152 Q100 138 200 152 L200 200 L0 200 Z" fill="#FFFFFF" />
    <path d="M0 172 Q100 162 200 174" stroke="#D3DCEB" strokeWidth="4" fill="none" />
    <ellipse cx="100" cy="156" rx="34" ry="5" fill="#C9D3E4" opacity="0.8" />
    <Owl x={100} y={110} eyes="worried" wings="hugging" />
    <path d="M56 84 q-6 8 0 16 M47 79 q-9 13 0 26" stroke="#5B6F96" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M144 84 q6 8 0 16 M153 79 q9 13 0 26" stroke="#5B6F96" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

export const SAMPLES = { berg, hund, fluss, eichhoernchen, fisch, schnecke, singen, schlafen, zittern } satisfies Partial<Record<PictureId, Drawing>>;
