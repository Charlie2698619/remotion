export const COMPOSITION = {
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 900,
} as const;

export const SCENE_DURATION = 150;
export const FINAL_SCENE_DURATION = 120;
export const SCENE_FADE_FRAMES = 16;

export const SCENES = {
  opening: { from: 0, duration: SCENE_DURATION },
  childAfraid: { from: 150, duration: SCENE_DURATION },
  fadingGlow: { from: 300, duration: SCENE_DURATION },
  moonAdvice: { from: 450, duration: SCENE_DURATION },
  kindnessGlow: { from: 600, duration: 180 },
  braveEnding: { from: 780, duration: FINAL_SCENE_DURATION },
} as const;

export const COLORS = {
  skyTop: "#151a3f",
  skyMid: "#28346d",
  skyLow: "#6576ad",
  lavender: "#d7cdfb",
  cloud: "#f3eafb",
  cloudShadow: "#cabfe8",
  starGold: "#ffe78f",
  starCore: "#fff5be",
  warmGlow: "#ffd66e",
  moon: "#fff0b8",
  moonShadow: "#d9cff1",
  caption: "#fff7dc",
  captionShadow: "rgba(41, 32, 87, 0.62)",
  house: "#56436f",
  roof: "#3c2f59",
  window: "#ffd98a",
  windowDim: "#9f8fc1",
} as const;
