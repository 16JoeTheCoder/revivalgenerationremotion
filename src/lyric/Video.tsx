import {
  AbsoluteFill,
  Composition,
  Html5Audio,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import energy from "../energy.json";
import lines from "../words.json";
import * as S from "./scenes";

const FPS = 30;
const SONG = 261.2;

type TextStyle = {
  font: React.CSSProperties;
  size: number;
  em: number; // average glyph width, em
  accent: string;
};

const caps: React.CSSProperties = {
  fontFamily: "Bahnschrift",
  fontWeight: 700,
  fontStretch: "condensed",
  textTransform: "uppercase",
};
const verse: TextStyle = { font: { fontFamily: "Segoe UI", fontWeight: 800 }, size: 160, em: 0.54, accent: "#ffd98c" };
const nations: TextStyle = { font: { fontFamily: "Bahnschrift", fontWeight: 700 }, size: 165, em: 0.54, accent: "#8dfff0" };
const chorus: TextStyle = { font: caps, size: 215, em: 0.49, accent: "#ffe066" };
const humble: TextStyle = { font: { fontFamily: "Georgia", fontWeight: 700, fontStyle: "italic" }, size: 150, em: 0.52, accent: "#cdb8ff" };
const bones = (accent: string): TextStyle => ({ font: { ...caps, letterSpacing: "0.03em" }, size: 220, em: 0.62, accent });
const glory: TextStyle = { font: { fontFamily: "Segoe UI", fontWeight: 900, textTransform: "uppercase" }, size: 165, em: 0.68, accent: "#fff27a" };

type Section = {
  line: number; // first lyric line (index into words.json)
  Scene: React.FC<S.SceneProps>;
  level: number;
  text: TextStyle;
};

const sec = (line: number, Scene: Section["Scene"], text: TextStyle, level = 1) => ({ line, Scene, text, level });

const plan: Section[] = [
  sec(0, S.FirstLight, verse),
  sec(4, S.Nations, nations),
  sec(8, S.Sunburst, chorus, 1),
  sec(18, S.Kneel, humble),
  sec(23, S.Sunburst, chorus, 2),
  sec(33, S.DryBones, bones("#a9d4ff"), 1),
  sec(37, S.DryBones, bones("#6dffdc"), 2),
  sec(41, S.DryBones, bones("#ffb45c"), 3),
  sec(45, S.DryBones, bones("#ffe066"), 4),
  sec(49, S.Glory, glory),
  sec(59, S.DryBones, bones("#ffe066"), 5),
  sec(63, S.DryBones, bones("#fff09a"), 6),
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (t: number, from: number, to: number) => interpolate(t, [from, to], [0, 1], clamp);

const timed = lines.map((l) => ({
  ...l,
  start: l.words[0].start,
  end: l.words[l.words.length - 1].end,
}));
// When each line appears (dimmed), ahead of its first word.
const shows = timed.map((l, i) =>
  Math.min(l.start - 0.05, Math.max(l.start - 1.3, i ? timed[i - 1].end + 0.15 : 0)),
);
const lastEnd = timed[timed.length - 1].end;

const timeline = [
  { start: 0, Scene: S.PreDawn, level: 1 },
  ...plan.map((s) => ({ start: shows[s.line], Scene: s.Scene, level: s.level })),
  { start: lastEnd + 2, Scene: S.FirstLight, level: 1 },
];

const XFADE = 0.8; // half-length of a scene dissolve, s

const Background: React.FC<{ t: number; frame: number }> = ({ t, frame }) => (
  <>
    {timeline.map((s, i) => {
      const end = timeline[i + 1]?.start ?? SONG;
      const o = i ? ramp(t, s.start - XFADE, s.start + XFADE) : 1;
      if (o === 0 || t > end + XFADE) return null;
      return (
        <AbsoluteFill
          key={s.start}
          style={{
            opacity: o,
            scale: String(1.02 + 0.07 * ramp(t, s.start, end) + (energy.kick[frame] ?? 0) * 0.012),
          }}
        >
          <s.Scene
            t={t}
            p={ramp(t, s.start, end)}
            level={s.level}
            kick={energy.kick[frame] ?? 0}
            loud={energy.loud[frame] ?? 0}
          />
        </AbsoluteFill>
      );
    })}
  </>
);

// One slow, soft shockwave as each big section lands.
const Bloom: React.FC<{ t: number }> = ({ t }) => (
  <>
    {timeline
      .filter((s) => s.Scene === S.Sunburst || s.Scene === S.Glory || s.Scene === S.DryBones)
      .map((s) => {
        const q = ramp(t, s.start + 0.6, s.start + 3);
        if (q === 0 || q === 1) return null;
        return (
          <div
            key={s.start}
            style={{
              position: "absolute",
              left: 960,
              top: 620,
              width: 200 + 2600 * (1 - (1 - q) ** 3),
              aspectRatio: "1",
              translate: "-50% -50%",
              borderRadius: "50%",
              border: "6px solid #fff2d0",
              boxShadow: "0 0 90px 20px rgba(255,200,120,0.6), inset 0 0 90px 20px rgba(255,200,120,0.5)",
              opacity: 0.6 * Math.sin(q * Math.PI) ** 0.6 * (1 - q),
            }}
          />
        );
      })}
  </>
);

const styleOf = (i: number) => [...plan].reverse().find((s) => i >= s.line)!.text;
const hero = /revival generation|worship You|people praise/i;

const Line: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const line = timed[i];
  const style = styleOf(i);
  const until = Math.min(shows[i + 1] ?? SONG, line.end + 3);
  const opacity = Math.min(ramp(t, shows[i], shows[i] + 0.2), 1 - ramp(t, until - 0.18, until));
  if (opacity <= 0) return null;
  const fit = 3000 / (line.text.length * style.em); // two rows at most
  const size = Math.min(style.size * (hero.test(line.text) ? 1.18 : 1), fit);
  return (
    <AbsoluteFill
      style={{
        opacity,
        justifyContent: "center",
        alignContent: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: "0.3em",
        padding: "0 120px 100px",
        lineHeight: 1.14,
        textAlign: "center",
        ...style.font,
        fontSize: size,
      }}
    >
      {line.words.map((w, k) => {
        const on = ramp(t, w.start - 0.04, w.start + 0.08);
        const end = Math.max(w.end, w.start + 0.2);
        const off = ramp(t, end, end + 0.3);
        const hot = on * (1 - off);
        return (
          <span
            key={k}
            style={{
              display: "inline-block",
              color: interpolateColors(hot, [0, 1], ["#ffffff", style.accent]),
              opacity: 0.5 + 0.5 * on,
              scale: String(1 + 0.07 * hot),
              textShadow: `0 0 ${30 * hot}px ${style.accent}, 0 0 ${80 * hot}px ${style.accent}, 0 5px 14px rgba(0,0,0,0.85), 0 0 45px rgba(0,0,0,0.6)`,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </AbsoluteFill>
  );
};

const NextLine: React.FC<{ t: number }> = ({ t }) => {
  const next = shows.findIndex((s) => s > t);
  if (next < 1) return null;
  const o = Math.min(ramp(t, shows[next - 1], shows[next - 1] + 0.3), 1 - ramp(t, shows[next] - 0.18, shows[next]));
  return (
    <div
      style={{
        position: "absolute",
        bottom: 54,
        width: "100%",
        textAlign: "center",
        font: "700 56px Segoe UI",
        color: "white",
        opacity: o * 0.7,
        textShadow: "0 3px 10px black, 0 0 30px black",
      }}
    >
      {timed[next].text}
    </div>
  );
};

const Title: React.FC<{ opacity: number }> = ({ opacity }) => (
  <AbsoluteFill
    style={{
      ...caps,
      opacity,
      justifyContent: "center",
      alignItems: "center",
      paddingBottom: 120,
      color: "#fff3e0",
      textShadow: "0 0 60px rgba(255,160,90,0.8), 0 6px 20px black",
      lineHeight: 1,
    }}
  >
    <div style={{ fontSize: 290, letterSpacing: "0.08em" }}>Revival</div>
    <div style={{ fontSize: 120, letterSpacing: "0.52em", marginRight: "-0.52em" }}>Generation</div>
  </AbsoluteFill>
);

const LyricVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const title = Math.max(
    ramp(t, 1.5, 5) * (1 - ramp(t, 12.5, 14.5)),
    ramp(t, lastEnd + 2.5, lastEnd + 4.5),
  );
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ opacity: Math.min(ramp(t, 0, 2), 1 - ramp(t, SONG - 5, SONG - 0.3)) }}>
        <Background t={t} frame={frame} />
        <Bloom t={t} />
        <AbsoluteFill
          style={{
            background: "radial-gradient(ellipse 62% 40% at 50% 46%, rgba(0,0,0,0.58), rgba(0,0,0,0.28) 65%, transparent)",
          }}
        />
        {timed.map((l, i) => (
          <Line key={l.line} i={i} t={t} />
        ))}
        <NextLine t={t} />
        <Title opacity={title} />
      </AbsoluteFill>
      <Html5Audio src={staticFile("song.mp3")} />
    </AbsoluteFill>
  );
};

export const Lyrics: React.FC = () => (
  <Composition
    id="RevivalLyrics"
    component={LyricVideo}
    durationInFrames={Math.ceil(SONG * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
