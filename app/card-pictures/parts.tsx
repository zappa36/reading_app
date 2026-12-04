// The story's characters, drawn the same way in every word card picture
// (and matching the story map). Each is drawn around its own centre (x, y).

const OWL = { body: "#B08A5B", belly: "#DCC39A", wing: "#8F6D45", beak: "#FFC94D", feet: "#E0A030", eye: "#1F2440" };

const WINGS = {
  folded: ["M-32 -6 Q-44 14 -26 32 Q-30 12 -32 -6 Z", "M32 -6 Q44 14 26 32 Q30 12 32 -6 Z"],
  raised: ["M-31 -4 Q-52 -12 -50 -32 Q-40 -14 -26 -12 Z", "M31 -4 Q52 -12 50 -32 Q40 -14 26 -12 Z"],
  hugging: ["M-33 -8 Q-40 22 -3 32 Q-18 14 -33 -8 Z", "M33 -8 Q40 22 3 32 Q18 14 33 -8 Z"],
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
}: {
  x: number;
  y: number;
  scale?: number;
  eyes: "open" | "worried" | "happy" | "asleep";
  wings: keyof typeof WINGS;
  beak?: "closed" | "open";
  feet?: boolean;
}) {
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

/** Flocke, the little white unicorn, as on the story map (facing right). */
export function Flocke({ x, y, scale = 2.5 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-14 -14 L-9 -26 L-4 -12 Z" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="0" cy="2" rx="20" ry="17" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" />
      <ellipse cx="13" cy="10" rx="11" ry="8" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" />
      <path d="M-2 -13 L4 -38 L10 -12 Z" fill="#FFC94D" stroke="#D9A21E" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-18 -8 C -27 2, -25 16, -16 24" stroke="#F49AC1" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="5" cy="-1" r="2.8" fill="#1F2440" />
    </g>
  );
}
