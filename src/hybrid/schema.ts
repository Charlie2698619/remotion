import { z } from "zod";

export const platformPresetSchema = z.enum(["vertical_social_1080x1920_30fps"]);

export const sceneSchema = z.object({
  id: z.string(),
  title: z.string(),
  caption: z.string(),
  narration: z.string(),
  durationFrames: z.number().int().positive(),
  tone: z.enum(["cool", "storm", "warm", "dawn"]),
  lumaMood: z.enum(["happy", "worried", "dim", "bright"]),
  star: z.object({
    left: z.number(),
    top: z.number(),
    size: z.number().positive(),
    brightness: z.number().positive(),
    rayStrength: z.number().min(0).max(1),
  }),
});

export const hybridEpisodeSchema = z.object({
  episodeId: z.string(),
  seriesId: z.string(),
  title: z.string(),
  platformPreset: platformPresetSchema,
  characterStyleId: z.string(),
  visualStyleId: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().int().positive(),
  durationFrames: z.number().int().positive(),
  showSafeZone: z.boolean(),
  style: z.object({
    skyTop: z.string(),
    skyMid: z.string(),
    skyLow: z.string(),
    caption: z.string(),
    captionShadow: z.string(),
    accent: z.string(),
  }),
  audio: z.object({
    narration: z.string(),
    volume: z.number().min(0).max(1),
  }),
  scenes: z.array(sceneSchema).min(1),
});

export type HybridEpisodeProps = z.infer<typeof hybridEpisodeSchema>;

export const defaultHybridEpisodeProps: HybridEpisodeProps = {
  episodeId: "episode-001-kindness-in-the-rain",
  seriesId: "luma-little-star",
  title: "Luma and the Rainy Night",
  platformPreset: "vertical_social_1080x1920_30fps",
  characterStyleId: "luma-v1",
  visualStyleId: "soft-night-storybook-v1",
  width: 1080,
  height: 1920,
  fps: 30,
  durationFrames: 900,
  showSafeZone: false,
  style: {
    skyTop: "#151a3f",
    skyMid: "#28346d",
    skyLow: "#6576ad",
    caption: "#fff7dc",
    captionShadow: "rgba(41, 32, 87, 0.62)",
    accent: "#ffd66e",
  },
  audio: {
    narration:
      "projects/luma/episode-001-kindness-in-the-rain/audio/narration.wav",
    volume: 0.92,
  },
  scenes: [
    {
      id: "opening",
      title: "Rain over the sleepy town",
      caption: "Rain tapped softly on the window.",
      narration:
        "Rain tapped softly on the window while the sleepy town tucked itself in.",
      durationFrames: 150,
      tone: "storm",
      lumaMood: "happy",
      star: {
        left: 440,
        top: 300,
        size: 150,
        brightness: 1.15,
        rayStrength: 0.62,
      },
    },
    {
      id: "child-afraid",
      title: "A small worry in the dark",
      caption: "A child felt small when thunder rolled.",
      narration:
        "But one child felt very small when thunder rolled across the sky.",
      durationFrames: 150,
      tone: "storm",
      lumaMood: "worried",
      star: {
        left: 620,
        top: 250,
        size: 132,
        brightness: 0.95,
        rayStrength: 0.42,
      },
    },
    {
      id: "luma-listens",
      title: "Luma listens closely",
      caption: "Luma listened instead of shining louder.",
      narration:
        "Luma wanted to help, so she listened before trying to shine brighter.",
      durationFrames: 150,
      tone: "cool",
      lumaMood: "worried",
      star: {
        left: 392,
        top: 330,
        size: 138,
        brightness: 0.86,
        rayStrength: 0.34,
      },
    },
    {
      id: "moon-advice",
      title: "The Moon gives advice",
      caption: "The Moon whispered, kindness is a quiet light.",
      narration:
        "The Moon whispered, kindness is a quiet light. Let it glow gently.",
      durationFrames: 150,
      tone: "warm",
      lumaMood: "happy",
      star: {
        left: 350,
        top: 470,
        size: 126,
        brightness: 0.95,
        rayStrength: 0.36,
      },
    },
    {
      id: "kindness-glow",
      title: "A gentle glow returns",
      caption: "Luma glowed warmly for the child.",
      narration:
        "Luma thought of the child and glowed warmly, without forcing her light.",
      durationFrames: 150,
      tone: "warm",
      lumaMood: "bright",
      star: {
        left: 415,
        top: 360,
        size: 176,
        brightness: 1.7,
        rayStrength: 0.88,
      },
    },
    {
      id: "ending",
      title: "Brave enough for morning",
      caption: "Even a tiny light can help someone feel brave.",
      narration:
        "And even a tiny light helped someone feel brave enough for morning.",
      durationFrames: 150,
      tone: "dawn",
      lumaMood: "bright",
      star: {
        left: 585,
        top: 310,
        size: 184,
        brightness: 1.85,
        rayStrength: 1,
      },
    },
  ],
};
