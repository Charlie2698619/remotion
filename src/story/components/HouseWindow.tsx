import type { CSSProperties } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../constants";

type HouseWindowProps = {
  left?: number;
  bottom?: number;
  scale?: number;
  childMood?: "afraid" | "smiling";
  glow?: number;
};

export const HouseWindow = ({
  left = 210,
  bottom = 96,
  scale = 1,
  childMood = "afraid",
  glow = 1,
}: HouseWindowProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = interpolate(frame, [0, 0.9 * fps], [28, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const windowPulse = 0.92 + Math.sin(frame / 28) * 0.05 * glow;
  const smiling = childMood === "smiling";

  const shell: CSSProperties = {
    position: "absolute",
    left,
    bottom,
    width: 412,
    height: 350,
    transform: `translateY(${entrance}px) scale(${scale})`,
    transformOrigin: "bottom left",
  };

  return (
    <div style={shell}>
      <div
        style={{
          position: "absolute",
          left: 28,
          bottom: 0,
          width: 346,
          height: 236,
          borderRadius: "28px 28px 12px 12px",
          background: `linear-gradient(180deg, ${COLORS.house}, #45385f)`,
          boxShadow: "0 26px 52px rgba(18, 16, 45, 0.28)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 4,
          bottom: 212,
          width: 396,
          height: 116,
          clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
          background: `linear-gradient(180deg, ${COLORS.roof}, #322747)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 134,
          bottom: 76,
          width: 142,
          height: 126,
          borderRadius: 24,
          background: `radial-gradient(circle at 50% 40%, ${COLORS.window}, ${COLORS.windowDim})`,
          opacity: 0.82 + glow * 0.12,
          boxShadow: `0 0 ${48 + glow * 58}px rgba(255, 216, 138, ${0.28 + glow * 0.22})`,
          transform: `scale(${windowPulse})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 202,
          bottom: 82,
          width: 6,
          height: 116,
          background: "rgba(72, 55, 91, 0.4)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 142,
          bottom: 136,
          width: 126,
          height: 6,
          background: "rgba(72, 55, 91, 0.4)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 178,
          bottom: 90,
          width: 58,
          height: 92,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 13,
            top: 0,
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "#5e4a78",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 4,
            top: 34,
            width: 52,
            height: 54,
            borderRadius: "28px 28px 14px 14px",
            background: "#5e4a78",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 22,
            top: 16,
            width: 14,
            height: smiling ? 8 : 2,
            borderBottom: smiling ? "3px solid #ffe7a8" : undefined,
            borderTop: smiling ? undefined : "3px solid #ffe7a8",
            borderRadius: smiling ? "0 0 14px 14px" : 0,
          }}
        />
      </div>
    </div>
  );
};
