import type { CSSProperties } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../constants";

type StarCharacterProps = {
  left: number;
  top: number;
  size?: number;
  brightness?: number;
  mood?: "happy" | "worried" | "dim" | "bright";
  rayStrength?: number;
};

export const StarCharacter = ({
  left,
  top,
  size = 126,
  brightness = 1,
  mood = "happy",
  rayStrength = 0.7,
}: StarCharacterProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const twinkle = 1 + Math.sin(frame / 9) * 0.04 * brightness;
  const float = Math.sin(frame / 32) * 10;
  const pop = spring({
    frame,
    fps,
    config: {
      damping: mood === "bright" ? 12 : 18,
      stiffness: mood === "bright" ? 95 : 70,
      mass: 0.7,
    },
  });
  const entranceScale = interpolate(pop, [0, 1], [0.72, 1]);
  const worriedTilt = mood === "worried" ? Math.sin(frame / 18) * 2.5 : 0;
  const glowOpacity = Math.min(0.72, 0.18 + brightness * 0.34);
  const rayOpacity = Math.max(0, Math.min(0.7, rayStrength * brightness));

  const wrapper: CSSProperties = {
    position: "absolute",
    left,
    top,
    width: size,
    height: size,
    transform: `translateY(${float}px) rotate(${worriedTilt}deg) scale(${entranceScale * twinkle})`,
    transformOrigin: "center",
  };

  const ray = (angle: number, length: number): CSSProperties => ({
    position: "absolute",
    left: size / 2 - 8,
    top: size / 2 - length / 2,
    width: 16,
    height: length,
    borderRadius: 999,
    background: `linear-gradient(180deg, transparent, rgba(255, 229, 138, ${rayOpacity}), transparent)`,
    transform: `rotate(${angle}deg)`,
    transformOrigin: "center",
    filter: "blur(1px)",
  });

  const mouthStyle: CSSProperties =
    mood === "worried" || mood === "dim"
      ? {
          position: "absolute",
          left: size * 0.42,
          top: size * 0.57,
          width: size * 0.16,
          height: size * 0.05,
          borderTop: `${Math.max(3, size * 0.035)}px solid #8f7449`,
          borderRadius: "999px 999px 0 0",
        }
      : {
          position: "absolute",
          left: size * 0.39,
          top: size * 0.52,
          width: size * 0.22,
          height: size * 0.12,
          borderBottom: `${Math.max(3, size * 0.035)}px solid #8f7449`,
          borderRadius: "0 0 999px 999px",
        };

  return (
    <div style={wrapper}>
      <div style={ray(0, size * 2.35)} />
      <div style={ray(45, size * 2.12)} />
      <div style={ray(90, size * 2.35)} />
      <div style={ray(135, size * 2.12)} />
      <div
        style={{
          position: "absolute",
          inset: -size * 0.55,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255, 225, 116, ${glowOpacity}), transparent 66%)`,
          filter: `blur(${18 + brightness * 16}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath:
            "polygon(50% 0%, 62% 35%, 99% 35%, 69% 57%, 80% 92%, 50% 71%, 20% 92%, 31% 57%, 1% 35%, 38% 35%)",
          background: `radial-gradient(circle at 42% 36%, ${COLORS.starCore}, ${COLORS.starGold} 58%, #f2b951)`,
          opacity: interpolate(brightness, [0, 1.4], [0.52, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          filter: `drop-shadow(0 0 ${18 + brightness * 28}px rgba(255, 215, 104, ${0.28 + brightness * 0.28}))`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: size * 0.34,
          top: size * 0.38,
          width: size * 0.075,
          height: size * 0.075,
          borderRadius: "50%",
          background: "#765d3a",
          boxShadow: `${size * 0.24}px 0 0 #765d3a`,
        }}
      />
      <div style={mouthStyle} />
    </div>
  );
};
