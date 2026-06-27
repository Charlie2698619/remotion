import { Audio } from "@remotion/media";
import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Cloud } from "../story/components/Cloud";
import { HouseWindow } from "../story/components/HouseWindow";
import { MoonCharacter } from "../story/components/MoonCharacter";
import { StarCharacter } from "../story/components/StarCharacter";
import { defaultHybridEpisodeProps, type HybridEpisodeProps } from "./schema";

type Scene = HybridEpisodeProps["scenes"][number];

const mergeEpisodeProps = (
  props: Partial<HybridEpisodeProps>,
): HybridEpisodeProps => ({
  ...defaultHybridEpisodeProps,
  ...props,
  style: {
    ...defaultHybridEpisodeProps.style,
    ...props.style,
  },
  audio: {
    ...defaultHybridEpisodeProps.audio,
    ...props.audio,
  },
  scenes: props.scenes ?? defaultHybridEpisodeProps.scenes,
});

const sceneStarts = (scenes: Scene[]) => {
  let cursor = 0;
  return scenes.map((scene) => {
    const from = cursor;
    cursor += scene.durationFrames;
    return { scene, from };
  });
};

const VerticalBackdrop = ({ episode }: { episode: HybridEpisodeProps }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const skyDrift = interpolate(frame, [0, episode.durationFrames], [0, 74], {
    easing: Easing.bezier(0.45, 0, 0.55, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${episode.style.skyTop} 0%, ${episode.style.skyMid} 48%, ${episode.style.skyLow} 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${skyDrift}px)`,
        }}
      >
        {Array.from({ length: 26 }).map((_, index) => {
          const left = 70 + ((index * 163) % 940);
          const top = 90 + ((index * 241) % 960);
          const size = 4 + (index % 4) * 2;
          const opacity = 0.28 + Math.sin((frame + index * 9) / fps) * 0.16;
          return (
            <div
              key={index}
              style={{
                position: "absolute",
                left,
                top,
                width: size,
                height: size,
                borderRadius: "50%",
                background: "#fff7c7",
                opacity,
                boxShadow: "0 0 18px rgba(255, 247, 199, 0.72)",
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
            "radial-gradient(circle at 50% 22%, rgba(255, 214, 110, 0.12), transparent 36%), radial-gradient(circle at 20% 68%, rgba(221, 210, 255, 0.13), transparent 34%)",
        }}
      />
    </AbsoluteFill>
  );
};

const RainLayer = ({ active }: { active: boolean }) => {
  const frame = useCurrentFrame();
  if (!active) {
    return null;
  }

  return (
    <AbsoluteFill style={{ opacity: 0.46 }}>
      {Array.from({ length: 42 }).map((_, index) => {
        const x = (index * 83) % 1120;
        const y = ((index * 157 + frame * 18) % 2020) - 80;
        return (
          <div
            key={index}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 2,
              height: 58,
              borderRadius: 999,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0), rgba(220,231,255,0.68))",
              transform: "rotate(12deg)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const SocialCaption = ({
  scene,
  episode,
}: {
  scene: Scene;
  episode: HybridEpisodeProps;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, 0.55 * fps], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lift = interpolate(frame, [0, 0.8 * fps], [18, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 88,
        right: 88,
        bottom: 176,
        color: episode.style.caption,
        fontFamily:
          '"Trebuchet MS", "Avenir Next", "Segoe UI", Arial, sans-serif',
        fontSize: 54,
        fontWeight: 850,
        lineHeight: 1.12,
        letterSpacing: 0,
        textAlign: "center",
        textShadow: `0 8px 22px ${episode.style.captionShadow}, 0 2px 4px rgba(21, 16, 54, 0.34)`,
        opacity,
        transform: `translateY(${lift}px)`,
        padding: "32px 38px 36px",
        borderRadius: 28,
        background:
          "linear-gradient(180deg, rgba(45, 37, 96, 0.2), rgba(30, 26, 71, 0.4))",
        boxShadow: "0 18px 54px rgba(21, 18, 55, 0.24)",
        backdropFilter: "blur(4px)",
      }}
    >
      {scene.caption}
    </div>
  );
};

const SceneTitle = ({ scene }: { scene: Scene }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 24, 54], [0, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 84,
        right: 84,
        top: 116,
        opacity,
        color: "#fff7dc",
        fontFamily:
          '"Trebuchet MS", "Avenir Next", "Segoe UI", Arial, sans-serif',
        fontSize: 40,
        fontWeight: 800,
        lineHeight: 1.1,
        letterSpacing: 0,
        textAlign: "center",
        textShadow: "0 6px 18px rgba(21, 16, 54, 0.42)",
      }}
    >
      {scene.title}
    </div>
  );
};

const SafeZoneOverlay = ({ show }: { show: boolean }) => {
  if (!show) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 128,
        bottom: 180,
        border: "3px dashed rgba(255, 247, 220, 0.4)",
        borderRadius: 28,
        pointerEvents: "none",
      }}
    />
  );
};

const SceneVisual = ({
  scene,
  episode,
  index,
}: {
  scene: Scene;
  episode: HybridEpisodeProps;
  index: number;
}) => {
  const frame = useCurrentFrame();
  const warmGlow = interpolate(
    frame,
    [0, scene.durationFrames * 0.65],
    [0, 1],
    {
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const houseGlow =
    scene.tone === "dawn" || scene.tone === "warm" ? 1.32 : 0.72;
  const showMoon = index >= 3;

  const wash: CSSProperties = {
    position: "absolute",
    inset: 0,
    background:
      scene.tone === "dawn"
        ? `linear-gradient(180deg, rgba(255, 214, 110, ${0.12 + warmGlow * 0.1}), transparent 58%, rgba(255, 179, 110, 0.16))`
        : `radial-gradient(circle at 50% 35%, rgba(255, 214, 110, ${warmGlow * 0.18}), transparent 54%)`,
  };

  return (
    <AbsoluteFill>
      <div style={wash} />
      <RainLayer active={scene.tone === "storm"} />
      <Cloud left={-120} top={1180} scale={1.22} speed={0.32} opacity={0.84} />
      <Cloud left={520} top={1265} scale={0.9} speed={0.18} opacity={0.72} />
      <Cloud
        left={-80}
        top={540}
        scale={0.68}
        speed={0.16}
        opacity={0.32}
        layer="back"
      />
      {showMoon ? <MoonCharacter left={710} top={248} size={210} /> : null}
      <HouseWindow
        left={318}
        bottom={500}
        scale={1.08}
        childMood={index >= 4 ? "smiling" : "afraid"}
        glow={houseGlow}
      />
      <StarCharacter
        left={scene.star.left}
        top={scene.star.top}
        size={scene.star.size}
        brightness={scene.star.brightness}
        mood={scene.lumaMood}
        rayStrength={scene.star.rayStrength}
      />
      <SceneTitle scene={scene} />
      <SocialCaption scene={scene} episode={episode} />
      <SafeZoneOverlay show={episode.showSafeZone} />
    </AbsoluteFill>
  );
};

export const HybridEpisode = (props: Partial<HybridEpisodeProps>) => {
  const episode = mergeEpisodeProps(props);
  const scheduledScenes = sceneStarts(episode.scenes);

  return (
    <AbsoluteFill>
      <Audio
        src={staticFile(episode.audio.narration)}
        durationInFrames={episode.durationFrames}
        volume={() => episode.audio.volume}
      />
      <VerticalBackdrop episode={episode} />
      {scheduledScenes.map(({ scene, from }, index) => (
        <Sequence
          key={scene.id}
          from={from}
          durationInFrames={scene.durationFrames}
        >
          <SceneVisual scene={scene} episode={episode} index={index} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
