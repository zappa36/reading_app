// Browser-only: starts three things at once on the same microphone press —
//  1. MediaRecorder, for the audio sent to Scribe and for playback,
//  2. a loudness timer that counts the seconds someone is speaking
//     (the cheap "she has read" check for version 1, no AI involved),
//  3. the browser's built-in speech recognition, as a comparison.
// Note: Chrome sends audio for its built-in recognition to Google's servers.

import type { BrowserResult } from "./compare";

// Loudness timer tuning.
const TICK_MS = 50;
const MARGIN_DB = 12; // speech must be this much louder than the room's noise floor
const MIN_DB = -50; // …and at least this loud (dBFS)
const HANGOVER_MS = 200; // bridge short gaps between syllables

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function speechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const NON_FATAL_ERRORS = new Set(["no-speech", "aborted"]);

export type RecordingResult = {
  audio: Blob;
  recordingSeconds: number;
  loudnessSpokenSeconds: number;
  browser: BrowserResult;
};

export type Recording = {
  stop(): Promise<RecordingResult>;
  cancel(): void;
};

export async function startRecording(
  onTick: (level: number, elapsedSeconds: number) => void,
  browserLang: string, // e.g. "de-DE"
  options: { browserRecognition?: boolean } = {},
): Promise<Recording> {
  const useBrowserRecognition = options.browserRecognition !== false;
  // Created before any await, while the click still counts as a user gesture.
  const ctx = new AudioContext();
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    void ctx.close();
    throw err;
  }
  await ctx.resume();

  // 1. Recorder
  const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(
    (t) => MediaRecorder.isTypeSupported(t),
  );
  // 48 kbps is plenty for speech: Scribe heard the same words as at Chrome's usual ~76 kbps (checked Dec 2026),
  // and the upload is less than half the size on a slow connection (about 1 MB for the longest reading).
  const recorder = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 48_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  const recorderStopped = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));
  recorder.start();
  const startedAt = performance.now();

  // 2. Loudness timer
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  let noiseFloor = Infinity;
  let lastVoicedAt = -Infinity;
  let lastTickAt = startedAt;
  let voicedMs = 0;
  const timer = setInterval(() => {
    const now = performance.now();
    const dt = now - lastTickAt;
    lastTickAt = now;
    analyser.getFloatTimeDomainData(samples);
    let sum = 0;
    for (const s of samples) sum += s * s;
    const db = 20 * Math.log10(Math.sqrt(sum / samples.length) + 1e-10);
    // The floor drops to the quietest level heard and creeps up slowly.
    noiseFloor = db < noiseFloor ? db : noiseFloor + 0.02;
    if (db > Math.max(noiseFloor + MARGIN_DB, MIN_DB)) lastVoicedAt = now;
    if (now - lastVoicedAt <= HANGOVER_MS) voicedMs += dt;
    onTick(Math.min(1, Math.max(0, (db + 60) / 60)), (now - startedAt) / 1000);
  }, TICK_MS);

  // 3. Browser speech recognition
  const Ctor = useBrowserRecognition ? speechRecognitionCtor() : null;
  let recognition: SpeechRecognitionLike | null = null;
  let recording = true;
  let committed = ""; // text from earlier recognition sessions (Chrome may restart)
  let sessionText = "";
  let fatalError: string | null = Ctor
    ? null
    : useBrowserRecognition
      ? "Not available in this browser (use Chrome or Edge)"
      : "Not used on this page";
  let resolveEnded = () => {};
  const recognitionEnded = new Promise<void>((resolve) => (resolveEnded = resolve));
  if (Ctor) {
    try {
      recognition = new Ctor();
      recognition.lang = browserLang;
      recognition.continuous = true;
      recognition.interimResults = true; // keeps unfinished text if she stops mid-phrase
      recognition.maxAlternatives = 1;
      recognition.onresult = (e) => {
        sessionText = Array.from(e.results, (r) => r[0].transcript).join(" ");
      };
      recognition.onerror = (e) => {
        if (!NON_FATAL_ERRORS.has(e.error)) fatalError = `Browser recognition error: ${e.error}`;
      };
      recognition.onend = () => {
        committed += " " + sessionText;
        sessionText = "";
        if (recording && !fatalError) {
          try {
            recognition?.start();
            return;
          } catch {
            /* fall through */
          }
        }
        resolveEnded();
      };
      recognition.start();
    } catch {
      fatalError = "Browser recognition could not start";
      recognition = null;
      resolveEnded();
    }
  } else {
    resolveEnded();
  }

  function cleanup() {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
    void ctx.close();
  }

  return {
    async stop() {
      recording = false;
      const recordingSeconds = (performance.now() - startedAt) / 1000;
      recorder.stop();
      recognition?.stop();
      await Promise.all([
        recorderStopped,
        Promise.race([recognitionEnded, new Promise((r) => setTimeout(r, 3000))]),
      ]);
      cleanup();

      const text = (committed + " " + sessionText).replace(/\s+/g, " ").trim();
      const browser: BrowserResult =
        !text && fatalError ? { ok: false, error: fatalError } : { ok: true, text };
      return {
        audio: new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" }),
        recordingSeconds,
        loudnessSpokenSeconds: voicedMs / 1000,
        browser,
      };
    },
    cancel() {
      recording = false;
      if (recorder.state !== "inactive") recorder.stop();
      recognition?.abort();
      cleanup();
    },
  };
}
