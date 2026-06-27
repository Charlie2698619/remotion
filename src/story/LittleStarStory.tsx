import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CaptionText } from "./components/CaptionText";
import { Cloud } from "./components/Cloud";
import { HouseWindow } from "./components/HouseWindow";
import { MoonCharacter } from "./components/MoonCharacter";
import { SceneWrapper } from "./components/SceneWrapper";
import { StarCharacter } from "./components/StarCharacter";
import { COLORS, COMPOSITION, SCENES } from "./constants";

const distantStars = [
  { left: 172, top: 120, size: 8, delay: 0 },
  { left: 392, top: 248, size: 6, delay: 14 },
  { left: 612, top: 136, size: 9, delay: 28 },
  { left: 812, top: 236, size: 5, delay: 7 },
  { left: 1118, top: 126, size: 7, delay: 21 },
  { left: 1344, top: 246, size: 9, delay: 35 },
  { left: 1578, top: 156, size: 6, delay: 12 },
  { left: 1744, top: 318, size: 8, delay: 42 },
  { left: 226, top: 420, size: 5, delay: 19 },
  { left: 1262, top: 394, size: 5, delay: 27 },
  { left: 1488, top: 472, size: 6, delay: 8 },
  { left: 932, top: 88, size: 4, delay: 33 },
] as const;

const SceneClouds = () => (
  <>
    <Cloud left={-88} top={708} scale={1.26} speed={0.34} opacity={0.88} />
    <Cloud left={368} top={782} scale={1.05} speed={0.2} opacity={0.82} />
    <Cloud left={1238} top={724} scale={1.18} speed={0.28} opacity={0.86} />
    <Cloud
      left={1458}
      top={840}
      scale={0.86}
      speed={0.18}
      opacity={0.72}
      layer="back"
    />
  </>
);

const NightBackdrop = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const skyDrift = interpolate(
    frame,
    [0, COMPOSITION.durationInFrames],
    [0, 46],
    {
      easing: Easing.bezier(0.45, 0, 0.55, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${COLORS.skyTop} 0%, ${COLORS.skyMid} 52%, ${COLORS.skyLow} 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${skyDrift}px)`,
          opacity: 0.88,
        }}
      >
        {distantStars.map((star) => {
          const opacity =
            0.36 + Math.sin((frame + star.delay) / (0.72 * fps)) * 0.22;
          return (
            <div
              key={`${star.left}-${star.top}`}
              style={{
                position: "absolute",
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                borderRadius: "50%",
                background: "#fff7c7",
                opacity,
                boxShadow: "0 0 16px rgba(255, 247, 199, 0.72)",
              }}
            />
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 18% 20%, rgba(221, 210, 255, 0.13), transparent 32%), radial-gradient(circle at 82% 14%, rgba(255, 226, 160, 0.12), transparent 28%)",
        }}
      />
    </AbsoluteFill>
  );
};

const OpeningScene = () => (
  <SceneWrapper
    caption="The Little Star Who Lost Her Shine"
    captionVariant="title"
    durationInFrames={SCENES.opening.duration}
    tone="cool"
  >
    <SceneClouds />
    <StarCharacter
      left={896}
      top={288}
      size={132}
      brightness={1.12}
      mood="happy"
      rayStrength={0.62}
    />
    <CaptionText top={722}>
      Meet Luma, a tiny star with a gentle golden glow.
    </CaptionText>
  </SceneWrapper>
);

const ChildAfraidScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cameraDrop = interpolate(frame, [0, 1.2 * fps], [-36, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneWrapper
      caption="One night, Luma saw a child afraid of the dark."
      durationInFrames={SCENES.childAfraid.duration}
      tone="cool"
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${cameraDrop}px)`,
        }}
      >
        <SceneClouds />
        <StarCharacter
          left={1110}
          top={206}
          size={112}
          brightness={0.95}
          mood="worried"
          rayStrength={0.36}
        />
        <HouseWindow childMood="afraid" glow={0.65} />
      </div>
    </SceneWrapper>
  );
};

const FadingGlowScene = () => {
  const frame = useCurrentFrame();
  const brightness = interpolate(
    frame,
    [0, 48, 108, 148],
    [1.22, 1.42, 0.52, 0.44],
    {
      easing: Easing.bezier(0.45, 0, 0.55, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const size = interpolate(frame, [0, 60, 125], [130, 146, 96], {
    easing: Easing.bezier(0.45, 0, 0.55, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneWrapper
      caption="Luma tried to shine brighter... but her glow faded."
      durationInFrames={SCENES.fadingGlow.duration}
      tone="dim"
    >
      <SceneClouds />
      <StarCharacter
        left={910}
        top={292}
        size={size}
        brightness={brightness}
        mood="dim"
        rayStrength={0.42}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 420,
          background:
            "linear-gradient(180deg, transparent, rgba(18, 19, 49, 0.46))",
        }}
      />
    </SceneWrapper>
  );
};

const MoonAdviceScene = () => (
  <SceneWrapper
    caption="The Moon smiled and said, 'Your light comes from kindness.'"
    durationInFrames={SCENES.moonAdvice.duration}
    tone="warm"
  >
    <SceneClouds />
    <MoonCharacter left={1180} top={132} size={286} />
    <StarCharacter
      left={666}
      top={330}
      size={108}
      brightness={0.66}
      mood="worried"
      rayStrength={0.22}
    />
  </SceneWrapper>
);

const KindnessGlowScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const brightness = interpolate(
    frame,
    [0, 2 * fps, 4.8 * fps, 5.9 * fps],
    [0.62, 0.92, 1.62, 1.78],
    {
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const warmWash = interpolate(
    frame,
    [0, 3.6 * fps, 5.4 * fps],
    [0, 0.18, 0.32],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <SceneWrapper
      caption="Luma thought of the child and began to shine."
      durationInFrames={SCENES.kindnessGlow.duration}
      tone="warm"
    >
      <SceneClouds />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% 36%, rgba(255, 214, 107, ${warmWash}), transparent 55%)`,
        }}
      />
      <StarCharacter
        left={872}
        top={284}
        size={154}
        brightness={brightness}
        mood="bright"
        rayStrength={0.84}
      />
    </SceneWrapper>
  );
};

const BraveEndingScene = () => {
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [0, 60, 110], [0.88, 1.22, 1.38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneWrapper
      caption="Even the smallest light can help someone feel brave."
      captionVariant="ending"
      durationInFrames={SCENES.braveEnding.duration}
      tone="warm"
      fadeOut={false}
    >
      <SceneClouds />
      <HouseWindow
        left={242}
        bottom={92}
        scale={1.05}
        childMood="smiling"
        glow={glow}
      />
      <StarCharacter
        left={1206}
        top={212}
        size={168}
        brightness={1.86}
        mood="bright"
        rayStrength={1}
      />
      <MoonCharacter left={1438} top={86} size={186} />
    </SceneWrapper>
  );
};

export const LittleStarStory = () => {
  return (
    <AbsoluteFill>
      <Audio
        src={staticFile("audio/little-star-prototype.wav")}
        durationInFrames={COMPOSITION.durationInFrames}
        volume={0.9}
      />
      <NightBackdrop />
      <Sequence
        from={SCENES.opening.from}
        durationInFrames={SCENES.opening.duration}
      >
        <OpeningScene />
      </Sequence>
      <Sequence
        from={SCENES.childAfraid.from}
        durationInFrames={SCENES.childAfraid.duration}
      >
        <ChildAfraidScene />
      </Sequence>
      <Sequence
        from={SCENES.fadingGlow.from}
        durationInFrames={SCENES.fadingGlow.duration}
      >
        <FadingGlowScene />
      </Sequence>
      <Sequence
        from={SCENES.moonAdvice.from}
        durationInFrames={SCENES.moonAdvice.duration}
      >
        <MoonAdviceScene />
      </Sequence>
      <Sequence
        from={SCENES.kindnessGlow.from}
        durationInFrames={SCENES.kindnessGlow.duration}
      >
        <KindnessGlowScene />
      </Sequence>
      <Sequence
        from={SCENES.braveEnding.from}
        durationInFrames={SCENES.braveEnding.duration}
      >
        <BraveEndingScene />
      </Sequence>
    </AbsoluteFill>
  );
};
