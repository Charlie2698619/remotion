import {
  mkdir,
  readFile,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

import {
  loadEpisodeRegistry,
  resolveEpisodeRegistryPath,
} from "./episode-package.mjs";

const episodeIdPattern = /^episode-\d{3}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const seriesPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const readJson = async (filePath) =>
  JSON.parse(await readFile(filePath, "utf8"));

const pathExists = async (filePath) => {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
};

const writeJson = async (filePath, payload) => {
  await writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`);
};

const assertCreateInput = ({ series, episodeId, title }) => {
  if (!seriesPattern.test(series)) {
    throw new Error("series must be a lowercase slug");
  }
  if (!episodeIdPattern.test(episodeId)) {
    throw new Error(
      "episode id must match episode-001-lowercase-title format",
    );
  }
  if (!title.trim()) {
    throw new Error("title is required");
  }
};

const resetScenes = (scenes) =>
  scenes.map((scene, index) => ({
    ...scene,
    id: `scene-${String(index + 1).padStart(2, "0")}`,
    title: `Draft scene ${index + 1}`,
    caption: `Draft caption ${index + 1}`,
    narration: `Draft narration ${index + 1}`,
  }));

const resolveTemplatePath = ({ repoRoot, series, registry, templatePath }) => {
  if (templatePath) {
    return path.resolve(repoRoot, templatePath);
  }
  const templateEntry =
    registry.episodes.find((episode) => episode.status !== "draft") ??
    registry.episodes[0];
  if (!templateEntry) {
    throw new Error(`No template episode exists for ${series}`);
  }
  return path.resolve(repoRoot, templateEntry.projectPath);
};

const makeRegistryEntry = ({ series, episodeId, title }) => ({
  episodeId,
  title,
  status: "draft",
  projectPath: `projects/${series}/${episodeId}/project.json`,
  audioPath: `public/projects/${series}/${episodeId}/audio/narration.wav`,
  renderPath: `projects/${series}/${episodeId}/renders/${episodeId}.mp4`,
});

export const createEpisode = async ({
  repoRoot,
  series,
  episodeId,
  title,
  templatePath,
}) => {
  assertCreateInput({ series, episodeId, title });

  const { registry } = await loadEpisodeRegistry({ repoRoot, series });
  if (registry.episodes.some((episode) => episode.episodeId === episodeId)) {
    throw new Error(`${episodeId} already exists`);
  }

  const episodeDir = path.join(repoRoot, "projects", series, episodeId);
  const projectPath = path.join(episodeDir, "project.json");
  const audioDir = path.join(
    repoRoot,
    "public",
    "projects",
    series,
    episodeId,
    "audio",
  );
  if (await pathExists(projectPath)) {
    throw new Error(`${projectPath} already exists`);
  }

  const sourceProject = await readJson(
    resolveTemplatePath({ repoRoot, series, registry, templatePath }),
  );
  const project = {
    ...sourceProject,
    episodeId,
    title,
    audio: {
      ...sourceProject.audio,
      narration: `projects/${series}/${episodeId}/audio/narration.wav`,
    },
    scenes: resetScenes(sourceProject.scenes),
  };
  const nextRegistry = {
    ...registry,
    episodes: [
      ...registry.episodes,
      makeRegistryEntry({ series, episodeId, title }),
    ],
  };

  await mkdir(episodeDir, { recursive: true });
  await mkdir(audioDir, { recursive: true });
  await writeJson(projectPath, project);
  await writeFile(
    path.join(episodeDir, "studio-notes.md"),
    `# ${title}\n\nStatus: draft\n\nNext steps:\n\n1. Edit project.json scenes.\n2. Add narration audio at public/projects/${series}/${episodeId}/audio/narration.wav.\n3. Validate and render the episode.\n`,
  );
  await writeJson(resolveEpisodeRegistryPath({ repoRoot, series }), nextRegistry);

  return {
    episodeId,
    projectPath,
    audioDir,
    registryPath: resolveEpisodeRegistryPath({ repoRoot, series }),
  };
};
