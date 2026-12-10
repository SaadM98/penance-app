// Tiny synthesized sound effects (Web Audio, no asset files). Client-only; safe no-ops on the server.
// Importers: components/Judge.tsx, components/SoundToggle.tsx, lib/debts-ui.ts.
const KEY = "penance-muted";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function isMuted(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(KEY) === "1";
}

const MUTE_EVENT = "penance-mute-change";

export function setMuted(muted: boolean): void {
  window.localStorage.setItem(KEY, muted ? "1" : "0");
  window.dispatchEvent(new Event(MUTE_EVENT));
}

/** For useSyncExternalStore: re-read the mute flag when it changes (this tab or another). */
export function subscribeMuted(onChange: () => void): () => void {
  window.addEventListener(MUTE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(MUTE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain: number): void {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(c.destination);
  osc.start(start);
  osc.stop(start + dur);
}

/** Wooden gavel bang: a low thump plus a short noise click. */
export function playGavel(): void {
  const c = !isMuted() ? audio() : null;
  if (!c) return;
  const t = c.currentTime;
  const thump = c.createOscillator();
  const tg = c.createGain();
  thump.frequency.setValueAtTime(180, t);
  thump.frequency.exponentialRampToValueAtTime(50, t + 0.15);
  tg.gain.setValueAtTime(0.7, t);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  thump.connect(tg).connect(c.destination);
  thump.start(t);
  thump.stop(t + 0.2);

  const len = Math.floor(c.sampleRate * 0.05);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const noise = c.createBufferSource();
  const ng = c.createGain();
  ng.gain.value = 0.5;
  noise.buffer = buf;
  noise.connect(ng).connect(c.destination);
  noise.start(t);
}

/** Cheerful ascending ding for a debt paid off. */
export function playDing(): void {
  const c = !isMuted() ? audio() : null;
  if (!c) return;
  const t = c.currentTime;
  [660, 880, 1320].forEach((f, i) => tone(c, f, t + i * 0.09, 0.35, "triangle", 0.25));
}
