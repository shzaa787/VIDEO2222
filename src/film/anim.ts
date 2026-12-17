export const DURATION = 18.65;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const linear = (t: number) => t;
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out = (t: number) => 1 - Math.pow(1 - t, 3);
export const inn = (t: number) => t * t * t;
export const outBack = (t: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** eased progress of time t between a and b */
export const pr = (t: number, a: number, b: number, e: (x: number) => number = inOut) =>
  e(clamp((t - a) / (b - a)));

export const rectPath = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y}H${x + w}V${y + h}H${x}Z`;

export const circlePath = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx} ${cy + r}A${r} ${r} 0 1 1 ${cx} ${cy - r}`;

export const linePath = (x1: number, y1: number, x2: number, y2: number) =>
  `M${x1} ${y1}L${x2} ${y2}`;

export const polyPath = (pts: [number, number][]) =>
  pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]} ${p[1]}`).join('');

/** evenly spaced points along a polyline */
export function sample(pts: [number, number][], spacing: number): [number, number][] {
  const res: [number, number][] = [];
  let carry = 0;
  res.push(pts[0]);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    let d = spacing - carry;
    while (d <= len) {
      res.push([lerp(x1, x2, d / len), lerp(y1, y2, d / len)]);
      d += spacing;
    }
    carry = len - (d - spacing);
  }
  return res;
}

/** point on a rectangle perimeter, clockwise from top-left. u in 0..1 */
export function perimeter(x: number, y: number, w: number, h: number, u: number): [number, number] {
  const total = 2 * (w + h);
  let d = u * total;
  if (d <= w) return [x + d, y];
  d -= w;
  if (d <= h) return [x + w, y + d];
  d -= h;
  if (d <= w) return [x + w - d, y + h];
  d -= w;
  return [x, y + h - d];
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mixHex(a: string, b: string, t: number) {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`;
}
