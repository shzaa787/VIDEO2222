import { BG, Dot, RED, S, StrokeK, T, WHITE } from './parts';
import {
  circlePath,
  clamp,
  inn,
  lerp,
  linePath,
  linear,
  mixHex,
  out,
  outBack,
  perimeter,
  polyPath,
  pr,
  rectPath,
} from './anim';

/* ------------------------------------------------------------------ */
/* Scene 4 : the magazine list                                         */
/* ------------------------------------------------------------------ */

const ROW_Y = [-100, -62, -24, 14, 52, 90];
const ROW_L = [118, 100, 114, 80, 106, 92];
const HL = 2;

function Cover() {
  return (
    <g>
      <S d={rectPath(0, -145, 220, 290)} w={1.8} fill={BG} glow={0.5} />
      <S d={linePath(10, -145, 10, 145)} w={1} o={0.35} />
      <S d={rectPath(26, -128, 178, 30)} w={3} />
      <S d={rectPath(26, -82, 178, 124)} w={1.3} o={0.9} />
      <S d={circlePath(162, -48, 14)} w={1.2} o={0.9} />
      <S d={polyPath([[26, 42], [78, -8], [112, 22], [150, -6], [204, 42]])} w={1.2} o={0.9} />
      <S d={linePath(26, 66, 146, 66)} w={1.2} o={0.7} />
      <S d={linePath(26, 84, 116, 84)} w={1.2} o={0.7} />
      <S d={linePath(26, 102, 166, 102)} w={1.2} o={0.7} />
      <S d={linePath(26, 124, 66, 124)} c={RED} w={3} glow={1.2} />
    </g>
  );
}

export function Scene4({ t }: { t: number }) {
  if (t < 8.3 || t > 10.3) return null;
  const sxm = pr(t, 8.35, 8.6, out);
  const open = pr(t, 8.7, 9.1);
  const cs = t < 8.7 ? sxm : lerp(1, -0.22, open);
  const mo = 1 - pr(t, 9.79, 10.1, linear);
  const intO = pr(t, 8.55, 8.8, linear);
  const hl = pr(t, 9.2, 9.5, out);
  const dimOthers = lerp(1, 0.3, pr(t, 9.2, 9.5, linear));
  const mm = pr(t, 9.79, 10.25);
  const label = pr(t, 9.0, 9.35, linear) * mo;
  const dotU = pr(t, 9.4, 9.78) * 0.461;
  const [dx, dy] = perimeter(960 - 92, 496 - 17, 184, 34, dotU);
  const coverTransform =
    t < 8.7 ? `translate(960 520) scale(${Math.max(sxm, 0.0001)} 1) translate(-110 0)` : `translate(850 520) scale(${cs === 0 ? 0.0001 : cs} 1)`;
  const coverO = (1 - 0.6 * open) * mo;

  return (
    <g>
      <g opacity={mo}>
        {t > 8.55 && (
          <g transform="translate(960 520)">
            <S d={rectPath(-110, -145, 220, 290)} w={1.8} o={intO} fill={BG} glow={0.5} />
            {ROW_Y.map((y, i) => {
              const p = pr(t, 8.85 + i * 0.06, 9.1 + i * 0.06, out);
              const isHl = i === HL;
              const o = isHl ? 1 : dimOthers;
              return (
                <g key={i}>
                  <S d={circlePath(-72, y, 4)} w={1.2} o={o * 0.9} c={isHl && hl > 0.5 ? RED : WHITE} prog={p} />
                  <S d={linePath(-56, y, -56 + ROW_L[i], y)} w={1.5} o={o * 0.85} prog={p} />
                </g>
              );
            })}
          </g>
        )}
        {t > 8.35 && (
          <g transform={coverTransform} opacity={coverO}>
            <Cover />
          </g>
        )}
        <Dot x={dx} y={dy} r={4.2} o={pr(t, 9.35, 9.45, linear)} halo={1} />
        <T x={960} y={720} size={24} ls={0.26} o={label} dy={(1 - label) * 6}>
          MAGAZINE LIST
        </T>
      </g>

      {/* highlighted row: later stretches into the browser's top edge */}
      <S
        d={rectPath(lerp(960 - 92, 700, mm), lerp(479, 315, mm), lerp(184, 520, mm), lerp(34, 0.01, mm))}
        c={mixHex(RED, WHITE, mm)}
        w={lerp(2, 1.8, mm)}
        prog={hl}
        glow={lerp(1.3, 0.3, mm)}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 5 : the 2012 website, then the three sources                  */
/* ------------------------------------------------------------------ */

const BL = 700;
const BT = 315;
const BW = 520;

function DocIcon() {
  return (
    <g>
      <S d={rectPath(-38, -49, 76, 98)} w={1.6} fill={BG} glow={0.5} />
      <S d={linePath(-26, -35, -6, -35)} w={3} />
      {[-20, -9, 2, 13].map((y, i) => (
        <S key={y} d={linePath(-26, y, 26 - i * 8, y)} w={1.1} o={0.75} />
      ))}
      <S d={circlePath(15, 30, 10)} c={RED} w={1.6} glow={1.2} />
      <Dot x={15} y={30} r={2.2} halo={0.6} haloR={4} />
    </g>
  );
}

function MagIcon() {
  return (
    <g>
      <S d={rectPath(-42, -54, 84, 108)} w={1.6} fill={BG} glow={0.5} />
      <S d={rectPath(-32, -44, 64, 12)} w={2.2} />
      <S d={rectPath(-32, -24, 64, 42)} w={1.1} o={0.85} />
      <S d={polyPath([[-32, 18], [-12, -4], [2, 8], [16, -2], [32, 18]])} w={1} o={0.8} />
      {[28, 37].map((y, i) => (
        <S key={y} d={linePath(-32, y, 22 - i * 20, y)} w={1.1} o={0.7} />
      ))}
      <S d={linePath(-32, 46, -14, 46)} c={RED} w={2.2} glow={1.2} />
    </g>
  );
}

function Arrow({ x1, x2, y, prog }: { x1: number; x2: number; y: number; prog: number }) {
  return (
    <g>
      <S d={linePath(x1, y, x2, y)} w={1.3} prog={prog} glow={0.5} />
      <S d={polyPath([[x2 - 8, y - 6], [x2, y], [x2 - 8, y + 6]])} w={1.3} prog={pr(prog, 0.8, 1, linear)} />
    </g>
  );
}

export function Scene5({ t }: { t: number }) {
  if (t < 10.2 || t > 14.1) return null;

  const frameP = pr(t, 10.2, 10.85);
  const barP = pr(t, 10.8, 11.1, out);
  const markerP = pr(t, 11.55, 11.8, outBack);
  const traceP = pr(t, 11.8, 12.3);
  const dateO = pr(t, 12.3, 12.55, linear);
  const dateBright = pr(t, 12.5, 12.85, linear);
  const bracketP = pr(t, 12.55, 12.9, out);

  const sh = pr(t, 12.7, 13.15);
  const k = lerp(1, 2.3, sh);
  const s = lerp(1, 0.27, sh);
  const tx = lerp(960, 1200, sh);
  const ty = lerp(480, 540, sh);

  const ic = pr(t, 13.0, 13.25, out);
  const arr1 = pr(t, 13.08, 13.3, out);
  const arr2 = pr(t, 13.15, 13.34, out);

  const ct = pr(t, 13.4, 13.9, inn);
  const wrapS = lerp(1, 0.05, ct);
  const wrapO = 1 - pr(t, 13.6, 13.95, linear);
  const wrapY = lerp(540, 470, ct);

  const hero = (a: number, b: number) => pr(t, a, b, out);

  return (
    <g transform={`translate(960 ${wrapY}) scale(${wrapS}) translate(-960 -540)`} opacity={wrapO}>
      {/* source icons that join the browser */}
      {ic > 0 && (
        <>
          <g opacity={ic} transform={`translate(720 540) scale(${lerp(0.8, 1, ic)})`}>
            <DocIcon />
          </g>
          <g opacity={ic} transform={`translate(960 540) scale(${lerp(0.8, 1, ic)})`}>
            <MagIcon />
          </g>
          <Arrow x1={772} x2={906} y={540} prog={arr1} />
          <Arrow x1={1016} x2={1118} y={540} prog={arr2} />
        </>
      )}

      {/* browser (scales down into the icon group) */}
      <g transform={`translate(${tx} ${ty}) scale(${s}) translate(-960 -480)`}>
        <StrokeK.Provider value={k}>
          <S d={linePath(BL, BT, BL + BW, BT)} w={1.8} glow={0.4} />
          <S d="M700 315V645H1220V315" prog={frameP} w={1.8} glow={0.5} fill={undefined} />
          <S d={linePath(BL, BT + 40, BL + BW, BT + 40)} w={1.3} prog={barP} o={0.9} />
          <S d={circlePath(BL + 24, BT + 20, 4.5)} c={RED} w={1.4} prog={barP} glow={1} />
          <S d={circlePath(BL + 42, BT + 20, 4.5)} w={1.2} prog={barP} o={0.8} />
          <S d={circlePath(BL + 60, BT + 20, 4.5)} w={1.2} prog={barP} o={0.8} />
          <S d={rectPath(BL + 96, BT + 12, 300, 16)} w={1} prog={barP} o={0.55} />

          <S d={rectPath(730, 385, 230, 130)} w={1.5} prog={hero(11.0, 11.35)} o={0.9} />
          {[395, 420, 445, 470].map((y, i) => (
            <S key={y} d={linePath(990, y, 990 + [190, 160, 200, 120][i], y)} w={1.4} o={0.8} prog={hero(11.1 + i * 0.07, 11.4 + i * 0.07)} />
          ))}
          {[550, 575, 600].map((y, i) => (
            <S key={y} d={linePath(730, y, 730 + [300, 250, 200][i], y)} w={1.4} o={0.7} prog={hero(11.3 + i * 0.07, 11.6 + i * 0.07)} />
          ))}

          {markerP > 0 && (
            <g>
              <S d={circlePath(1100, 515, 12 * markerP)} w={1.6} glow={1} />
              <Dot x={1100} y={515} r={2.6 * markerP} c={WHITE} halo={0.7} haloR={4} />
            </g>
          )}
          <S d="M1100 527V690H960V694" prog={traceP} w={1.3} glow={0.6} />

          {dateO > 0 && (
            <g>
              <Dot x={960} y={728} r={1} halo={0.9 * dateBright * dateO} haloR={64} />
              <T
                x={960}
                y={752}
                size={62}
                ls={0.04}
                c={RED}
                o={lerp(0.75, 1, dateBright) * dateO}
                glow={`rgba(255,46,68,${0.25 + 0.5 * dateBright})`}
              >
                2012
              </T>
            </g>
          )}
          <S d="M870 708H856V768H870" prog={bracketP} w={1.5} glow={0.6} />
          <S d="M1050 708H1064V768H1050" prog={bracketP} w={1.5} glow={0.6} />
        </StrokeK.Provider>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 6 : eleven contenders, one tier list                          */
/* ------------------------------------------------------------------ */

const OFF: [number, number][] = [
  [-96, -55], [-32, -55], [32, -55], [96, -55],
  [-64, 0], [0, 0], [64, 0],
  [-96, 55], [-32, 55], [32, 55], [96, 55],
];
const ORDER = OFF.map((o, i) => ({ o, i })).sort((a, b) => Math.hypot(...a.o) - Math.hypot(...b.o) || a.i - b.i);
const RANK: number[] = [];
ORDER.forEach((e, r) => (RANK[e.i] = r));

export function Scene6({ t }: { t: number }) {
  if (t < 13.5 || t > 16.1) return null;
  const point = pr(t, 13.6, 13.85, out) * (1 - pr(t, 13.95, 14.3, linear));
  const conv = pr(t, 14.85, 15.5);
  const fm = pr(t, 15.55, 15.95);
  const cy0 = lerp(380, 468, conv);
  const sc = lerp(1, 0.74, conv);
  const fadeOut = 1 - pr(t, 15.5, 15.9, linear);
  const frame = pr(t, 14.25, 14.85);
  const l1 = pr(t, 14.25, 14.6, linear);
  const l2 = pr(t, 14.95, 15.3, linear);

  return (
    <g>
      <Dot x={960} y={470} r={5 * point} o={point > 0 ? 1 : 0} halo={1} haloR={9} />

      {/* tier-list structure */}
      <g opacity={fadeOut}>
        <S d={rectPath(730, 480, 460, 160)} w={1.5} prog={frame} o={0.9} glow={0.4} />
        {[512, 544, 576, 608].map((y, i) => (
          <S key={y} d={linePath(730, y, 1190, y)} w={1} o={0.6} prog={pr(t, 14.5 + i * 0.07, 14.85 + i * 0.07, out)} />
        ))}
        <S d={linePath(792, 480, 792, 640)} w={1} o={0.6} prog={pr(t, 14.7, 15.0, out)} />
      </g>

      {/* the eleven markers */}
      {OFF.map(([ox, oy], i) => {
        const d = 13.85 + RANK[i] * 0.04;
        const e = pr(t, d, d + 0.45, outBack);
        if (e <= 0) return null;
        const tx = 960 + ox * sc;
        const ty = cy0 + oy * sc;
        let x = lerp(960, tx, e);
        let y = lerp(470, ty, e);
        x = lerp(x, 960, fm);
        y = lerp(y, 510, fm);
        const r = lerp(18, 14, conv) * (1 - 0.7 * fm);
        const o = clamp(e * 4) * (1 - fm);
        return (
          <g key={i} opacity={o}>
            <S d={circlePath(x, y, r)} w={1.7} glow={0.7} />
            <Dot x={x} y={y} r={3.2 * (1 - 0.7 * fm)} halo={0.7} haloR={4} />
          </g>
        );
      })}

      <T x={960} y={708} size={34} ls={0.14} o={l1 * fadeOut} dy={(1 - l1) * 6}>
        <tspan fill={RED}>11</tspan> CONTENDERS
      </T>
      <T x={960} y={754} size={34} ls={0.14} o={l2 * fadeOut} dy={(1 - l2) * 6}>
        ONE TIER LIST
      </T>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 7 : who really had the most money?                            */
/* ------------------------------------------------------------------ */

export function Scene7({ t }: { t: number }) {
  if (t < 15.7) return null;
  const cx = 960;
  const cy = 510;
  const circle = pr(t, 15.85, 16.25, out);
  const dot = pr(t, 16.15, 16.35, outBack);
  const rings = [
    { r: 72, a: 16.25, o: 0.75 },
    { r: 106, a: 16.4, o: 0.5 },
    { r: 140, a: 16.55, o: 0.32 },
  ];
  const line = pr(t, 16.9, 17.3);
  const crown = pr(t, 17.2, 17.65, out);
  const l1 = pr(t, 16.85, 17.25, linear);
  const l2 = pr(t, 17.45, 17.9, linear);
  const pulse = pr(t, 17.8, 18.3, out);

  return (
    <g>
      <S d={circlePath(cx, cy, 38)} prog={circle} w={1.8} glow={1} />
      {rings.map((rg) => (
        <S key={rg.r} d={circlePath(cx, cy, rg.r)} prog={pr(t, rg.a, rg.a + 0.35, out)} w={1.2} o={rg.o} />
      ))}
      <S d={circlePath(cx, cy, lerp(10, 60, pulse))} c={RED} w={1.4} o={(1 - pulse) * (t > 17.8 ? 1 : 0)} glow={1} />
      <S d={linePath(cx, cy - 10, cx, 356)} c={RED} w={2} glow={1.4} prog={line} />
      <Dot x={cx} y={cy} r={8 * dot} o={dot > 0 ? 1 : 0} halo={1} haloR={6} />

      {/* crown-like outline */}
      <g opacity={crown > 0 ? 1 : 0}>
        <S d={polyPath([[920, 324], [914, 282], [940, 304], [960, 272], [980, 304], [1006, 282], [1000, 324]]) + 'Z'} prog={crown} w={2} glow={0.9} />
        <S d={linePath(922, 334, 998, 334)} w={2} prog={pr(crown, 0.3, 1, linear)} />
        {[[914, 282], [960, 272], [1006, 282]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={3} fill={WHITE} opacity={pr(crown, 0.6, 1, linear)} />
        ))}
      </g>

      <T x={cx} y={726} size={38} ls={0.12} o={l1} dy={(1 - l1) * 8}>
        WHO REALLY HAD
      </T>
      <T x={cx} y={774} size={38} ls={0.12} o={l2} dy={(1 - l2) * 8}>
        THE <tspan fill={RED}>MOST MONEY</tspan>?
      </T>
    </g>
  );
}
