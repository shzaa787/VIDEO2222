/* Subtle synthesized sound design (sits beneath a voiceover). No samples needed. */

type CueType = 'tick' | 'trace' | 'impact' | 'tone';
export const CUES: { t: number; type: CueType }[] = [
  { t: 0.05, type: 'tick' },
  { t: 0.3, type: 'trace' },
  { t: 1.15, type: 'trace' },
  { t: 1.35, type: 'tick' },
  { t: 2.6, type: 'tick' },
  { t: 2.9, type: 'trace' },
  { t: 3.65, type: 'tick' },
  { t: 5.2, type: 'trace' },
  { t: 5.85, type: 'trace' },
  { t: 6.5, type: 'tick' },
  { t: 8.4, type: 'tick' },
  { t: 9.3, type: 'tick' },
  { t: 10.4, type: 'trace' },
  { t: 12.4, type: 'tick' },
  { t: 13.1, type: 'trace' },
  { t: 13.85, type: 'impact' },
  { t: 16.25, type: 'tick' },
  { t: 16.95, type: 'trace' },
  { t: 17.55, type: 'tone' },
];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

function env(g: GainNode, now: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(peak, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
}

export function playCue(type: CueType) {
  if (!ctx || !master || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  if (type === 'tick') {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1500, now);
    o.frequency.exponentialRampToValueAtTime(900, now + 0.05);
    env(g, now, 0.05, 0.003, 0.07);
    o.connect(g).connect(master);
    o.start(now);
    o.stop(now + 0.12);
  } else if (type === 'trace') {
    const len = 0.5;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 6;
    f.frequency.setValueAtTime(1800, now);
    f.frequency.exponentialRampToValueAtTime(4200, now + len);
    const g = ctx.createGain();
    env(g, now, 0.035, 0.12, 0.35);
    src.connect(f).connect(g).connect(master);
    src.start(now);
  } else if (type === 'impact') {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(90, now);
    o.frequency.exponentialRampToValueAtTime(42, now + 0.5);
    env(g, now, 0.28, 0.01, 0.7);
    o.connect(g).connect(master);
    o.start(now);
    o.stop(now + 0.9);
  } else {
    [440, 659.25].forEach((fr, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = 'sine';
      o.frequency.value = fr / 2;
      env(g, now, i === 0 ? 0.05 : 0.025, 0.25, 1.4);
      o.connect(g).connect(master!);
      o.start(now);
      o.stop(now + 1.8);
    });
  }
}
