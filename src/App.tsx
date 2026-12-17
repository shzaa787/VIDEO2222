import { useCallback, useEffect, useRef, useState } from 'react';
import Film from './film/Film';
import { DURATION } from './film/anim';
import { CUES, playCue, unlockAudio } from './film/audio';

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}`;

export default function App() {
  // optional ?t=seconds opens the film paused at that moment
  const startAt = (() => {
    const v = parseFloat(new URLSearchParams(window.location.search).get('t') ?? '');
    return Number.isFinite(v) ? Math.min(DURATION, Math.max(0, v)) : null;
  })();
  const [t, setT] = useState(startAt ?? 0);
  const [playing, setPlaying] = useState(startAt === null);
  const [sound, setSound] = useState(true);
  const tRef = useRef(startAt ?? 0);
  const soundRef = useRef(true);
  soundRef.current = sound;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const prev = tRef.current;
      const next = Math.min(DURATION, prev + dt);
      tRef.current = next;
      if (soundRef.current) {
        for (const c of CUES) if (c.t > prev && c.t <= next) playCue(c.type);
      }
      setT(next);
      if (next >= DURATION) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const seek = useCallback((v: number) => {
    tRef.current = v;
    setT(v);
  }, []);

  const toggle = () => {
    unlockAudio();
    if (tRef.current >= DURATION) seek(0);
    setPlaying((p) => !p);
  };
  const ended = t >= DURATION;

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
      <div
        className="group relative bg-black"
        style={{ width: 'min(100vw, 177.7778vh)', aspectRatio: '16 / 9' }}
      >
        <Film t={t} />

        <div
          className={`absolute inset-x-0 bottom-0 flex items-center gap-4 bg-gradient-to-t from-black/90 to-transparent px-6 pb-4 pt-10 text-[12px] text-white/70 transition-opacity duration-300 ${
            playing && !ended ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
          }`}
        >
          <button
            onClick={toggle}
            className="w-16 rounded-full border border-white/25 px-3 py-1 tracking-widest uppercase hover:border-red-500 hover:text-white"
          >
            {ended ? 'Replay' : playing ? 'Pause' : 'Play'}
          </button>
          <span className="w-24 font-mono tabular-nums">
            {fmt(t)} / {fmt(DURATION)}
          </span>
          <input
            type="range"
            min={0}
            max={DURATION}
            step={0.01}
            value={t}
            onChange={(e) => {
              setPlaying(false);
              seek(parseFloat(e.target.value));
            }}
            className="h-px flex-1 cursor-pointer accent-red-500"
            aria-label="Timeline"
          />
          <button
            onClick={() => {
              unlockAudio();
              setSound((s) => !s);
            }}
            className="rounded-full border border-white/25 px-3 py-1 tracking-widest uppercase hover:border-red-500 hover:text-white"
          >
            Sound {sound ? 'on' : 'off'}
          </button>
        </div>
      </div>
    </div>
  );
}
