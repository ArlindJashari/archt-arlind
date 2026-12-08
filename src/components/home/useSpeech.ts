import { useEffect, useRef, useState } from "react";

/**
 * Saying the search instead of typing it, with the browser's own speech recognition (Chrome, Edge, Safari).
 *
 * It keeps listening for as long as the guest is speaking: pauses between phrases don't end it. Browsers close a
 * recognition session on their own (after a pause, or after a minute or so), so while the guest still wants to be
 * heard a new one starts at once and carries on from what was already said. It ends when the guest taps stop, or
 * after a long silence, so the microphone is never left open by mistake.
 */

type Result = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
};

const Recognizer = (): (new () => Recognition) | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as never;
};

// How long a silence ends the listening: longer before the first word, while the guest gathers the thought.
const QUIET_BEFORE = 10_000;
const QUIET_AFTER = 6_000;
// Errors that mean speech cannot be used here at all: no point starting again. ("network": the browser has the API
// but no speech service behind it, as in embedded browsers and some Chromium builds.)
const FATAL: Record<string, string> = {
  "not-allowed": "The microphone is blocked. Allow it in your browser's settings.",
  "service-not-allowed": "Speech is turned off. Allow it in your browser's or device's settings.",
  "audio-capture": "No microphone found.",
  network: "This browser can't turn speech into text. Try Chrome or Safari.",
  "language-not-supported": "This browser can't turn speech into text. Try Chrome or Safari.",
};
const NOTHING_HEARD = "We didn't hear anything. Check your microphone and try again.";

const join = (...pieces: string[]) => pieces.map((p) => p.trim()).filter(Boolean).join(" ");

export const useSpeech = (onText: (text: string) => void) => {
  const [listening, setListening] = useState(false);
  // Why the last try gave nothing, to be said to the guest rather than failing silently.
  const [problem, setProblem] = useState("");
  const heardAny = useRef(false);
  const rec = useRef<Recognition | null>(null);
  const wanted = useRef(false);
  const quiet = useRef<ReturnType<typeof setTimeout>>();
  // What earlier sessions heard, kept when the browser closes one and a new one carries on.
  const said = useRef("");
  const textRef = useRef(onText);
  textRef.current = onText;
  const supported = !!Recognizer();

  const end = () => {
    wanted.current = false;
    clearTimeout(quiet.current);
    rec.current?.stop();
  };
  const waitQuiet = (ms: number) => {
    clearTimeout(quiet.current);
    quiet.current = setTimeout(() => {
      if (!heardAny.current) setProblem(NOTHING_HEARD);
      end();
    }, ms);
  };

  const session = () => {
    const Ctor = Recognizer();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "en-US";
    r.interimResults = true;
    r.continuous = true;
    let heard = "";
    // The line fills as the guest speaks (what is settled, then what is still being heard); the reading and the
    // results follow it live.
    r.onresult = (e) => {
      const results = Array.from(e.results);
      heard = join(...results.filter((x) => x.isFinal).map((x) => x[0].transcript));
      const pending = join(...results.filter((x) => !x.isFinal).map((x) => x[0].transcript));
      heardAny.current = true;
      textRef.current(join(said.current, heard, pending));
      waitQuiet(QUIET_AFTER);
    };
    r.onerror = (e) => {
      if (e.error && e.error in FATAL) {
        wanted.current = false;
        setProblem(FATAL[e.error]);
      }
    };
    r.onend = () => {
      said.current = join(said.current, heard);
      if (wanted.current && rec.current === r) {
        try {
          session();
          return;
        } catch {
          wanted.current = false;
        }
      }
      if (rec.current === r) {
        clearTimeout(quiet.current);
        setListening(false);
      }
    };
    rec.current = r;
    r.start();
  };

  const start = () => {
    if (!supported) return;
    wanted.current = true;
    said.current = "";
    heardAny.current = false;
    setProblem("");
    setListening(true);
    waitQuiet(QUIET_BEFORE);
    try {
      session();
    } catch {
      wanted.current = false;
      setListening(false);
    }
  };

  // Leaving the page closes the microphone.
  useEffect(
    () => () => {
      wanted.current = false;
      clearTimeout(quiet.current);
      rec.current?.abort();
    },
    []
  );

  return { supported, listening, problem, start, stop: end };
};
