import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SCENE_FADE_FRAMES } from "../constants";
import { CaptionText } from "./CaptionText";

type SceneWrapperProps = {
  children: ReactNode;
  caption: ReactNode;
  durationInFrames: number;
  tone?: "cool" | "warm" | "dim";
  captionVariant?: "caption" | "title" | "ending";
  fadeIn?: boolean;
  fadeOut?: boolean;
};

const toneGradient = {
  cool: "radial-gradient(circle at 50% 18%, rgba(186, 205, 255, 0.18), transparent 42%)",
  warm: "radial-gradient(circle at 58% 35%, rgba(255, 219, 120, 0.22), transparent 48%)",
  dim: "radial-gradient(circle at 50% 32%, rgba(42, 36, 88, 0.34), transparent 52%)",
} as const;

export const SceneWrapper = ({
  children,
  caption,
  durationInFrames,
  tone = "cool",
  captionVariant = "caption",
  fadeIn: shouldFadeIn = false,
  fadeOut: shouldFadeOut = true,
}: SceneWrapperProps) => {
  const frame = useCurrentFrame();

  // Scene ranges stay exact; only scene exits fade against the persistent sky layer.
  const enterOpacity = shouldFadeIn
    ? interpolate(frame, [0, SCENE_FADE_FRAMES], [0, 1], {
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const exitOpacity = shouldFadeOut
    ? interpolate(
        frame,
        [durationInFrames - SCENE_FADE_FRAMES, durationInFrames],
        [1, 0],
        {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )
    : 1;
  const opacity = Math.min(enterOpacity, exitOpacity);

  const style: CSSProperties = {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    opacity,
  };

  return (
    <div style={style}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: toneGradient[tone],
        }}
      />
      {children}
      <CaptionText variant={captionVariant}>{caption}</CaptionText>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 230,
          background: `linear-gradient(180deg, transparent, ${COLORS.skyTop})`,
          opacity: 0.16,
        }}
      />
    </div>
  );
};
