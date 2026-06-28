import { execFile } from "node:child_process";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import { z } from "zod";

const execFileAsync = promisify(execFile);

const platformPresets = {
  vertical_social_1080x1920_30fps: {
    width: 1080,
    height: 1920,
    fps: 30,
  },
};

const sceneSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  caption: z.string().min(1),
  narration: z.string().min(1),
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

export const episodePackageSchema = z.object({
  episodeId: z.string().min(1),
  seriesId: z.string().min(1),
  title: z.string().min(1),
  platformPreset: z.enum(["vertical_social_1080x1920_30fps"]),
  characterStyleId: z.string().min(1),
  visualStyleId: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().int().positive(),
  durationFrames: z.number().int().positive(),
  showSafeZone: z.boolean(),
  style: z.object({
    skyTop: z.string().min(1),
    skyMid: z.string().min(1),
    skyLow: z.string().min(1),
    caption: z.string().min(1),
    captionShadow: z.string().min(1),
    accent: z.string().min(1),
  }),
  audio: z.object({
    narration: z.string().min(1),
    volume: z.number().min(0).max(1),
  }),
  scenes: z.array(sceneSchema).min(1),
});

export const episodeRegistrySchema = z.object({
  seriesSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  seriesId: z.string().min(1),
  episodes: z.array(
    z.object({
      episodeId: z.string().min(1),
      title: z.string().min(1),
      status: z.enum(["draft", "ready", "rendered"]),
      projectPath: z.string().min(1),
      audioPath: z.string().min(1).optional(),
      renderPath: z.string().min(1).optional(),
    }),
  ),
});

const rel = (repoRoot, targetPath) =>
  path.relative(repoRoot, targetPath).split(path.sep).join("/");

const ensureInside = ({ parentPath, childPath, label }) => {
  const relative = path.relative(parentPath, childPath);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`${label} must resolve inside ${parentPath}`);
  }
};

const ensureRelativePublicPath = (assetPath) => {
  if (path.isAbsolute(assetPath) || /^[a-z]+:\/\//i.test(assetPath)) {
    throw new Error("audio.narration must be a relative public asset path");
  }
};

const readJson = async (filePath) => {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    throw new Error(`Could not read episode package at ${filePath}: ${error.message}`);
  }
};

const requireFile = async ({ filePath, label }) => {
  try {
    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      throw new Error("not a file");
    }
  } catch {
    throw new Error(`${label}: ${filePath}`);
  }
};

export const resolveEpisodeRegistryPath = ({ repoRoot, series }) =>
  path.join(repoRoot, "projects", series, "episodes.json");

export const loadEpisodeRegistry = async ({ repoRoot, series }) => {
  const registryPath = resolveEpisodeRegistryPath({ repoRoot, series });
  const payload = await readJson(registryPath);
  const result = episodeRegistrySchema.safeParse(payload);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid episode registry ${registryPath}: ${details}`);
  }
  if (result.data.seriesSlug !== series) {
    throw new Error(`Episode registry seriesSlug must be ${series}`);
  }

  return {
    registry: result.data,
    registryPath,
  };
};

export const resolveDefaultRenderPaths = ({
  projectPath,
  repoRoot,
  episode,
  outputPath,
}) => {
  ensureRelativePublicPath(episode.audio.narration);

  const publicRoot = path.resolve(repoRoot, "public");
  const audioPath = path.resolve(publicRoot, episode.audio.narration);
  ensureInside({
    parentPath: publicRoot,
    childPath: audioPath,
    label: "audio.narration",
  });

  const renderDir = path.join(path.dirname(projectPath), "renders");
  const resolvedOutputPath = outputPath
    ? path.resolve(repoRoot, outputPath)
    : path.join(renderDir, `${episode.episodeId}.mp4`);

  return {
    audioPath,
    outputPath: resolvedOutputPath,
    renderDir: path.dirname(resolvedOutputPath),
    validationPath: path.join(path.dirname(resolvedOutputPath), "validation.json"),
  };
};

export const validateEpisodePackage = async ({
  projectPath,
  repoRoot,
  enforceProjectStructure = true,
  enforceRegistry = enforceProjectStructure,
}) => {
  const resolvedProjectPath = path.resolve(repoRoot, projectPath);
  const payload = await readJson(resolvedProjectPath);
  const result = episodePackageSchema.safeParse(payload);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid episode package ${resolvedProjectPath}: ${details}`);
  }

  const episode = result.data;
  assertPresetMatches(episode);
  assertSceneTimingMatches(episode);

  const projectContext = enforceProjectStructure
    ? assertProjectStructure({
        projectPath: resolvedProjectPath,
        repoRoot,
        episode,
      })
    : null;

  const paths = resolveDefaultRenderPaths({
    projectPath: resolvedProjectPath,
    repoRoot,
    episode,
  });
  if (projectContext) {
    assertNarrationPath({ episode, projectContext });
  }

  const registryEntry =
    enforceRegistry && projectContext
      ? await assertRegisteredEpisode({
          repoRoot,
          projectContext,
          episode,
        })
      : null;

  await requireFile({
    filePath: paths.audioPath,
    label: "Missing narration audio asset",
  });

  return {
    episode,
    projectPath: resolvedProjectPath,
    audioPath: paths.audioPath,
    expectedDurationSeconds: episode.durationFrames / episode.fps,
    registryEntry,
    series: projectContext?.series,
  };
};

export const inspectRenderedVideo = async ({ outputPath, episode, repoRoot }) => {
  const remotionBin = path.join(
    repoRoot,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "remotion.cmd" : "remotion",
  );
  const { stdout } = await execFileAsync(remotionBin, [
    "ffprobe",
    "-v",
    "error",
    "-show_entries",
    "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration,size",
    "-of",
    "json",
    outputPath,
  ]);
  const probe = JSON.parse(stdout);
  return buildValidationReport({ probe, outputPath, episode, repoRoot });
};

export const writeValidationReport = async ({ validationPath, report }) => {
  await mkdir(path.dirname(validationPath), { recursive: true });
  await writeFile(validationPath, `${JSON.stringify(report, null, 2)}\n`);
};

const assertPresetMatches = (episode) => {
  const preset = platformPresets[episode.platformPreset];
  if (
    episode.width !== preset.width ||
    episode.height !== preset.height ||
    episode.fps !== preset.fps
  ) {
    throw new Error(
      `${episode.platformPreset} requires ${preset.width}x${preset.height} at ${preset.fps}fps`,
    );
  }
};

const assertSceneTimingMatches = (episode) => {
  const sceneFrames = episode.scenes.reduce(
    (total, scene) => total + scene.durationFrames,
    0,
  );
  if (sceneFrames !== episode.durationFrames) {
    throw new Error(
      `durationFrames must equal the sum of scene durationFrames (${sceneFrames})`,
    );
  }
};

const assertProjectStructure = ({ projectPath, repoRoot, episode }) => {
  const relativeProjectPath = rel(repoRoot, projectPath);
  const segments = relativeProjectPath.split("/");
  const isCanonical =
    segments.length === 4 &&
    segments[0] === "projects" &&
    segments[2] === episode.episodeId &&
    segments[3] === "project.json";

  if (!isCanonical) {
    throw new Error(
      "Episode package must live at projects/<series>/<episodeId>/project.json",
    );
  }

  return {
    series: segments[1],
    relativeProjectPath,
  };
};

const assertNarrationPath = ({ episode, projectContext }) => {
  const expectedNarration = `projects/${projectContext.series}/${episode.episodeId}/audio/narration.wav`;
  if (episode.audio.narration !== expectedNarration) {
    throw new Error(`audio.narration must be ${expectedNarration}`);
  }
};

const assertRegisteredEpisode = async ({ repoRoot, projectContext, episode }) => {
  const { registry } = await loadEpisodeRegistry({
    repoRoot,
    series: projectContext.series,
  });
  const entry = registry.episodes.find(
    (candidate) => candidate.episodeId === episode.episodeId,
  );
  if (!entry) {
    throw new Error(`${episode.episodeId} must be registered in episodes.json`);
  }
  if (entry.projectPath !== projectContext.relativeProjectPath) {
    throw new Error(
      `${episode.episodeId} registry projectPath must be ${projectContext.relativeProjectPath}`,
    );
  }
  return entry;
};

const buildValidationReport = ({ probe, outputPath, episode, repoRoot }) => {
  const video = probe.streams?.find((stream) => stream.codec_type === "video");
  const audio = probe.streams?.find((stream) => stream.codec_type === "audio");
  assertRenderedStreams({ video, audio, episode, probe });

  return {
    status: "ready",
    episodeId: episode.episodeId,
    outputPath: rel(repoRoot, outputPath),
    expected: {
      width: episode.width,
      height: episode.height,
      fps: episode.fps,
      durationSeconds: episode.durationFrames / episode.fps,
    },
    video: {
      codec: video.codec_name,
      width: video.width,
      height: video.height,
      fps: parseRate(video.r_frame_rate),
      durationSeconds: Number(probe.format.duration),
    },
    audio: {
      codec: audio.codec_name,
      sampleRate: Number(audio.sample_rate),
      channels: audio.channels,
    },
    fileSizeBytes: Number(probe.format.size),
    validatedAt: new Date().toISOString(),
  };
};

const assertRenderedStreams = ({ video, audio, episode, probe }) => {
  if (!video) {
    throw new Error("Rendered file is missing a video stream");
  }
  if (!audio) {
    throw new Error("Rendered file is missing an audio stream");
  }
  if (video.width !== episode.width || video.height !== episode.height) {
    throw new Error(`Rendered video must be ${episode.width}x${episode.height}`);
  }
  if (Math.abs(parseRate(video.r_frame_rate) - episode.fps) > 0.01) {
    throw new Error(`Rendered video must be ${episode.fps}fps`);
  }
  if (
    Math.abs(Number(probe.format.duration) - episode.durationFrames / episode.fps) >
    0.5
  ) {
    throw new Error("Rendered duration differs from the episode package");
  }
};

const parseRate = (rate) => {
  const [numerator, denominator] = rate.split("/").map(Number);
  return denominator ? numerator / denominator : numerator;
};
