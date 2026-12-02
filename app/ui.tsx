"use client";

// Shared look: the buddy face, icons, the top bar with steps, result tiles and
// the tabs of the feedback page. Styles are in globals.css.

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

// ---------- Icons (decorative: the text next to them says the same) ----------

export function MicIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="2.5" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v3.5" />
    </svg>
  );
}
export function StopIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2" y="2" width="16" height="16" rx="3" fill="currentColor" />
    </svg>
  );
}
export function PlayIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 22" aria-hidden="true">
      <path d="M3 2.5v17l15-8.5z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
export function CheckIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8.5l3 3 7-7.5" />
    </svg>
  );
}
export function PartlyIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
    </svg>
  );
}
export function NotYetIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M5.5 8h5" />
    </svg>
  );
}
export function WarnIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2.5l6 11H2z" />
      <path d="M8 7v3" />
      <path d="M8 12h.01" />
    </svg>
  );
}

// ---------- The buddy ----------

export type BuddyMood = "happy" | "talking" | "listening";

/** The voice buddy's face: blue and smiling, mouth open while talking, green while listening. */
export function Buddy({ mood = "happy", size = 140 }: { mood?: BuddyMood; size?: number }) {
  const eyeY = mood === "talking" ? 68 : 70;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true" className={`buddy ${mood}`}>
      <circle cx="80" cy="80" r="72" fill={mood === "listening" ? "var(--go)" : "var(--accent)"} />
      <circle cx="58" cy={eyeY} r="8" fill="#fff" />
      <circle cx="102" cy={eyeY} r="8" fill="#fff" />
      {mood === "talking" ? (
        <ellipse cx="80" cy="106" rx="15" ry="11" fill="#fff" />
      ) : (
        <path d="M56 100 Q80 120 104 100" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function Stars() {
  const star = (size: number) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="#ffb020" stroke="#d98e00" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
  return (
    <div className="stars" aria-hidden="true">
      {star(64)}
      {star(88)}
      {star(64)}
    </div>
  );
}

/** Moving bars that show the microphone is on (decorative). */
export function VoiceBars({ level }: { level?: number }) {
  const heights = [0.3, 0.6, 0.9, 0.5, 0.75, 0.35, 0.65, 0.3];
  const scale = level === undefined ? 1 : 0.25 + Math.min(1, level * 1.6) * 0.75;
  return (
    <div className={`voice-bars${level === undefined ? " moving" : ""}`} aria-hidden="true">
      {heights.map((h, i) => (
        <span key={i} style={{ height: `${Math.round(8 + h * 32 * scale)}px` }} />
      ))}
    </div>
  );
}

// ---------- Top bar ----------

export function Brand() {
  return (
    <span className="brand">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="var(--accent)" />
        <circle cx="11.5" cy="14" r="2" fill="#fff" />
        <circle cx="20.5" cy="14" r="2" fill="#fff" />
        <path d="M10.5 20 Q16 24.5 21.5 20" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
      <span className="brand-name">Lesebuddy</span>
    </span>
  );
}

/** The steps the child goes through, e.g. Lesen → Fragen → Fertig. */
export function Steps({ steps, current, lang = "de" }: { steps: string[]; current: number; lang?: "de" | "en" }) {
  return (
    <ol className="steps" aria-label={lang === "de" ? "Schritte" : "Steps"} lang={lang}>
      {steps.map((s, i) => (
        <li key={s} className={i < current ? "done" : i === current ? "now" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="step-no">{i < current ? <CheckIcon size={14} /> : i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}

export function TopBar({ middle, children }: { middle?: ReactNode; children?: ReactNode }) {
  return (
    <header className="topbar">
      <Link href="/" className="brand-link" aria-label="Lesebuddy: Story map">
        <Brand />
      </Link>
      {middle}
      {children && <div className="topbar-end">{children}</div>}
    </header>
  );
}

export function PageNav({ current }: { current: "map" | "check" | "changes" }) {
  const links = [
    { id: "map", href: "/", label: "Story map" },
    { id: "check", href: "/benchmark", label: "Reading check" },
    { id: "changes", href: "/changelog", label: "What's new" },
  ] as const;
  return (
    <nav aria-label="Pages" className="page-nav">
      {links.map((l) => (
        <Link key={l.id} href={l.href} aria-current={l.id === current ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

// ---------- Result tiles ----------

export type TileStatus = "good" | "warn" | "bad" | "none";
export type Tile = {
  id: "story" | "spots" | "speed" | "finished";
  label: string;
  value: string;
  status: TileStatus;
  note: string;
  action?: string; // shown when the tile can be clicked, e.g. "Show the hard places"
  onClick?: () => void;
  expanded?: boolean; // for a tile that opens a list below
};

const STATUS_ICON: Record<TileStatus, ReactNode> = {
  good: <CheckIcon />,
  warn: <WarnIcon />,
  bad: <NotYetIcon />,
  none: null,
};

export function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="tiles">
      {tiles.map((t) => {
        const body = (
          <>
            <span className="tile-label">{t.label}</span>
            <span className="tile-value">{t.value}</span>
            <span className={`tile-note ${t.status}`}>
              {STATUS_ICON[t.status]}
              {t.note}
            </span>
            {t.onClick && t.action && <span className="tile-action">{t.action}</span>}
          </>
        );
        return t.onClick ? (
          <button
            key={t.id}
            className="tile clickable"
            onClick={t.onClick}
            aria-expanded={t.expanded}
          >
            {body}
          </button>
        ) : (
          <div key={t.id} className="tile">
            {body}
          </div>
        );
      })}
    </div>
  );
}

// ---------- Tabs ----------

export type TabId = "overview" | "work" | "answers" | "reading";
export type TabDef = { id: TabId; label: string; badge?: string; render: (go: (id: TabId) => void) => ReactNode };

/** The feedback page's tabs. Arrow keys move between tabs. */
export function FeedbackTabs({ tabs, idPrefix }: { tabs: TabDef[]; idPrefix: string }) {
  const [current, setCurrent] = useState<TabId>(tabs[0].id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = tabs.find((t) => t.id === current) ?? tabs[0];

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.id === active.id);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    const t = tabs[(next + tabs.length) % tabs.length];
    setCurrent(t.id);
    refs.current[tabs.indexOf(t)]?.focus();
    e.preventDefault();
  }

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Results" onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${idPrefix}-tab-${t.id}`}
            aria-selected={t.id === active.id}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={t.id === active.id ? 0 : -1}
            className={t.id === active.id ? "on" : ""}
            onClick={() => setCurrent(t.id)}
          >
            {t.label}
            {t.badge && <span className="badge">{t.badge}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${idPrefix}-panel`} aria-labelledby={`${idPrefix}-tab-${active.id}`} className="tab-panel">
        {active.render(setCurrent)}
      </div>
    </>
  );
}

// ---------- Record / Stop bar above the story ----------

const RECORD_SAY: Record<"de" | "en", { start: string; stop: string; checking: string }> = {
  de: { start: "Vorlesen", stop: "Stopp", checking: "Einen Moment …" },
  en: { start: "Read aloud", stop: "Stop", checking: "One moment …" },
};

function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** The big Record / Stop button with the sound level and a timer, at the top of the story card. */
export function RecordBar({
  phase,
  level,
  elapsed,
  lang,
  onStart,
  onStop,
  error,
  note,
  children,
}: {
  phase: "idle" | "recording" | "checking";
  level: number;
  elapsed: number;
  lang: "de" | "en";
  onStart: () => void;
  onStop: () => void;
  error?: string | null;
  note?: ReactNode; // replaces the line under the button, e.g. "Record the reading again"
  children?: ReactNode; // replaces the button, e.g. "Fragen →" once the reading is done
}) {
  const say = RECORD_SAY[lang];
  return (
    <div className={`reading-controls ${phase}`}>
      <div className="record-row">
        {children ?? (
          <button
            className={`record ${phase}`}
            onClick={phase === "recording" ? onStop : onStart}
            disabled={phase === "checking"}
            lang={lang}
          >
            {phase === "recording" ? <StopIcon /> : phase === "idle" ? <MicIcon size={26} /> : null}
            {phase === "recording" ? say.stop : phase === "checking" ? say.checking : say.start}
          </button>
        )}
        {phase === "recording" && (
          <>
            <VoiceBars level={level} />
            <span className="timer">
              <span className="rec-dot" aria-hidden="true" />
              {clock(elapsed)}
            </span>
          </>
        )}
      </div>
      <p className="muted small" lang="en">
        {note ??
          (children
            ? " "
            : phase === "recording"
              ? "Recording… press Stop after the last sentence."
              : phase === "checking"
                ? "Checking the reading…"
                : "Starts the recording. Press Stop after the last sentence.")}
      </p>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
