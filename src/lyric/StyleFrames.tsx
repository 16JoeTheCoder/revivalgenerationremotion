import { AbsoluteFill, Still } from "remotion";

type Look = {
  background: string;
  font: React.CSSProperties;
  lit: string;
  accent: string;
  Art: React.FC;
};

const Dawn: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 70% 45% at 50% 108%, #ffd58a 0%, #f0783c 28%, rgba(150,50,90,0.55) 60%, transparent 100%)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "repeating-conic-gradient(from 2deg at 50% 112%, rgba(255,220,170,0.10) 0deg, transparent 4deg, transparent 11deg)",
        maskImage: "radial-gradient(circle at 50% 100%, black, transparent 75%)",
      }}
    />
  </AbsoluteFill>
);

const blobs = [
  [18, 30, 900, "#12c2b0"],
  [78, 22, 800, "#5b3df5"],
  [62, 82, 1000, "#c2337f"],
  [30, 88, 700, "#1d6bd8"],
] as const;

const Breath: React.FC = () => (
  <AbsoluteFill>
    {blobs.map(([x, y, s, c]) => (
      <div
        key={c}
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: s,
          height: s * 0.65,
          translate: "-50% -50%",
          rotate: `${x - 45}deg`,
          borderRadius: "50%",
          background: c,
          opacity: 0.55,
          filter: "blur(130px)",
        }}
      />
    ))}
  </AbsoluteFill>
);

const Ember: React.FC = () => (
  <svg viewBox="0 0 1920 1080">
    <defs>
      <radialGradient id="core">
        <stop offset="0" stopColor="#ff5a1f" stopOpacity="0.75" />
        <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="960" cy="540" rx="1050" ry="620" fill="url(#core)" />
    {Array.from({ length: 9 }, (_, i) => (
      <circle
        key={i}
        cx="960"
        cy="540"
        r={300 + i * 110}
        fill="none"
        stroke="#ff8a3d"
        strokeWidth={14 - i}
        strokeDasharray={`${180 + i * 60} ${90 + i * 25}`}
        opacity={0.32 - i * 0.025}
      />
    ))}
    {Array.from({ length: 140 }, (_, i) => (
      <circle
        key={`s${i}`}
        cx={(i * 733) % 1920}
        cy={(i * 419) % 1080}
        r={1 + (i % 4)}
        fill="#ffd2a0"
        opacity={0.15 + (i % 5) * 0.1}
      />
    ))}
  </svg>
);

const looks: Record<string, Look> = {
  dawn: {
    background: "linear-gradient(#070b22, #1b1440 60%, #3a1b45)",
    font: { fontFamily: "Segoe UI", fontWeight: 900, fontSize: 168 },
    lit: "#fff7ea",
    accent: "#ffd98c",
    Art: Dawn,
  },
  breath: {
    background: "#060a17",
    font: { fontFamily: "Segoe UI", fontWeight: 700, fontSize: 168 },
    lit: "#ffffff",
    accent: "#8dfff0",
    Art: Breath,
  },
  ember: {
    background: "#0c0507",
    font: {
      fontFamily: "Bahnschrift",
      fontWeight: 700,
      fontStretch: "condensed",
      fontSize: 230,
      textTransform: "uppercase",
    },
    lit: "#fff3e6",
    accent: "#ffb02e",
    Art: Ember,
  },
};

const words = [
  ["A", "sung"],
  ["revival", "active"],
  ["generation", "next"],
] as const;

const StyleFrame: React.FC<{ look: string }> = ({ look }) => {
  const { background, font, lit, accent, Art } = looks[look];
  return (
    <AbsoluteFill style={{ background }}>
      <Art />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignContent: "center",
          flexDirection: "row",
          flexWrap: "wrap",
          columnGap: "0.28em",
          padding: "0 150px",
          textAlign: "center",
          lineHeight: 1.12,
          ...font,
        }}
      >
        {words.map(([w, state]) => (
          <span
            key={w}
            style={{
              color: state === "active" ? accent : lit,
              opacity: state === "next" ? 0.38 : 1,
              scale: state === "active" ? "1.05" : "1",
              textShadow:
                state === "active"
                  ? `0 0 28px ${accent}, 0 0 70px ${accent}88`
                  : "0 4px 30px rgba(0,0,0,0.55)",
            }}
          >
            {w}
          </span>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const StyleFrames: React.FC = () => (
  <>
    {Object.keys(looks).map((look) => (
      <Still
        key={look}
        id={`Style-${look}`}
        component={StyleFrame}
        width={1920}
        height={1080}
        defaultProps={{ look }}
      />
    ))}
  </>
);
