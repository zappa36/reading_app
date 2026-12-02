"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Journey, PlaceId } from "../lib/journeys";
import type { JourneyRun, NextStep } from "../lib/journey-progress";
import type { Language } from "../lib/sentences";
import { MicIcon } from "./ui";

// Where each stop sits on the 1280 x 600 scene, in story order, and how far its label hangs below the marker
// (in scene units, so it shrinks with the map: below the cave and the tree trunk at stops 5 and 7). globals.css keeps
// every label at least 46 px below its marker and always inside the map, even when the map is small.
// Flocke and the owl stand up and to the left of today's stop; at the first stop, near the left edge, to the right;
// at the big tree, low on the left (up and to the left they would stand under the Schneeberg label).
const STOPS: { x: number; y: number; dy: number; flocke?: "right" | "low" }[] = [
  { x: 130, y: 470, dy: 46, flocke: "right" },
  { x: 330, y: 330, dy: 46 },
  { x: 540, y: 420, dy: 62 },
  { x: 730, y: 300, dy: 44 },
  { x: 910, y: 430, dy: 120 },
  { x: 1050, y: 240, dy: 44 },
  { x: 1180, y: 420, dy: 98, flocke: "low" },
];
const W = 1280;
const H = 600;

/** The small square picture for a place (also used in today's bar). */
export function PlacePicture({ place, size = 64 }: { place: PlaceId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="place-picture">
      {place === "meadow" && (
        <>
          <circle cx="50" cy="50" r="46" fill="#C9E6B8" stroke="#1F9D57" strokeWidth="6" />
          <circle cx="30" cy="58" r="7" fill="#F49AC1" />
          <circle cx="52" cy="66" r="7" fill="#FFC94D" />
          <circle cx="70" cy="54" r="7" fill="#FFFFFF" />
          <circle cx="42" cy="44" r="6" fill="#FFC94D" />
          <circle cx="62" cy="38" r="6" fill="#F49AC1" />
        </>
      )}
      {place === "forest" && (
        <>
          <circle cx="50" cy="50" r="46" fill="#DCEFD3" stroke="#1F9D57" strokeWidth="6" />
          <rect x="28" y="58" width="5" height="14" fill="#8A6A47" />
          <circle cx="30" cy="50" r="13" fill="#4E9A5B" />
          <rect x="48" y="54" width="5" height="18" fill="#8A6A47" />
          <circle cx="50" cy="42" r="17" fill="#3F8A4D" />
          <rect x="66" y="58" width="5" height="14" fill="#8A6A47" />
          <circle cx="68" cy="50" r="13" fill="#4E9A5B" />
        </>
      )}
      {place === "waterfall" && (
        <>
          <circle cx="50" cy="50" r="46" fill="#DCEFD3" stroke="#3A57D6" strokeWidth="5" />
          <rect x="30" y="22" width="40" height="44" rx="5" fill="#9C9486" />
          <rect x="43" y="26" width="14" height="44" fill="#8CC8F0" />
          <path d="M47 30 L47 66 M53 28 L53 66" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="50" cy="72" rx="26" ry="7" fill="#8CC8F0" />
        </>
      )}
      {place === "bridge" && (
        <>
          <circle cx="50" cy="50" r="46" fill="#DCEFD3" stroke="#C5CDDD" strokeWidth="5" />
          <rect x="14" y="50" width="72" height="18" fill="#8CC8F0" />
          <path d="M20 46 Q50 62 80 46" stroke="#8A6A47" strokeWidth="3" fill="none" />
          <path d="M20 56 Q50 70 80 56" stroke="#B08A5B" strokeWidth="7" fill="none" strokeDasharray="5 3" />
          <rect x="18" y="40" width="4" height="22" fill="#8A6A47" />
          <rect x="78" y="40" width="4" height="22" fill="#8A6A47" />
        </>
      )}
      {place === "cave" && (
        <>
          <circle cx="50" cy="50" r="46" fill="#DCEFD3" stroke="#C5CDDD" strokeWidth="5" />
          <path d="M14 74 C 22 30, 78 30, 86 74 Z" fill="#A79A88" />
          <path d="M36 74 C 38 52, 62 52, 64 74 Z" fill="#3B3530" />
          <circle cx="44" cy="64" r="2.5" fill="#FFE27A" />
          <circle cx="52" cy="60" r="2.5" fill="#FFE27A" />
          <circle cx="57" cy="67" r="2.5" fill="#FFE27A" />
        </>
      )}
      {place === "mountain" && (
        <>
          <circle cx="50" cy="50" r="46" fill="#E6ECF5" stroke="#C5CDDD" strokeWidth="5" />
          <path d="M16 74 L50 22 L84 74 Z" fill="#B9C2D0" />
          <path d="M39 39 L50 22 L61 39 L55 36 L50 42 L45 36 Z" fill="#FFFFFF" />
        </>
      )}
      {place === "tree" && (
        <>
          <circle cx="50" cy="50" r="46" fill="#DCEFD3" stroke="#C5CDDD" strokeWidth="5" />
          <rect x="45" y="50" width="10" height="26" rx="3" fill="#8A6A47" />
          <circle cx="50" cy="40" r="22" fill="#3F8A4D" />
          <circle cx="34" cy="50" r="12" fill="#4E9A5B" />
          <circle cx="66" cy="50" r="12" fill="#4E9A5B" />
          <ellipse cx="58" cy="34" rx="7" ry="3.5" fill="#B08A5B" />
        </>
      )}
    </svg>
  );
}

function Scene() {
  return (
    <svg className="story-map-scene" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="0" width="1280" height="600" fill="#DCEFD3" />
      <ellipse cx="150" cy="520" rx="170" ry="90" fill="#C9E6B8" />
      <g>
        <circle cx="70" cy="500" r="7" fill="#F49AC1" />
        <circle cx="105" cy="545" r="7" fill="#FFC94D" />
        <circle cx="200" cy="560" r="7" fill="#F49AC1" />
        <circle cx="240" cy="515" r="7" fill="#FFFFFF" />
        <circle cx="60" cy="570" r="6" fill="#FFC94D" />
        <circle cx="270" cy="565" r="6" fill="#F49AC1" />
        <circle cx="170" cy="590" r="6" fill="#FFFFFF" />
      </g>
      <g>
        <rect x="268" y="250" width="8" height="26" fill="#8A6A47" />
        <circle cx="272" cy="238" r="28" fill="#4E9A5B" />
        <rect x="318" y="210" width="8" height="30" fill="#8A6A47" />
        <circle cx="322" cy="196" r="34" fill="#3F8A4D" />
        <rect x="378" y="240" width="8" height="28" fill="#8A6A47" />
        <circle cx="382" cy="226" r="30" fill="#4E9A5B" />
        <rect x="232" y="300" width="7" height="22" fill="#8A6A47" />
        <circle cx="236" cy="290" r="22" fill="#3F8A4D" />
        <rect x="420" y="290" width="7" height="22" fill="#8A6A47" />
        <circle cx="424" cy="280" r="22" fill="#3F8A4D" />
      </g>
      <path d="M930 300 L1040 70 L1160 300 Z" fill="#B9C2D0" />
      <path d="M1000 155 L1040 70 L1082 158 L1062 150 L1046 168 L1028 148 Z" fill="#FFFFFF" />
      <path d="M1080 300 L1150 160 L1240 300 Z" fill="#C9D0DC" />
      <path d="M1128 205 L1150 160 L1172 205 L1158 198 L1148 210 L1138 198 Z" fill="#FFFFFF" />
      <path d="M1010 300 C 960 330, 800 250, 730 290 C 680 318, 610 330, 575 352" stroke="#8CC8F0" strokeWidth="30" fill="none" strokeLinecap="round" />
      <rect x="512" y="330" width="96" height="120" rx="10" fill="#9C9486" />
      <rect x="548" y="350" width="34" height="110" fill="#8CC8F0" />
      <path d="M556 360 L556 450 M566 356 L566 452 M576 362 L576 448" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="565" cy="468" rx="62" ry="20" fill="#8CC8F0" />
      <path d="M600 476 C 650 520, 720 540, 800 600" stroke="#8CC8F0" strokeWidth="30" fill="none" strokeLinecap="round" />
      <path d="M688 270 Q 730 296 772 270" stroke="#8A6A47" strokeWidth="4" fill="none" />
      <path d="M688 300 Q 730 322 772 300" stroke="#B08A5B" strokeWidth="10" fill="none" strokeDasharray="6 3" />
      <rect x="684" y="262" width="7" height="44" fill="#8A6A47" />
      <rect x="769" y="262" width="7" height="44" fill="#8A6A47" />
      <path d="M830 520 C 850 420, 960 410, 990 520 Z" fill="#A79A88" />
      <path d="M880 520 C 885 470, 935 470, 940 520 Z" fill="#3B3530" />
      <circle cx="897" cy="500" r="3" fill="#FFE27A" />
      <circle cx="915" cy="490" r="3" fill="#FFE27A" />
      <circle cx="928" cy="505" r="3" fill="#FFE27A" />
      <rect x="1168" y="380" width="26" height="110" rx="6" fill="#8A6A47" />
      <circle cx="1181" cy="350" r="70" fill="#3F8A4D" />
      <circle cx="1130" cy="380" r="40" fill="#4E9A5B" />
      <circle cx="1232" cy="378" r="40" fill="#4E9A5B" />
      <ellipse cx="1205" cy="330" rx="18" ry="8" fill="#B08A5B" />
      <path
        d="M130 470 C 210 430, 250 350, 330 330 S 470 440, 540 420 S 660 300, 730 300 S 850 440, 910 430 S 1000 250, 1050 240 S 1130 380, 1180 420"
        stroke="#B08A5B"
        strokeWidth="7"
        fill="none"
        strokeDasharray="1 15"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FlockeAndOwl() {
  return (
    <svg width="90" height="75" viewBox="-50 -45 90 75" aria-hidden="true">
      <path d="M-14 -14 L-9 -26 L-4 -12 Z" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="0" cy="2" rx="20" ry="17" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" />
      <ellipse cx="13" cy="10" rx="11" ry="8" fill="#FFFFFF" stroke="#9AA3B8" strokeWidth="2" />
      <path d="M-2 -13 L4 -38 L10 -12 Z" fill="#FFC94D" stroke="#D9A21E" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-18 -8 C -27 2, -25 16, -16 24" stroke="#F49AC1" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="5" cy="-1" r="2.8" fill="#1F2440" />
      <g transform="translate(-34 16)">
        <ellipse cx="0" cy="0" rx="11" ry="13" fill="#B08A5B" />
        <circle cx="-4" cy="-4" r="4" fill="#FFFFFF" />
        <circle cx="4" cy="-4" r="4" fill="#FFFFFF" />
        <circle cx="-4" cy="-4" r="1.8" fill="#1F2440" />
        <circle cx="4" cy="-4" r="1.8" fill="#1F2440" />
        <path d="M-2 1 L0 4 L2 1 Z" fill="#FFC94D" />
      </g>
    </svg>
  );
}

function Tick() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5 l5 5 l9 -11" />
    </svg>
  );
}

function Star({ color }: { color: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5 l2.9 6.3 6.9 .8 -5.1 4.7 1.4 6.8 -6.1 -3.4 -6.1 3.4 1.4 -6.8 -5.1 -4.7 6.9 -.8 z" fill={color} />
    </svg>
  );
}

const T = {
  de: {
    stop: "Stopp",
    today: "Heute · Stopp",
    go: "Los geht’s",
    on: "Weiterlesen",
    last: "Letzte Fragen",
    finished: "Die Reise ist geschafft!",
    finishedLine: "Flocke hat die kleine Eule nach Hause gebracht.",
    finalName: "Das Ende der Reise",
    finalTeaser: "Zum Schluss noch ein paar Fragen zur ganzen Geschichte.",
    map: "Karte der Reise",
    unavailable: "Diese Reise gibt es nicht mehr.",
  },
  en: {
    stop: "Stop",
    today: "Today · Stop",
    go: "Let’s go",
    on: "Read on",
    last: "Last questions",
    finished: "The journey is done!",
    finishedLine: "Flocke brought the little owl home.",
    finalName: "The end of the journey",
    finalTeaser: "One last set of questions about the whole story.",
    map: "Map of the journey",
    unavailable: "This journey isn’t available any more.",
  },
};

export function StoryMap({
  journey,
  run,
  language,
  step,
  onOpen,
}: {
  journey: Journey;
  run: JourneyRun | null;
  language: Language;
  step: NextStep;
  onOpen: () => void;
}) {
  const t = T[language];
  const effective: NextStep = run ? step : { kind: "stop", index: 0 };
  const count = journey.stops.length;
  const last = count - 1;
  // Which stop is open today, and which are done.
  const todayIndex = effective.kind === "stop" ? effective.index : effective.kind === "final" ? last : -1;
  const allDone = effective.kind === "final" || effective.kind === "finished";
  const doneCount = effective.kind === "stop" ? effective.index : allDone ? count : run ? run.stops.filter((s) => s.finishedAt !== null).length : 0;
  const flockeAt = todayIndex >= 0 ? todayIndex : effective.kind === "finished" ? last : -1;

  // On a phone the map scrolls sideways: it opens where Flocke is (today's stop, or the big tree when finished).
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const focus = flockeAt >= 0 ? flockeAt : 0;
    const target = (STOPS[focus].x / W) * box.scrollWidth - box.clientWidth / 2;
    box.scrollLeft = Math.max(0, target);
  }, [flockeAt]);

  // The position in % of the map, and the scene coordinates for the label and Flocke (see globals.css).
  const posStyle = (i: number): CSSProperties => ({
    left: `${(STOPS[i].x / W) * 100}%`,
    top: `${(STOPS[i].y / H) * 100}%`,
    ["--x" as string]: STOPS[i].x,
    ["--y" as string]: STOPS[i].y,
    ["--dy" as string]: STOPS[i].dy,
  });

  const stopPlace = todayIndex >= 0 ? journey.stops[todayIndex] : null;
  const barPlace: PlaceId = stopPlace ? stopPlace.place : "tree";
  const isFinalStep = effective.kind === "final";
  const barKicker = isFinalStep ? `${t.today} ${count}` : todayIndex >= 0 ? `${t.today} ${todayIndex + 1}` : "";
  const barTitle = isFinalStep
    ? t.finalName
    : stopPlace
      ? stopPlace.name[language]
      : effective.kind === "finished"
        ? t.finished
        : t.unavailable;
  const barLine = isFinalStep ? t.finalTeaser : stopPlace ? stopPlace.teaser[language] : effective.kind === "finished" ? t.finishedLine : "";
  const barButton = isFinalStep ? t.last : todayIndex === 0 ? t.go : t.on;

  return (
    <section className="story-map" lang={language} aria-label={t.map}>
      <div className="story-map-scroll" ref={scrollRef}>
        <div className="story-map-canvas">
          <Scene />
          {flockeAt >= 0 && (
            <div
              className={`story-map-flocke${STOPS[flockeAt].flocke ? ` ${STOPS[flockeAt].flocke}` : ""}`}
              style={posStyle(flockeAt)}
              aria-hidden="true"
            >
              <FlockeAndOwl />
            </div>
          )}
          {journey.stops.map((s, i) => {
            const isTree = i === last;
            const isToday = i === todayIndex;
            const isDone = i < doneCount;
            const state = isToday ? "today" : isDone ? "done" : "later";
            const name = s.name[language];
            return (
              <button
                key={i}
                type="button"
                className={`story-stop ${state}${isTree && effective.kind === "finished" ? " crowned" : ""}`}
                style={posStyle(i)}
                disabled={!isToday}
                onClick={isToday ? onOpen : undefined}
                aria-label={`${t.stop} ${i + 1}: ${name}`}
                aria-current={isToday ? "step" : undefined}
              >
                <span className="story-stop-dot" aria-hidden="true">
                  {isTree && (isToday || effective.kind === "finished" || !isDone) ? (
                    <Star color={isToday ? "#FFD35C" : "#FFB020"} />
                  ) : isDone ? (
                    <Tick />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="story-stop-label" aria-hidden="true">
                  {name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="story-today">
        <div className="story-today-info">
          <div className="story-today-pic">
            <PlacePicture place={barPlace} size={64} />
          </div>
          <div>
            {barKicker && <p className="story-today-kicker">{barKicker}</p>}
            <p className="story-today-title">{barTitle}</p>
            {barLine && <p className="story-today-line">{barLine}</p>}
          </div>
        </div>
        {todayIndex >= 0 && (
          <button type="button" className="record story-today-button" onClick={onOpen}>
            <MicIcon size={24} />
            {barButton}
          </button>
        )}
      </div>
    </section>
  );
}
