import { BG, Dot, RED, S, T, WHITE } from './parts';
import {
  circlePath,
  clamp,
  inn,
  lerp,
  linePath,
  linear,
  out,
  outBack,
  pr,
  rectPath,
  sample,
} from './anim';

/* ------------------------------------------------------------------ */
/* Scene 1 + 2 : the records, the numbers -> the unexpected discovery  */
/* ------------------------------------------------------------------ */

function cam(t: number) {
  const cp = pr(t, 1.15, 2.1);
  return { sc: lerp(1, 2.4, cp), fx: lerp(960, 1030, cp), fy: lerp(540, 450, cp) };
}

const ROW_LENS = [300, 250, 290, 180, 270, 310, 220, 260, 300, 190, 280, 240, 300, 210, 250, 270];

function Page({ t }: { t: number }) {
  const { sc, fx, fy } = cam(t);
  const fade = 1 - pr(t, 2.17, 2.6);
  const dim = lerp(1, 0.38, pr(t, 1.3, 1.75));
  const pageH = lerp(0.01, 470, pr(t, 0.55, 1.05));
  const dotO = pr(t, 0, 0.2, out) * (1 - pr(t, 0.28, 0.5, linear));
  const hw = lerp(0, 180, pr(t, 0.25, 0.6, out));
  const lineO = 1 - pr(t, 0.6, 0.95, linear);
  const back = pr(t, 0.85, 1.3, out);
  const content = t > 0.95;
  const marks = pr(t, 1.45, 1.9, linear);

  return (
    <g
      opacity={fade}
      transform={`translate(960 540) scale(${sc}) translate(${-fx} ${-fy})`}
    >
      <Dot x={960} y={540} r={3.2} c={WHITE} o={dotO} halo={0.9} />
      <S d={linePath(960 - hw, 540, 960 + hw, 540)} w={1.6} o={lineO} glow={1} />

      {t > 0.8 && (
        <>
          <g transform={`translate(${lerp(0, -17, back)} ${lerp(0, -13, back)}) rotate(${lerp(0, -2.4, back)} 960 540)`}>
            <S d={rectPath(780, 305, 360, 470)} w={1.3} o={0.6 * dim} fill={BG} />
          </g>
          <g transform={`translate(${lerp(0, 15, back)} ${lerp(0, -24, back)}) rotate(${lerp(0, 2.6, back)} 960 540)`}>
            <S d={rectPath(780, 305, 360, 470)} w={1.3} o={0.7 * dim} fill={BG} />
          </g>
        </>
      )}

      {t > 0.55 && (
        <S d={rectPath(780, 540 - pageH / 2, 360, pageH)} w={1.6} o={dim} fill={BG} glow={0.5} />
      )}

      {content && (
        <g opacity={dim}>
          <S d={linePath(804, 336, 880, 336)} w={4} prog={pr(t, 0.95, 1.2, out)} />
          {ROW_LENS.map((len, i) => {
            const y = 366 + i * 24;
            const inBand = y > 398 && y < 498;
            const L = inBand ? Math.min(len, 120) : len;
            return (
              <S
                key={i}
                d={linePath(804, y, 804 + L, y)}
                w={1.2}
                o={0.75}
                prog={pr(t, 1.0 + i * 0.018, 1.3 + i * 0.018, out)}
              />
            );
          })}
        </g>
      )}

      {/* neutral placeholders inside the scan section */}
      {marks > 0 && (
        <g opacity={marks}>
          {[430, 450, 470].map((y, i) => (
            <g key={y}>
              <S d={rectPath(967, y - 4.5, 9, 9)} w={1} o={0.9} />
              <S d={linePath(986, y, 1030 + (i % 2) * 14, y)} w={1.1} o={0.85} />
              {[0, 1, 2].map((k) => (
                <circle key={k} cx={1068 + k * 11} cy={y} r={1.7} fill={WHITE} opacity={0.7} />
              ))}
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

// dotted path layout (relative to centre)
const A30 = (Math.PI * 30) / 180;
const A150 = (Math.PI * 150) / 180;
const FR = 110;
const PATH1 = sample(
  [
    [Math.cos(A30) * FR, Math.sin(A30) * FR],
    [Math.cos(A30) * 270, Math.sin(A30) * 270],
  ],
  15,
);
const PATH2 = sample(
  [
    [Math.cos(A150) * FR, Math.sin(A150) * FR],
    [Math.cos(A150) * 270, Math.sin(A150) * 270],
  ],
  15,
);
const PATH3_PTS: [number, number][] = [
  [0, -110],
  [0, -200],
  [112, -252],
];
const PATH3 = sample(PATH3_PTS, 14);
const FRAG_ANGLES = [-90, 30, 150];

function Discovery({ t }: { t: number }) {
  const cx = 960;
  const cy = 540;
  const { sc, fx, fy } = cam(t);
  const fcx = 960 + (1030 - fx) * sc;
  const fcy = 540 + (450 - fy) * sc;
  const contract = pr(t, 2.17, 2.7);
  const fw = lerp(150 * sc, 26, contract);
  const fh = lerp(80 * sc, 26, contract);
  const frameX = lerp(fcx, cx, contract);
  const frameY = lerp(fcy, cy, contract);

  const collapse = pr(t, 4.75, 5.3, inn);
  const gs = 1 - 0.88 * collapse;
  const go = 1 - pr(t, 5.0, 5.35, linear);

  const squareO = 1 - pr(t, 2.85, 3.15, linear);
  const ringP = pr(t, 2.55, 3.0, out);
  const ringO = lerp(1, 0.4, pr(t, 3.0, 3.5));
  const split = pr(t, 2.85, 3.4, out);
  const dotsP = pr(t, 3.1, 3.75, linear);
  const endP = pr(t, 3.55, 3.85, out);

  // magnifier travels along the odd path and parks over the bend
  const m = pr(t, 3.15, 3.65);
  const lensY = lerp(-110, -200, m);
  const lensO = pr(t, 3.1, 3.3, linear);

  const pulse = pr(t, 3.65, 4.2, out);
  const bump = pr(t, 3.6, 3.9, linear) * (1 - pr(t, 3.9, 4.9, linear));
  const label = pr(t, 3.6, 3.9, linear) * (1 - pr(t, 4.55, 4.85, linear));

  const renderDots = (pts: [number, number][], key: string, emphasis = 0.6) =>
    pts.map(([x, y], j) => {
      const a = clamp(dotsP * pts.length - j);
      return a > 0 ? <circle key={key + j} cx={cx + x} cy={cy + y} r={1.7} fill={WHITE} opacity={emphasis * a} /> : null;
    });

  return (
    <g transform={`translate(${cx} ${cy}) scale(${gs}) translate(${-cx} ${-cy})`} opacity={go}>
      {/* scan frame -> small glowing square */}
      <Dot x={cx} y={cy} r={1} c={RED} halo={0.9 * contract * (1 - pr(t, 3.0, 3.3, linear))} haloR={70} />
      <S
        d={rectPath(frameX - fw / 2, frameY - fh / 2, fw, fh)}
        c={RED}
        w={2.4}
        glow={1.6}
        prog={pr(t, 1.1, 1.5, out)}
        o={t < 2.17 ? 1 : squareO}
        fill={RED}
        fo={contract * contract}
      />

      {/* white circle */}
      <S d={circlePath(cx, cy, 70)} prog={ringP} w={1.4} o={ringO} glow={0.8} />

      {/* fragments */}
      {split > 0 &&
        FRAG_ANGLES.map((a) => {
          const r = (a * Math.PI) / 180;
          const x = cx + Math.cos(r) * FR * split;
          const y = cy + Math.sin(r) * FR * split;
          return (
            <S
              key={a}
              d={rectPath(x - 6.5, y - 6.5, 13, 13)}
              c={RED}
              w={1.4}
              glow={1.4}
              fill={RED}
              o={clamp(split * 3)}
            />
          );
        })}

      {/* orderly dotted paths, one bends */}
      {renderDots(PATH1, 'a')}
      {renderDots(PATH2, 'b')}
      {renderDots(PATH3, 'c', 0.8)}
      {endP > 0 && (
        <g opacity={endP * 0.8}>
          <circle cx={cx + PATH1[PATH1.length - 1][0]} cy={cy + PATH1[PATH1.length - 1][1]} r={5} fill="none" stroke={WHITE} strokeWidth={1.2} />
          <circle cx={cx + PATH2[PATH2.length - 1][0]} cy={cy + PATH2[PATH2.length - 1][1]} r={5} fill="none" stroke={WHITE} strokeWidth={1.2} />
          <circle cx={cx + PATH3_PTS[2][0]} cy={cy + PATH3_PTS[2][1]} r={5} fill="none" stroke={WHITE} strokeWidth={1.2} />
        </g>
      )}

      {/* the strange point */}
      {t > 3.5 && (
        <>
          <Dot x={cx} y={cy - 200} r={1} halo={0.8 * bump} haloR={46} />
          <S
            d={circlePath(cx, cy - 200, lerp(7, 40, pulse))}
            c={RED}
            w={1.6}
            o={(1 - pulse) * pr(t, 3.62, 3.7, linear)}
            glow={1}
          />
          <Dot x={cx} y={cy - 200} r={5.5 + 2.5 * Math.sin(Math.PI * pulse)} o={pr(t, 3.5, 3.65, linear)} halo={0.5} haloR={4} />
        </>
      )}

      {/* magnifier */}
      {lensO > 0 && (
        <g opacity={lensO} transform={`translate(${cx} ${cy + lensY}) scale(${lerp(0.7, 1, lensO)})`}>
          <S d={circlePath(0, 0, 30)} w={2.2} glow={0.7} c={WHITE} />
          <S d={linePath(21.5, 21.5, 48, 48)} w={4} c={WHITE} cap="round" />
        </g>
      )}

      <T x={cx} y={cy + 215} size={22} ls={0.5} o={label * 0.9} dy={(1 - label) * 6}>
        STRANGER
      </T>
    </g>
  );
}

export function Scene12({ t }: { t: number }) {
  if (t > 5.5) return null;
  return (
    <>
      {t < 2.8 && <Page t={t} />}
      {t > 1.0 && <Discovery t={t} />}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 3 : historical records                                        */
/* ------------------------------------------------------------------ */

const LENS = [
  [150, 118, 146, 100, 140, 110, 126, 80],
  [118, 146, 90, 150, 126, 100, 138, 108],
  [146, 108, 138, 120, 90, 150, 100, 128],
];

function Doc({
  v = 0,
  o = 1,
  prog = 1,
  content = 1,
  seal = 0,
  w = 190,
  h = 250,
  lineW = 1.3,
}: {
  v?: number;
  o?: number;
  prog?: number;
  content?: number;
  seal?: number;
  w?: number;
  h?: number;
  lineW?: number;
}) {
  const hw = w / 2;
  const hh = h / 2;
  return (
    <g>
      <S d={rectPath(-hw, -hh, w, h)} prog={prog} w={1.8} o={o} fill={BG} glow={0.5} />
      {content > 0.01 && (
        <g opacity={o}>
          <S d={linePath(-hw + 20, -hh + 26, -hw + (v === 1 ? 42 : 76), -hh + 26)} w={4} prog={pr(content, 0, 0.3, out)} />
          {v === 1 && <S d={rectPath(hw - 52, -hh + 16, 32, 20)} w={1.2} prog={pr(content, 0, 0.35, out)} o={0.8} />}
          {LENS[v].map((len, i) => {
            const y = -hh + 58 + i * 21;
            let L = Math.min(len, 150);
            if (v === 0 && i >= 5) L = Math.min(L, 62);
            return (
              <S
                key={i}
                d={linePath(-hw + 20, y, -hw + 20 + L, y)}
                w={lineW}
                o={0.8}
                prog={pr(content, 0.05 + i * 0.07, 0.45 + i * 0.07, out)}
              />
            );
          })}
        </g>
      )}
      {v === 0 && seal > 0.01 && (
        <g>
          <S d={circlePath(hw - 52, hh - 50, 23)} c={RED} w={2} glow={1.3} prog={seal} />
          <S d={circlePath(hw - 52, hh - 50, 14)} c={RED} w={1.2} prog={pr(seal, 0.3, 1, linear)} />
          <Dot x={hw - 52} y={hh - 50} r={3} halo={0.7} haloR={5} o={pr(seal, 0.6, 1, linear)} />
        </g>
      )}
    </g>
  );
}

export function Scene3({ t }: { t: number }) {
  if (t < 4.9 || t > 8.4) return null;
  const cx = 960;
  const cy = 520;
  const form = pr(t, 5.0, 5.5, out);
  const content = pr(t, 5.5, 6.0, linear);
  const seal = pr(t, 5.9, 6.4, out);
  const f2 = pr(t, 5.55, 6.05, out);
  const f3 = pr(t, 5.8, 6.3, out);
  const al = pr(t, 6.35, 6.85);
  const cl = pr(t, 7.73, 8.15);
  const flip = 1 - pr(t, 8.15, 8.35, inn);
  const fadeAll = 1 - pr(t, 7.73, 8.05, linear);

  const p2x = lerp(lerp(lerp(0, 50, f2), 9, al), 0, cl);
  const p2y = lerp(lerp(lerp(0, -6, f2), -9, al), 0, cl);
  const p2r = lerp(lerp(0, 5, f2), 0, al);
  const p3x = lerp(lerp(lerp(0, -50, f3), 18, al), 0, cl);
  const p3y = lerp(lerp(lerp(0, -6, f3), -18, al), 0, cl);
  const p3r = lerp(lerp(0, -5, f3), 0, al);

  const lineP = pr(t, 6.05, 6.45);
  const dotP = pr(t, 6.4, 6.65, outBack);
  const label = pr(t, 6.45, 6.8, linear) * fadeAll;
  const under = pr(t, 6.8, 7.2, out);

  return (
    <g>
      {flip > 0.02 && (
        <g transform={`translate(${cx} ${cy}) scale(${flip} 1)`}>
          {f3 > 0 && (
            <g transform={`translate(${p3x} ${p3y}) rotate(${p3r})`}>
              <Doc v={2} content={f3 * fadeAll} o={0.95} />
            </g>
          )}
          {f2 > 0 && (
            <g transform={`translate(${p2x} ${p2y}) rotate(${p2r})`}>
              <Doc v={1} content={f2 * fadeAll} o={0.95} />
            </g>
          )}
          <g transform={`scale(${lerp(0.3, 1, form)})`}>
            <Doc v={0} prog={form} o={pr(t, 5.0, 5.2, linear)} content={content * (1 - cl)} seal={seal * (1 - cl)} />
          </g>
        </g>
      )}

      <S d={linePath(cx, 395, cx, 322)} prog={lineP} o={fadeAll} w={1.3} glow={0.6} />
      <Dot x={cx} y={306} r={5.5 * dotP} o={dotP > 0 ? fadeAll : 0} halo={1} />

      <T x={cx} y={705} size={26} o={label} ls={0.22} dy={(1 - label) * 6}>
        HISTORICAL RECORDS
      </T>
      <S d={linePath(cx - 90, 728, cx + 90, 728)} c={RED} w={2} glow={1.2} prog={under} o={fadeAll} />
    </g>
  );
}

