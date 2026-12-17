import { useMemo } from 'react';
import { DURATION, pr, linear } from './anim';
import { BG } from './parts';
import { Scene12, Scene3 } from './scenesA';
import { Scene4, Scene5, Scene6, Scene7 } from './scenesB';

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Dust({ t }: { t: number }) {
  const parts = useMemo(() => {
    const r = mulberry(7);
    return Array.from({ length: 58 }, (_, i) => ({
      x: r() * 1920,
      y: r() * 1080,
      rad: 0.7 + r() * 1.1,
      base: 0.05 + r() * 0.12,
      sp: 2 + r() * 5,
      dx: (r() - 0.5) * 3,
      ph: r() * 6.28,
      f: 0.4 + r() * 0.9,
      red: i % 11 === 0,
    }));
  }, []);
  return (
    <g>
      {parts.map((p, i) => {
        const y = (((p.y - t * p.sp) % 1080) + 1080) % 1080;
        const x = p.x + t * p.dx;
        const o = p.base * (0.6 + 0.4 * Math.sin(t * p.f + p.ph));
        return <circle key={i} cx={x} cy={y} r={p.rad} fill={p.red ? '#ff2e44' : '#ffffff'} opacity={p.red ? o * 0.8 : o} />;
      })}
    </g>
  );
}

export default function Film({ t }: { t: number }) {
  const master = 1 - pr(t, 18.3, DURATION, linear);
  return (
    <svg viewBox="0 0 1920 1080" className="block h-full w-full" role="img" aria-label="Documentary motion graphics sequence">
      <defs>
        <radialGradient id="haloRed">
          <stop offset="0" stopColor="#ff2e44" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#ff2e44" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ff2e44" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="haloWhite">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
          <stop offset="0" stopColor="#0b0b0e" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1920" height="1080" fill={BG} />
      <rect width="1920" height="1080" fill="url(#vignette)" />
      <g opacity={master}>
        <Dust t={t} />
        <Scene12 t={t} />
        <Scene3 t={t} />
        <Scene4 t={t} />
        <Scene5 t={t} />
        <Scene6 t={t} />
        <Scene7 t={t} />
      </g>
    </svg>
  );
}
