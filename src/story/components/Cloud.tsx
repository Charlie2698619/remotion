import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../constants";

type CloudProps = {
  left: number;
  top: number;
  scale?: number;
  speed?: number;
  opacity?: number;
  layer?: "front" | "back";
};

export const Cloud = ({
  left,
  top,
  scale = 1,
  speed = 1,
  opacity = 0.9,
  layer = "front",
}: CloudProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drift = interpolate(frame, [0, 30 * fps], [0, 44 * speed], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bob = Math.sin(frame / (38 + speed * 6)) * 6;

  const wrapper: CSSProperties = {
    position: "absolute",
    left,
    top,
    width: 340,
    height: 128,
    opacity,
    transform: `translate(${drift}px, ${bob}px) scale(${scale})`,
    filter: layer === "back" ? "blur(1.2px)" : "drop-shadow(0 14px 24px rgba(49, 42, 92, 0.14))",
  };

  const blob = (
    width: number,
    height: number,
    x: number,
    y: number,
    color: string = COLORS.cloud,
  ): CSSProperties => ({
    position: "absolute",
    width,
    height,
    left: x,
    top: y,
    borderRadius: "999px",
    background: color,
  });

  return (
    <div style={wrapper}>
      <div style={blob(230, 76, 44, 48, COLORS.cloudShadow)} />
      <div style={blob(124, 94, 18, 28)} />
      <div style={blob(154, 126, 94, 0)} />
      <div style={blob(126, 92, 208, 32)} />
      <div style={blob(292, 82, 18, 58)} />
    </div>
  );
};
