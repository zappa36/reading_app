// The story's characters, drawn the same way in every word card picture
// (and matching the story map). Each is drawn around its own centre (x, y).

const OWL_COLORS = { body: "#B08A5B", belly: "#DCC39A", wing: "#8F6D45", beak: "#FFC94D", feet: "#E0A030", eye: "#1F2440" };

const WINGS = {
  folded: ["M-32 -6 Q-44 14 -26 32 Q-30 12 -32 -6 Z", "M32 -6 Q44 14 26 32 Q30 12 32 -6 Z"],
  raised: ["M-31 -4 Q-52 -12 -50 -32 Q-40 -14 -26 -12 Z", "M31 -4 Q52 -12 50 -32 Q40 -14 26 -12 Z"],
  hugging: ["M-33 -8 Q-40 22 -3 32 Q-18 14 -33 -8 Z", "M33 -8 Q40 22 3 32 Q18 14 33 -8 Z"],
  spread: [
    "M-30 -10 Q-58 -34 -86 -22 Q-74 -14 -78 -4 Q-64 -8 -62 4 Q-48 -2 -28 12 Z",
    "M30 -10 Q58 -34 86 -22 Q74 -14 78 -4 Q64 -8 62 4 Q48 -2 28 12 Z",
  ],
  calling: ["M-32 6 Q-30 -12 -9 -7 Q-8 2 -22 18 Z", "M32 6 Q30 -12 9 -7 Q8 2 22 18 Z"],
} as const;

/** The little owl (Mama Eule is the same owl, bigger). */
export function Owl({
  x,
  y,
  scale = 1,
  eyes,
  wings,
  beak = "closed",
  feet = true,
  colors,
  lashes = false,
}: {
  x: number;
  y: number;
  scale?: number;
  eyes: "open" | "worried" | "happy" | "asleep";
  wings: keyof typeof WINGS;
  beak?: "closed" | "open";
  feet?: boolean;
  colors?: Partial<typeof OWL_COLORS>; // e.g. the grey grandfather owl
  lashes?: boolean; // Mama Eule
}) {
  const OWL = { ...OWL_COLORS, ...colors };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {feet && (
        <path
          d="M-12 38 l-4 7 M-12 38 l0 8 M-12 38 l4 7 M12 38 l-4 7 M12 38 l0 8 M12 38 l4 7"
          stroke={OWL.feet}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      <path d="M-26 -30 L-32 -50 L-12 -37 Z" fill={OWL.body} />
      <path d="M26 -30 L32 -50 L12 -37 Z" fill={OWL.body} />
      <ellipse cx="0" cy="0" rx="34" ry="40" fill={OWL.body} />
      <ellipse cx="0" cy="12" rx="22" ry="25" fill={OWL.belly} />
      <path d="M-9 8 l4 4 l4 -4 M1 8 l4 4 l4 -4 M-4 20 l4 4 l4 -4" stroke={OWL.body} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d={WINGS[wings][0]} fill={OWL.wing} />
      <path d={WINGS[wings][1]} fill={OWL.wing} />
      {lashes && (
        <path d="M-22 -24 l-4 -4 M-15 -27 l-1 -5 M-8 -26 l2 -5 M22 -24 l4 -4 M15 -27 l1 -5 M8 -26 l-2 -5" stroke={OWL.eye} strokeWidth="2" strokeLinecap="round" />
      )}
      <circle cx="-13" cy="-14" r="12" fill="#FFFFFF" />
      <circle cx="13" cy="-14" r="12" fill="#FFFFFF" />
      {(eyes === "open" || eyes === "worried") && (
        <>
          <circle cx="-12" cy="-13" r="5.5" fill={OWL.eye} />
          <circle cx="12" cy="-13" r="5.5" fill={OWL.eye} />
          <circle cx="-10.5" cy="-14.5" r="1.6" fill="#FFFFFF" />
          <circle cx="13.5" cy="-14.5" r="1.6" fill="#FFFFFF" />
        </>
      )}
      {eyes === "worried" && <path d="M-23 -27 L-8 -31 M23 -27 L8 -31" stroke="#6B4E33" strokeWidth="3" strokeLinecap="round" />}
      {eyes === "happy" && (
        <path d="M-19 -12 Q-13 -20 -7 -12 M7 -12 Q13 -20 19 -12" stroke={OWL.eye} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {eyes === "asleep" && (
        <path d="M-19 -15 Q-13 -9 -7 -15 M7 -15 Q13 -9 19 -15" stroke={OWL.eye} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {beak === "closed" ? (
        <path d="M-5 -4 L0 5 L5 -4 Z" fill={OWL.beak} />
      ) : (
        <>
          <path d="M-6 -4 L6 -4 L0 3 Z" fill={OWL.beak} />
          <ellipse cx="0" cy="5" rx="4" ry="3" fill="#7A2E2E" />
          <path d="M-4 7 L4 7 L0 12 Z" fill="#F0A92B" />
        </>
      )}
    </g>
  );
}

/** Flocke, the little white unicorn, as on the story map (facing right): her head. */
export function Flocke({
  x,
  y,
  scale = 2.5,
  eyes = "open",
  mouth = "closed",
  blush = false,
  ear = "normal",
}: {
  x: number;
  y: number;
  scale?: number;
  eyes?: "open" | "happy" | "closed" | "scared";
  mouth?: "closed" | "smile" | "yawn" | "scared";
  blush?: boolean;
  ear?: "normal" | "up"; // up: listening
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {ear === "up" ? (
        <>
          <path d="M-16 -13 L-12 -36 L-3 -12 Z" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" strokeLinejoin="round" />
          <path d="M-12.5 -16 L-11.5 -29 L-7 -15 Z" fill="#F9C6D9" />
        </>
      ) : (
        <path d="M-14 -14 L-9 -26 L-4 -12 Z" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" strokeLinejoin="round" />
      )}
      <ellipse cx="0" cy="2" rx="20" ry="17" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" />
      <ellipse cx="13" cy="10" rx="11" ry="8" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" />
      <path d="M-2 -13 L4 -38 L10 -12 Z" fill="#FFC94D" stroke="#D9A21E" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-18 -8 C -27 2, -25 16, -16 24" stroke="#F49AC1" strokeWidth="7" fill="none" strokeLinecap="round" />
      {blush && <ellipse cx="7" cy="7" rx="3.4" ry="2.2" fill="#F9C6D9" />}
      {eyes === "open" && <circle cx="5" cy="-1" r="2.8" fill="#1F2440" />}
      {eyes === "happy" && <path d="M1.5 0 Q5 -4.5 8.5 0" stroke="#1F2440" strokeWidth="1.8" fill="none" strokeLinecap="round" />}
      {eyes === "closed" && <path d="M1.5 -1.5 Q5 2 8.5 -1.5" stroke="#1F2440" strokeWidth="1.8" fill="none" strokeLinecap="round" />}
      {eyes === "scared" && (
        <>
          <circle cx="5" cy="-1" r="4.4" fill="#FFFFFF" stroke="#1F2440" strokeWidth="1" />
          <circle cx="5.6" cy="-0.6" r="1.9" fill="#1F2440" />
          <path d="M0.5 -8.5 L9 -7" stroke="#1F2440" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {mouth === "smile" && <path d="M13 13 Q17.5 17 22 12.5" stroke="#9AA3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" />}
      {mouth === "yawn" && (
        <>
          <ellipse cx="18" cy="13" rx="3.8" ry="4.6" fill="#7A2E2E" />
          <ellipse cx="18" cy="15.6" rx="2.2" ry="1.5" fill="#E86A7A" />
        </>
      )}
      {mouth === "scared" && <ellipse cx="18.5" cy="13.5" rx="2" ry="2.6" fill="#7A2E2E" />}
    </g>
  );
}

/** Leg angles (degrees): far back, near back, far front, near front. */
const LEGS = {
  stand: [0, 0, 0, 0],
  walk: [16, -8, 12, -18],
  run: [44, 26, -28, -48],
} as const;

/** Flocke from head to hooves (facing right), her head as above. About 135 tall and 120 wide at scale 1. */
export function FlockeBody({
  x,
  y,
  scale = 1,
  legs = "stand",
  ...head
}: {
  x: number;
  y: number;
  scale?: number;
  legs?: keyof typeof LEGS;
  eyes?: "open" | "happy" | "closed" | "scared";
  mouth?: "closed" | "smile" | "yawn" | "scared";
  blush?: boolean;
}) {
  const hips = [
    [-22, 8],
    [-12, 10],
    [14, 10],
    [24, 8],
  ] as const;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-30 -8 C-50 -12 -56 8 -46 28" stroke="#F49AC1" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M-30 -2 C-42 6 -44 18 -38 30" stroke="#F49AC1" strokeWidth="6" fill="none" strokeLinecap="round" />
      {hips.map(([hx, hy], i) => (
        <g key={i} transform={`translate(${hx} ${hy}) rotate(${LEGS[legs][i]})`}>
          <rect x="-4.5" y="0" width="9" height="32" rx="4.5" fill={i % 2 === 0 ? "#EEF1F6" : "#FFFFFF"} stroke="#9AA3B8" strokeWidth="2" />
          <rect x="-4.5" y="26" width="9" height="7" rx="3" fill="#C7CEDC" stroke="#9AA3B8" strokeWidth="2" />
        </g>
      ))}
      <ellipse cx="0" cy="0" rx="34" ry="20" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" />
      <path d="M10 -12 L20 -44 L44 -38 L32 -2 Z" fill="#FFFFFF" />
      <path d="M12 -18.8 L20 -44 M44 -38 L33 -4.9" stroke="#9AA3B8" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Flocke x={34} y={-44} scale={1.25} {...head} />
    </g>
  );
}

const SQUIRREL = { fur: "#D7703A", dark: "#C2582A", belly: "#F3D2AE", ear: "#B24E22", inner: "#9C3F18", light: "#E08A55" };

/** The squirrel (facing left), as in the approved sample; `leap` is stretched out in the air. */
export function Squirrel({ x, y, scale = 1, pose }: { x: number; y: number; scale?: number; pose: "wave" | "leap" }) {
  const c = SQUIRREL;
  const eye = (cx: number, cy: number) => (
    <>
      <circle cx={cx} cy={cy} r="4.2" fill="#1F2440" />
      <circle cx={cx + 1.4} cy={cy - 1.4} r="1.4" fill="#FFFFFF" />
    </>
  );
  if (pose === "leap") {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path d="M18 -6 C40 -22 70 -38 88 -24 C102 -12 96 12 78 10 C66 9 56 2 44 6 C34 9 26 12 18 12 Z" fill={c.dark} />
        <path d="M40 -16 C58 -28 80 -30 86 -16" stroke={c.light} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="26" cy="16" rx="15" ry="6" transform="rotate(28 26 16)" fill={c.dark} />
        <ellipse cx="0" cy="0" rx="31" ry="20" fill={c.fur} />
        <ellipse cx="-4" cy="9" rx="20" ry="8" fill={c.belly} />
        <ellipse cx="-30" cy="14" rx="13" ry="5" transform="rotate(-24 -30 14)" fill={c.fur} />
        <path d="M-40 -24 L-46 -44 L-32 -32 Z" fill={c.ear} />
        <circle cx="-34" cy="-12" r="18" fill={c.fur} />
        <path d="M-31 -27 L-25 -48 L-19 -27 Z" fill={c.fur} />
        <path d="M-27 -38 L-25 -50 L-22 -38 Z" fill={c.inner} />
        <ellipse cx="-48" cy="-7" rx="9" ry="7" fill={c.belly} />
        <circle cx="-55" cy="-9" r="3" fill="#3B2A20" />
        {eye(-37, -16)}
        <path d="M-51 -1 Q-47 2 -43 -1" stroke="#3B2A20" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M16 30 C54 36 86 6 80 -30 C75 -64 44 -86 20 -74 C4 -66 8 -44 24 -42 C40 -40 50 -28 44 -10 C38 8 20 14 8 20 Z" fill={c.dark} />
      <path d="M28 -60 C46 -64 64 -46 66 -26 C68 -6 54 14 32 22" stroke={c.light} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="0" cy="0" rx="27" ry="33" fill={c.fur} />
      <ellipse cx="-10" cy="6" rx="14" ry="23" fill={c.belly} />
      <ellipse cx="12" cy="32" rx="14" ry="6" fill={c.dark} />
      <ellipse cx="-14" cy="33" rx="11" ry="5" fill={c.dark} />
      <path d="M-18 -14 Q-36 -28 -46 -48" stroke={c.fur} strokeWidth="10" fill="none" strokeLinecap="round" />
      <circle cx="-48" cy="-53" r="7.5" fill={c.fur} />
      <path d="M-62 -60 Q-68 -52 -62 -44 M-70 -66 Q-79 -52 -70 -38" stroke="#8A6A47" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M-26 -56 L-26 -76 L-16 -62 Z" fill={c.ear} />
      <circle cx="-16" cy="-42" r="21" fill={c.fur} />
      <path d="M-12 -59 L-4 -82 L3 -59 Z" fill={c.fur} />
      <path d="M-7 -74 L-4 -87 L-1 -74 Z" fill={c.inner} />
      <ellipse cx="-32" cy="-36" rx="10" ry="8" fill={c.belly} />
      <circle cx="-40" cy="-38" r="3.2" fill="#3B2A20" />
      {eye(-20, -47)}
      <path d="M-38 -31 Q-33 -27 -28 -31" stroke="#3B2A20" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="-21" cy="-5" rx="5" ry="4" fill={c.fur} />
    </g>
  );
}

/** A glow-worm (facing right) with its glowing tail. */
export function GlowWorm({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <circle cx="-19" cy="4" r="16" fill="#FFF3A0" opacity="0.35" />
      <circle cx="-19" cy="4" r="7.5" fill="#FFE14D" />
      <circle cx="-8" cy="2" r="7.5" fill="#9BCB5A" />
      <circle cx="2" cy="-1" r="8" fill="#9BCB5A" />
      <path d="M10 -14 L6 -22 M16 -15 L18 -23" stroke="#6E9A3A" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="6" cy="-22" r="1.8" fill="#6E9A3A" />
      <circle cx="18" cy="-23" r="1.8" fill="#6E9A3A" />
      <circle cx="13" cy="-6" r="9" fill="#A9D468" />
      <circle cx="16" cy="-8" r="2.2" fill="#1F2440" />
      <path d="M13 -2 Q16 1 19.5 -2.5" stroke="#1F2440" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  );
}

// Scenery used by many pictures.

export function Shadow({ x, y, rx, ry = 5 }: { x: number; y: number; rx: number; ry?: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#000000" opacity="0.08" />;
}

/** The grass at the bottom of a picture, its top edge at about `y`. */
export function Hill({ y = 156, fill = "#C9E6B8", line = "#B4DA9F" }: { y?: number; fill?: string; line?: string | null }) {
  return (
    <>
      <path d={`M0 ${y} Q100 ${y - 12} 200 ${y} L200 200 L0 200 Z`} fill={fill} />
      {line && <path d={`M0 ${y + 16} Q100 ${y + 6} 200 ${y + 16}`} stroke={line} strokeWidth="4" fill="none" />}
    </>
  );
}

/** A round leafy tree; (x, y) is the foot of the trunk. About 108 tall at scale 1. */
export function Tree({ x, y, scale = 1, crown = "#4E9A5B", trunk = "#8A6A47" }: { x: number; y: number; scale?: number; crown?: string; trunk?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-7 0 L-5 -46 L5 -46 L7 0 Z" fill={trunk} />
      <path d="M-3 -30 L-16 -46 M3 -36 L15 -50" stroke={trunk} strokeWidth="4" strokeLinecap="round" />
      <circle cx="-22" cy="-58" r="24" fill={crown} />
      <circle cx="22" cy="-60" r="24" fill={crown} />
      <circle cx="0" cy="-80" r="28" fill={crown} />
      <circle cx="12" cy="-70" r="18" fill="#FFFFFF" opacity="0.12" />
    </g>
  );
}

/** A fir tree; (x, y) is the foot of the trunk. About 110 tall at scale 1. */
export function Pine({ x, y, scale = 1, fill = "#4E9A5B" }: { x: number; y: number; scale?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-5" y="-16" width="10" height="16" fill="#8A6A47" />
      <path d="M0 -110 L-20 -70 L-12 -70 L-28 -40 L-18 -40 L-34 -14 L34 -14 L18 -40 L28 -40 L12 -70 L20 -70 Z" fill={fill} />
    </g>
  );
}

/** A flower on its stem; (x, y) is the foot of the stem. */
export function Flower({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  const petals = [
    [0, -6.5],
    [6.2, -2],
    [3.8, 5.3],
    [-3.8, 5.3],
    [-6.2, -2],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0 L0 -24" stroke="#4E9A5B" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 -10 Q8 -16 12 -12 Q6 -6 0 -10 Z" fill="#5FA14C" />
      {petals.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py - 28} r="5.2" fill={color} />
      ))}
      <circle cx="0" cy="-28" r="4" fill={color === "#FFC94D" ? "#E0812B" : "#FFC94D"} />
    </g>
  );
}

export function Cloud({ x, y, scale = 1, fill = "#FFFFFF" }: { x: number; y: number; scale?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
      <circle cx="-14" cy="0" r="10" />
      <circle cx="0" cy="-6" r="13" />
      <circle cx="14" cy="0" r="10" />
      <ellipse cx="0" cy="4" rx="24" ry="7" />
    </g>
  );
}

/** A grey stone; (x, y) is the middle of its bottom. About 52 wide at scale 1. */
export function Stone({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="1" rx="28" ry="4" fill="#000000" opacity="0.08" />
      <path d="M-26 0 C-28 -14 -16 -24 -2 -24 C14 -24 26 -14 26 0 Z" fill="#A79A88" />
      <path d="M8 -23 C20 -18 26 -10 26 0 L12 0 C16 -8 14 -16 8 -23 Z" fill="#958877" />
      <path d="M-15 -14 Q-6 -20 4 -19" stroke="#C5BBAD" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** A water drop; (x, y) is its middle. About 20 wide at scale 1. */
export function Drop({ x, y, scale = 1, fill = "#6FB6E8" }: { x: number; y: number; scale?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 -15 C6 -7 10 -1 10 4 A10 10 0 0 1 -10 4 C-10 -1 -6 -7 0 -15 Z" fill={fill} />
      <ellipse cx="-4" cy="3" rx="2.2" ry="3.6" fill="#FFFFFF" opacity="0.7" />
    </g>
  );
}

/** A sun with rays. */
export function Sun({ x, y, r = 18 }: { x: number; y: number; r?: number }) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return `M${(x + c * (r + 8)).toFixed(1)} ${(y + s * (r + 8)).toFixed(1)} L${(x + c * (r + 17)).toFixed(1)} ${(y + s * (r + 17)).toFixed(1)}`;
  }).join(" ");
  return (
    <>
      <path d={rays} stroke="#FFB627" strokeWidth="4" strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill="#FFC94D" />
    </>
  );
}

/** A four-pointed sparkle (stars, magic, glitter). */
export function Sparkle({ x, y, r, fill = "#FFF3C4" }: { x: number; y: number; r: number; fill?: string }) {
  const k = r * 0.22;
  return (
    <path
      d={`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`}
      fill={fill}
    />
  );
}

export function Heart({ x, y, scale = 1, fill = "#F06C9B" }: { x: number; y: number; scale?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 8 C-12 -1 -14 -10 -7 -13.5 C-3 -15.5 0 -12.5 0 -10 C0 -12.5 3 -15.5 7 -13.5 C14 -10 12 -1 0 8 Z"
      fill={fill}
    />
  );
}

export function Snowflake({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  const a = (r * 0.87).toFixed(1);
  const b = (r / 2).toFixed(1);
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={`M0 ${-r} L0 ${r} M${-a} ${-b} L${a} ${b} M${-a} ${b} L${a} ${-b}`}
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  );
}

/** Points along a quadratic curve, for planks and stepping stones. */
export function along(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t ** 2 * y1;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  });
}

/** A rope bridge from (x0, y0) to (x1, y0), sagging to `sag` in the middle. */
export function RopeBridge({ x0, x1, y0, sag }: { x0: number; x1: number; y0: number; sag: number }) {
  const cx = (x0 + x1) / 2;
  const planks = along(x0, y0, cx, y0 + 2 * sag, x1, y0, 11);
  const rail = y0 - 30;
  return (
    <g>
      <path d={`M${x0} ${rail} Q${cx} ${rail + 2 * sag} ${x1} ${rail}`} stroke="#8A6A47" strokeWidth="3" fill="none" />
      {planks.map(([px, py], i) => {
        const t = (i + 0.5) / planks.length;
        const ry = (1 - t) ** 2 * rail + 2 * t * (1 - t) * (rail + 2 * sag) + t ** 2 * rail;
        return <path key={`r${i}`} d={`M${px} ${py} L${px} ${ry.toFixed(1)}`} stroke="#8A6A47" strokeWidth="1.5" />;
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

/** A leaf on its stalk; (x, y) is the foot of the stalk. */
export function Leaf({ x, y, angle, fill, scale = 1 }: { x: number; y: number; angle: number; fill: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M0 0 C14 -16 14 -44 0 -62 C-14 -44 -14 -16 0 0 Z" fill={fill} />
      <path d="M0 -4 L0 -54 M0 -20 L-7 -28 M0 -20 L7 -28 M0 -36 L-6 -43 M0 -36 L6 -43" stroke="#3F8A4D" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  );
}
