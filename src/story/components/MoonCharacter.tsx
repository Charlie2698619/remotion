import type { CSSProperties } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../constants";

type MoonCharacterProps = {
  left: number;
  top: number;
  size?: number;
};

export const MoonCharacter = ({ left, top, size = 260 }: MoonCharacterProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = interpolate(frame, [0, 1.1 * fps], [40, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 0.8 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const breathe = 1 + Math.sin(frame / 42) * 0.018;

  const container: CSSProperties = {
    position: "absolute",
    left,
    top,
    width: size,
    height: size,
    opacity,
    transform: `translateY(${enter}px) scale(${breathe})`,
    filter: "drop-shadow(0 0 54px rgba(255, 233, 171, 0.42))",
  };

  return (
    <div style={container}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `radial-gradient(circle at 38% 32%, #fff9d8, ${COLORS.moon})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: size * 0.31,
          top: -size * 0.03,
          width: size,
          height: size,
          borderRadius: "50%",
          background: COLORS.skyTop,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: size * 0.27,
          top: size * 0.37,
          width: size * 0.11,
          height: size * 0.05,
          borderBottom: "5px solid #8d7ea8",
          borderRadius: "0 0 999px 999px",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: size * 0.19,
          top: size * 0.32,
          width: size * 0.035,
          height: size * 0.035,
          borderRadius: "50%",
          background: "#8d7ea8",
          boxShadow: `${size * 0.17}px 0 0 #8d7ea8`,
        }}
      />
    </div>
  );
};
