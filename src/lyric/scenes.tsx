import { AbsoluteFill, random } from "remotion";

export type SceneProps = {
  t: number; // song time, s
  p: number; // progress through the section, 0-1
  level: number; // repeat intensity
  kick: number; // 0-1, smoothed
  loud: number; // 0-1, smoothed
};

const W = 1920;
const H = 1080;
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const r = (key: string, i: number) => random(`${key}-${i}`);
const wrap = (v: number, m: number) => ((v % m) + m) % m;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    style={{ position: "absolute", width: "100%", height: "100%" }}
  >
    {children}
  </svg>
);

const Sky: React.FC<{ c: [string, string, string] }> = ({ c }) => (
  <AbsoluteFill
    style={{ background: `linear-gradient(${c[0]}, ${c[1]} 58%, ${c[2]})` }}
  />
);

const Glow: React.FC<{
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  color: string;
  o?: number;
}> = ({ id, x, y, rx, ry, color, o = 1 }) => (
  <>
    <radialGradient id={id}>
      <stop offset="0" stopColor={color} stopOpacity={o} />
      <stop offset="0.45" stopColor={color} stopOpacity={o * 0.42} />
      <stop offset="1" stopColor={color} stopOpacity={0} />
    </radialGradient>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
  </>
);

const Stars: React.FC<{ t: number; o: number }> = ({ t, o }) => (
  <g opacity={o}>
    {seq(230).map((i) => (
      <circle
        key={i}
        cx={wrap(r("sx", i) * W - t * (2 + r("sv", i) * 6), W)}
        cy={r("sy", i) * H * 0.8}
        r={0.7 + r("sr", i) ** 3 * 2.6}
        fill="#e8ecff"
        opacity={0.55 + 0.35 * Math.sin(t * (0.4 + r("sf", i)) + i)}
      />
    ))}
  </g>
);

const Ridge: React.FC<{
  seed: string;
  y: number;
  amp: number;
  drift: number;
  color: string;
  rim?: string;
}> = ({ seed, y, amp, drift, color, rim }) => {
  const step = 80;
  const off = wrap(drift, step);
  const first = Math.floor(drift / step);
  const pts = seq(28).map((i) => {
    const k = wrap(i + first, 96);
    const h =
      Math.sin((k / 96) * Math.PI * 10) * 0.5 + (r(seed, k) - 0.5) * 0.9;
    return `${i * step - off - step},${y + h * amp}`;
  });
  return (
    <path
      d={`M-80,${H} L${pts.join(" L")} L${W + 200},${H} Z`}
      fill={color}
      stroke={rim}
      strokeWidth={rim ? 2.5 : 0}
    />
  );
};

const Motes: React.FC<{
  id: string;
  t: number;
  n: number;
  speed: number; // px/s, negative rises
  color: string;
  size?: number;
  o?: number;
}> = ({ id, t, n, speed, color, size = 4, o = 0.8 }) => (
  <g fill={color}>
    {seq(n).map((i) => {
      const v = speed * (0.5 + r(`${id}v`, i));
      const y = wrap(r(`${id}y`, i) * 1200 + v * t, 1200) - 60;
      const x =
        r(`${id}x`, i) * W + Math.sin(t * (0.3 + r(`${id}f`, i)) + i) * 40;
      const s = 1 + r(`${id}s`, i) ** 2 * size;
      const fade = Math.min(1, Math.min(y + 60, 1140 - y) / 220);
      return (
        <g key={i} opacity={o * Math.max(0, fade)}>
          <circle cx={x} cy={y} r={s * 3} opacity={0.14} />
          <circle cx={x} cy={y} r={s} />
        </g>
      );
    })}
  </g>
);

const Rays: React.FC<{
  id: string;
  x: number;
  y: number;
  n: number;
  angle: number;
  width: number;
  color: string;
  o: number;
}> = ({ id, x, y, n, angle, width, color, o }) => (
  <>
    <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={1700}>
      <stop offset="0" stopColor={color} stopOpacity={o} />
      <stop offset="1" stopColor={color} stopOpacity={0} />
    </radialGradient>
    <g fill={`url(#${id})`}>
      {seq(n).map((i) => {
        const a = ((i / n) * 360 + angle) * (Math.PI / 180);
        const half = ((width * (0.35 + r(id, i))) / 2) * (Math.PI / 180);
        const pt = (b: number) =>
          `${x + Math.cos(b) * 1900},${y + Math.sin(b) * 1900}`;
        return <path key={i} d={`M${x},${y} L${pt(a - half)} L${pt(a + half)} Z`} />;
      })}
    </g>
  </>
);

const Rings: React.FC<{
  t: number;
  x: number;
  y: number;
  color: string;
  n: number;
  o: number;
  speed: number;
  squash?: number;
}> = ({ t, x, y, color, n, o, speed, squash = 1 }) => (
  <g fill="none" stroke={color}>
    {seq(n).map((i) => {
      const q = wrap(i / n + t * speed, 1);
      return (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx={80 + q * 1300}
          ry={(80 + q * 1300) * squash}
          strokeWidth={2 + (1 - q) * 7}
          opacity={o * Math.sin(q * Math.PI)}
        />
      );
    })}
  </g>
);

const Aurora: React.FC<{ t: number; colors: string[]; o: number }> = ({
  t,
  colors,
  o,
}) => (
  <g fill="none" strokeLinecap="round">
    {colors.map((c, i) => {
      const y = (x: number) =>
        210 + i * 110 + Math.sin(x / 330 + t * 0.35 + i * 2) * 90 +
        Math.sin(x / 150 - t * 0.22 + i) * 35;
      const d = seq(26)
        .map((k) => `${k ? "L" : "M"}${k * 80 - 40},${y(k * 80)}`)
        .join(" ");
      return [150, 80, 28].map((w) => (
        <path key={`${c}${w}`} d={d} stroke={c} strokeWidth={w} opacity={o * (w === 28 ? 0.16 : 0.07)} />
      ));
    })}
  </g>
);

// 1. Intro / outro: night before sunrise
export const PreDawn: React.FC<SceneProps> = ({ t, p }) => (
  <AbsoluteFill>
    <Sky c={["#02030c", "#0a0f2e", "#2a1740"]} />
    <Svg>
      <Stars t={t} o={1 - p * 0.35} />
      <Glow id="pd" x={960} y={900} rx={500 + p * 700} ry={90 + p * 250} color="#ff8c50" o={0.15 + p * 0.65} />
      <Ridge seed="a" y={900} amp={55} drift={t * 4} color="#0b0a1f" rim="rgba(255,160,100,0.35)" />
      <Ridge seed="b" y={990} amp={45} drift={t * 9} color="#04040d" />
    </Svg>
  </AbsoluteFill>
);

// 2. Verse 1: first light over layered hills
export const FirstLight: React.FC<SceneProps> = ({ t, p, loud }) => {
  const sunY = 930 - p * 150;
  return (
    <AbsoluteFill>
      <Sky c={["#071029", "#252259", "#8a3f5e"]} />
      <Svg>
        <Stars t={t} o={0.5 - p * 0.4} />
        <Glow id="fl" x={960} y={sunY} rx={1100} ry={480} color="#ff9a5c" o={0.55 + loud * 0.2} />
        <circle cx={960} cy={sunY} r={170} fill="#ffd9a0" />
        {[300, 430, 590].map((rad, i) => (
          <circle key={rad} cx={960} cy={sunY} r={rad} fill="none" stroke="#ffd9a0" strokeWidth={2} opacity={0.22 - i * 0.05} strokeDasharray="4 18" transform={`rotate(${t * (3 - i)} 960 ${sunY})`} />
        ))}
        <Ridge seed="c" y={800} amp={90} drift={t * 7} color="#4a2750" rim="#c76a6c" />
        <Ridge seed="d" y={900} amp={75} drift={t * 14} color="#25173d" rim="#7d3f63" />
        <Ridge seed="e" y={1010} amp={55} drift={t * 26} color="#0c0a1f" />
        <Motes id="fl" t={t} n={45} speed={-22} color="#ffd2a0" size={2.5} o={0.6} />
      </Svg>
    </AbsoluteFill>
  );
};

// 3. Verse 1b: the nations, a turning globe with arcs of light
const globe = seq(520).map((i) => {
  const y = 1 - (i / 519) * 2;
  return { y, rad: Math.sqrt(1 - y * y), a: i * 2.39996 };
});

export const Nations: React.FC<SceneProps> = ({ t, p, loud }) => {
  const R = 760;
  const cy = 1330 - p * 90;
  const project = (y: number, rad: number, a: number, lift = 1) => {
    const b = a + t * 0.17;
    return {
      x: 960 + Math.cos(b) * rad * R * lift,
      y: cy + (y * R * 0.94 + Math.sin(b) * rad * R * 0.3) * lift,
      z: Math.sin(b) * rad,
    };
  };
  return (
    <AbsoluteFill>
      <Sky c={["#030a1f", "#0b2350", "#14616e"]} />
      <Svg>
        <Stars t={t} o={0.45} />
        <Glow id="na" x={960} y={cy - R} rx={1150} ry={380} color="#38e0d0" o={0.35 + loud * 0.2} />
        <circle cx={960} cy={cy} r={R * 0.97} fill="#041028" stroke="#6ff5e4" strokeWidth={3} />
        {seq(8).map((i) => (
          <ellipse key={`m${i}`} cx={960} cy={cy} rx={Math.abs(Math.sin(t * 0.17 + (i * Math.PI) / 8)) * R * 0.97} ry={R * 0.97} fill="none" stroke="#6ff5e4" strokeWidth={2} opacity={0.22} />
        ))}
        {[-0.8, -0.55, -0.25].map((y) => (
          <ellipse key={y} cx={960} cy={cy + y * R * 0.94} rx={Math.sqrt(1 - y * y) * R * 0.97} ry={Math.sqrt(1 - y * y) * R * 0.17} fill="none" stroke="#6ff5e4" strokeWidth={2} opacity={0.22} />
        ))}
        {globe.map((g, i) => {
          const q = project(g.y, g.rad, g.a);
          return q.z > -0.15 ? (
            <circle key={i} cx={q.x} cy={q.y} r={3.5 + q.z * 4} fill="#8ffff0" opacity={0.4 + Math.max(0, q.z) * 0.6} />
          ) : null;
        })}
        {seq(9).map((i) => {
          const a = globe[40 + i * 23];
          const b = globe[75 + i * 29];
          const A = project(a.y, a.rad, a.a);
          const B = project(b.y, b.rad, b.a);
          const q = wrap(t * 0.28 + r("arc", i), 1);
          return (
            <path key={i} d={`M${A.x},${A.y} Q${(A.x + B.x) / 2},${Math.min(A.y, B.y) - 260} ${B.x},${B.y}`} fill="none" stroke="#ffe3a8" strokeWidth={4} pathLength={1} strokeDasharray="0.35 2" strokeDashoffset={0.35 - q * 1.35} opacity={Math.sin(q * Math.PI) * 0.85} />
          );
        })}
        <Motes id="na" t={t} n={30} speed={-30} color="#a8fff4" size={2} o={0.5} />
      </Svg>
    </AbsoluteFill>
  );
};

// 4. Chorus: sunrise. level 2 adds aurora and rings
export const Sunburst: React.FC<SceneProps> = ({ t, p, level, kick, loud }) => {
  const y = 1010 - p * 110;
  return (
    <AbsoluteFill>
      <Sky c={["#10092e", "#4a1850", "#e0583a"]} />
      <Svg>
        <Rays id="s1" x={960} y={y} n={22} angle={t * 4} width={9} color="#ffd48a" o={0.34 + loud * 0.12} />
        <Rays id="s2" x={960} y={y} n={13} angle={-t * 6.5} width={6} color="#ff9a6a" o={0.3} />
        {level > 1 && <Aurora t={t} colors={["#ff5f9e", "#ffb35c"]} o={0.9} />}
        <Glow id="sg" x={960} y={y} rx={1000 + kick * 90} ry={620 + kick * 60} color="#ff9c3c" o={0.85} />
        <circle cx={960} cy={y} r={250 + kick * 24 + level * 15} fill="#fff0c4" />
        <Rings t={t} x={960} y={y} color="#ffe2a8" n={level > 1 ? 6 : 4} o={0.25 + kick * 0.2} speed={0.11} />
        <Ridge seed="f" y={925} amp={70} drift={t * 12} color="#5a1c3c" rim="#ffb264" />
        <Ridge seed="g" y={1020} amp={50} drift={t * 28} color="#1c0a1d" rim="#a8464a" />
        <Motes id="sb" t={t} n={70 + level * 40} speed={-85} color="#ffd890" size={3.5} />
      </Svg>
    </AbsoluteFill>
  );
};

// 5. Verse 2: humbled, light falling from above
export const Kneel: React.FC<SceneProps> = ({ t, p, loud }) => (
  <AbsoluteFill>
    <Sky c={["#2b1e63", "#130d33", "#05040f"]} />
    <Svg>
      <Rays id="k1" x={960 + Math.sin(t * 0.2) * 130} y={-260} n={30} angle={Math.sin(t * 0.13) * 14} width={5} color="#b9a6ff" o={0.4 + loud * 0.15} />
      <Glow id="kg" x={960} y={-40} rx={620 + p * 600} ry={430 + p * 240} color="#cdbcff" o={0.5 + p * 0.25} />
      <path d={`M${900 - p * 80},-20 L${1020 + p * 80},-20 L${1150 + p * 520},1000 L${770 - p * 520},1000 Z`} fill="#ffe9c9" opacity={0.05 + p * p * 0.14} />
      <Glow id="kf" x={960} y={1010} rx={420 + p * 560} ry={70 + p * 80} color="#ffd9a8" o={0.3 + p * 0.5} />
      <Rings t={t} x={960} y={1010} color="#d8ccff" n={4} o={0.22} speed={0.07} squash={0.16} />
      <Motes id="kn" t={t} n={120} speed={30} color="#efe6ff" size={3} o={0.65} />
    </Svg>
  </AbsoluteFill>
);

// 6. Dry bones come awake: cracked ground lights up, life rises. level 1-6
const palettes: [string, [string, string, string], string][] = [
  ["#9fb4d0", ["#04060d", "#0f1828", "#1c2530"], "#8fb8e8"],
  ["#5fe8d0", ["#031014", "#08282f", "#12383a"], "#38e8c0"],
  ["#ffb050", ["#12070c", "#34111c", "#4a1c16"], "#ff8c2c"],
  ["#ffd860", ["#1a0820", "#561840", "#8a3018"], "#ffc030"],
];

export const DryBones: React.FC<SceneProps> = ({ t, p, level, kick, loud }) => {
  const [spark, sky, crack] = palettes[Math.min(level, 4) - 1];
  const horizon = 750;
  const cracks = seq(26).map((i) => {
    let x = 960;
    const dir = (i / 25 - 0.5) * 2;
    const pts = seq(9).map((k) => {
      const d = (k / 8) ** 1.7; // depth, bunched at the horizon
      x = 960 + dir * (90 + d * 1750) + (r(`cr${i}`, k) - 0.5) * 130 * d;
      return `${x},${horizon + d * 420}`;
    });
    return `M${pts.join(" L")}`;
  });
  const reach = Math.min(1, 0.25 + level * 0.14 + p * 0.2);
  return (
    <AbsoluteFill>
      <Sky c={sky} />
      <Svg>
        <Stars t={t} o={0.4 - level * 0.08} />
        {level >= 3 && <Rays id="db" x={960} y={horizon} n={16 + level * 2} angle={t * 5} width={7} color={spark} o={0.24 + loud * 0.1} />}
        <Glow id="dg" x={960} y={horizon} rx={620 + level * 130 + kick * 100} ry={120 + level * 55 + kick * 30} color={crack} o={0.35 + level * 0.1} />
        <rect x={0} y={horizon} width={W} height={H - horizon} fill="#07060a" />
        <linearGradient id="pillar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={spark} stopOpacity={0.75} />
          <stop offset="1" stopColor={spark} stopOpacity={0} />
        </linearGradient>
        {seq(5 + level * 5).map((i) => {
          const d = r("pd", i);
          const rise = Math.min(1, Math.max(0, p * 2.2 - r("pt", i)));
          const height = rise * (120 + r("ph", i) * 90 * level) * (1 + kick * 0.18);
          const w = 5 + d * 16;
          return (
            <rect key={`p${i}`} x={r("px", i) * W + Math.sin(t * 0.4 + i) * 12} y={horizon + d * 260 - height} width={w} height={height} rx={w / 2} fill="url(#pillar)" opacity={0.35 + 0.3 * Math.sin(t * 0.9 + i * 1.7) ** 2} />
          );
        })}
        <Rings t={t} x={960} y={horizon} color={spark} n={2 + level} o={0.12 + level * 0.035 + kick * 0.2} speed={0.08 + level * 0.015} squash={0.22} />
        {cracks.map((d, i) => (
          <g key={i} fill="none" stroke={crack} pathLength={1}>
            <path d={d} pathLength={1} strokeDasharray={`${reach * (0.6 + r("cl", i) * 0.4)} 2`} strokeWidth={14} opacity={0.14 + kick * 0.12} />
            <path d={d} pathLength={1} strokeDasharray={`${reach * (0.6 + r("cl", i) * 0.4)} 2`} strokeWidth={3} opacity={0.75} />
          </g>
        ))}
        <Motes id="dm" t={t} n={30 + level * 38} speed={-(25 + level * 26)} color={spark} size={2 + level * 0.6} />
      </Svg>
    </AbsoluteFill>
  );
};

// 7. Last chorus: glory
export const Glory: React.FC<SceneProps> = ({ t, p, kick, loud }) => (
  <AbsoluteFill>
    <Sky c={["#0a1450", "#6a2468", "#ff8a30"]} />
    <Svg>
      <Rays id="g1" x={960} y={540} n={28} angle={t * 7} width={7} color="#ffe09a" o={0.34 + loud * 0.12} />
      <Rays id="g2" x={960} y={540} n={17} angle={-t * 10} width={5} color="#ff78b0" o={0.28} />
      <Aurora t={t * 1.5} colors={["#48e8ff", "#ff5fae", "#ffc24a"]} o={1} />
      <Glow id="gg" x={960} y={1080} rx={1300 + kick * 120} ry={560 + kick * 70} color="#ffd060" o={0.9} />
      <Rings t={t} x={960} y={540} color="#fff0c8" n={7} o={0.2 + kick * 0.25} speed={0.15} />
      <g stroke="#fff0cc" strokeLinecap="round">
        {seq(150).map((i) => {
          const a = r("wa", i) * Math.PI * 2;
          const q = wrap(r("wq", i) + t * (0.16 + r("ws", i) * 0.2), 1);
          const d = 120 + q * q * 1150;
          const len = 8 + q * 60;
          return (
            <line key={i} x1={960 + Math.cos(a) * d} y1={540 + Math.sin(a) * d} x2={960 + Math.cos(a) * (d + len)} y2={540 + Math.sin(a) * (d + len)} strokeWidth={1 + q * 3.5} opacity={q * 0.8} />
          );
        })}
      </g>
      <Ridge seed="h" y={970 - p * 25} amp={60} drift={t * 18} color="#3c1030" rim="#ffd27a" />
      <Motes id="gl" t={t} n={90} speed={-120} color="#fff0b8" size={3} />
    </Svg>
  </AbsoluteFill>
);
