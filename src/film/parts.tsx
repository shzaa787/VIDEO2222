import { createContext, useContext, type ReactNode } from 'react';

export const RED = '#ff2e44';
export const WHITE = '#f3f3f3';
export const BG = '#030304';
export const FONT = '"Inter", "Helvetica Neue", "Segoe UI", Arial, sans-serif';

/** multiplier for stroke widths (used when a group is scaled down) */
export const StrokeK = createContext(1);

type SProps = {
  d: string;
  prog?: number;
  c?: string;
  w?: number;
  o?: number;
  glow?: number;
  fill?: string;
  fo?: number;
  cap?: 'butt' | 'round';
};

/** Crisp outline that can be drawn on (pathLength trick) with an optional soft glow underlay */
export function S({ d, prog = 1, c = WHITE, w = 2, o = 1, glow = 0, fill, fo = 1, cap = 'butt' }: SProps) {
  const k = useContext(StrokeK);
  if (o <= 0.001) return null;
  const visible = prog > 0.001;
  if (!visible && !fill) return null;
  const dash =
    prog < 0.999
      ? { pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - prog }
      : ({} as Record<string, never>);
  return (
    <g opacity={o}>
      {fill && <path d={d} fill={fill} fillOpacity={fo} stroke="none" />}
      {glow > 0 && visible && (
        <>
          <path d={d} fill="none" stroke={c} strokeWidth={w * k * 7} opacity={0.07 * glow} strokeLinecap="round" strokeLinejoin="round" {...dash} />
          <path d={d} fill="none" stroke={c} strokeWidth={w * k * 3.2} opacity={0.18 * glow} strokeLinecap="round" strokeLinejoin="round" {...dash} />
        </>
      )}
      {visible && (
        <path d={d} fill="none" stroke={c} strokeWidth={w * k} strokeLinecap={cap} strokeLinejoin="miter" {...dash} />
      )}
    </g>
  );
}

type DotProps = { x: number; y: number; r?: number; c?: string; o?: number; halo?: number; haloR?: number };

/** Solid point with soft radial halo */
export function Dot({ x, y, r = 4, c = RED, o = 1, halo = 1, haloR = 7 }: DotProps) {
  if (o <= 0.001 || r <= 0) return null;
  return (
    <g opacity={o}>
      {halo > 0 && (
        <circle cx={x} cy={y} r={r * haloR} fill={c === RED ? 'url(#haloRed)' : 'url(#haloWhite)'} opacity={halo} />
      )}
      <circle cx={x} cy={y} r={r} fill={c} />
    </g>
  );
}

type TProps = {
  x: number;
  y: number;
  size?: number;
  o?: number;
  c?: string;
  ls?: number;
  weight?: number;
  glow?: string;
  dy?: number;
  children: ReactNode;
};

/** Centered uppercase text */
export function T({ x, y, size = 28, o = 1, c = WHITE, ls = 0.16, weight = 700, glow, dy = 0, children }: TProps) {
  if (o <= 0.001) return null;
  return (
    <text
      x={x + (ls * size) / 2}
      y={y + dy}
      textAnchor="middle"
      fill={c}
      opacity={o}
      style={{
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: `${ls}em`,
        filter: glow ? `drop-shadow(0 0 ${size * 0.35}px ${glow})` : undefined,
      }}
    >
      {children}
    </text>
  );
}
