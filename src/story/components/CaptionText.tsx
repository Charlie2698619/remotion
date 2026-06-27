import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../constants";

type CaptionTextProps = {
  children: ReactNode;
  variant?: "title" | "caption" | "ending";
  top?: number;
};

const baseTextShadow =
  "0 6px 18px rgba(21, 16, 54, 0.48), 0 2px 4px rgba(21, 16, 54, 0.32)";

export const CaptionText = ({ children, variant = "caption", top }: CaptionTextProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: {
      damping: 18,
      stiffness: 85,
      mass: 0.8,
    },
  });

  const opacity = interpolate(frame, [0, 0.65 * fps], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isTitle = variant === "title";
  const isEnding = variant === "ending";

  const style: CSSProperties = {
    position: "absolute",
    left: isTitle ? 220 : 260,
    right: isTitle ? 220 : 260,
    top: top ?? (isTitle ? 126 : undefined),
    bottom: top === undefined && !isTitle ? 76 : undefined,
    color: COLORS.caption,
    fontFamily: '"Trebuchet MS", "Avenir Next", "Segoe UI", Arial, sans-serif',
    fontSize: isTitle ? 84 : isEnding ? 56 : 50,
    fontWeight: 800,
    lineHeight: 1.14,
    letterSpacing: 0,
    textAlign: "center",
    textShadow: baseTextShadow,
    opacity,
    transform: `translateY(${interpolate(entrance, [0, 1], [18, 0])}px)`,
    padding: isTitle ? 0 : "26px 42px 30px",
    borderRadius: isTitle ? 0 : 28,
    background: isTitle
      ? "transparent"
      : "linear-gradient(180deg, rgba(45, 37, 96, 0.18), rgba(30, 26, 71, 0.34))",
    boxShadow: isTitle ? "none" : "0 16px 46px rgba(21, 18, 55, 0.18)",
    backdropFilter: isTitle ? undefined : "blur(4px)",
  };

  return <div style={style}>{children}</div>;
};
