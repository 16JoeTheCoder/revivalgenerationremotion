import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";

export const MyComposition = () => (
  <Composition
    id="MyComp"
    component={TitleCard}
    durationInFrames={300}
    fps={30}
    width={1920}
    height={1080}
  />
);

const ease = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
  easing: Easing.bezier(0.16, 1, 0.3, 1),
} as const;

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const title = interpolate(frame, [10, 50], [0, 1], ease);
  const line = interpolate(frame, [35, 80], [0, 600], ease);
  const sub = interpolate(frame, [60, 100], [0, 1], ease);
  const exit = interpolate(frame, [265, 295], [1, 0], ease);
  const zoom = interpolate(frame, [0, 300], [1, 1.06]);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 40%, #1d2744, #07090f 75%)",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Segoe UI, Arial, sans-serif",
        color: "white",
      }}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: exit,
          scale: String(zoom),
        }}
      >
        <div
          style={{
            fontSize: 150,
            fontWeight: 800,
            opacity: title,
            translate: `0 ${(1 - title) * 60}px`,
          }}
        >
          My First Video
        </div>
        <div
          style={{ width: line, height: 8, background: "#5b8cff", margin: 32 }}
        />
        <div style={{ fontSize: 56, opacity: sub, color: "#b8c4e0" }}>
          Made with Remotion
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
