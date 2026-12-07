import type { SupportedLang } from '../curriculum/schemas';
import { settings } from '../settings.svelte';

export type ChimeKind =
  | 'tap'
  | 'discover'
  | 'corroborate'
  | 'rank_up'
  | 'error'
  | 'combo'
  | 'polish';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

const CHIME_SEQUENCES: Record<
  ChimeKind,
  Array<{ freq: number; duration: number; delay: number }>
> = {
  tap: [{ freq: 520, duration: 0.045, delay: 0 }],
  discover: [
    { freq: 523.25, duration: 0.09, delay: 0 },
    { freq: 659.25, duration: 0.14, delay: 0.07 },
  ],
  corroborate: [
    { freq: 440, duration: 0.08, delay: 0 },
    { freq: 554.37, duration: 0.09, delay: 0.07 },
    { freq: 659.25, duration: 0.16, delay: 0.14 },
  ],
  combo: [
    { freq: 587.33, duration: 0.08, delay: 0 },
    { freq: 739.99, duration: 0.09, delay: 0.06 },
    { freq: 880, duration: 0.15, delay: 0.12 },
  ],
  polish: [
    { freq: 659.25, duration: 0.07, delay: 0 },
    { freq: 880, duration: 0.09, delay: 0.06 },
    { freq: 1174.66, duration: 0.18, delay: 0.12 },
  ],
  rank_up: [
    { freq: 523.25, duration: 0.1, delay: 0 },
    { freq: 659.25, duration: 0.1, delay: 0.09 },
    { freq: 783.99, duration: 0.12, delay: 0.18 },
    { freq: 1046.5, duration: 0.24, delay: 0.28 },
  ],
  error: [
    { freq: 260, duration: 0.1, delay: 0 },
    { freq: 210, duration: 0.14, delay: 0.09 },
  ],
};

export function playChime(kind: ChimeKind, volumeOverride?: number): void {
  const volume = volumeOverride ?? settings.sfxVolume;
  if (volume <= 0.01) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = CHIME_SEQUENCES[kind];
  const now = ctx.currentTime;

  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'error' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(note.freq, now + note.delay);

    const peak = Math.min(0.25, volume * 0.22);
    gain.gain.setValueAtTime(0.0001, now + note.delay);
    gain.gain.exponentialRampToValueAtTime(peak, now + note.delay + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + note.delay);
    osc.stop(now + note.delay + note.duration + 0.02);
  }
}

const SPEECH_LOCALE_MAP: Record<SupportedLang, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  bn: 'bn-IN',
  ml: 'ml-IN',
  te: 'te-IN',
  ur: 'ur-IN',
};

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeech(): void {
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  lang: SupportedLang = settings.language,
  force: boolean = false,
): void {
  if (!isTtsSupported()) return;
  if (!force && !settings.ttsEnabled) return;
  const clean = text.trim();
  if (!clean) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = SPEECH_LOCALE_MAP[lang] ?? 'en-IN';
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
}
