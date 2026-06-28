#!/usr/bin/env node
import path from "node:path";

import {
  resolveDefaultRenderPaths,
  validateEpisodePackage,
} from "./episode-package.mjs";

const defaultProjectPath =
  "projects/luma/episode-001-kindness-in-the-rain/project.json";
const projectPath = process.argv[2] ?? defaultProjectPath;

try {
  const repoRoot = process.cwd();
  const result = await validateEpisodePackage({ projectPath, repoRoot });
  const paths = resolveDefaultRenderPaths({
    projectPath: result.projectPath,
    repoRoot,
    episode: result.episode,
  });

  console.log(
    JSON.stringify(
      {
        status: "valid",
        episodeId: result.episode.episodeId,
        title: result.episode.title,
        series: result.series,
        registryStatus: result.registryEntry?.status,
        durationSeconds: result.expectedDurationSeconds,
        audioPath: path.relative(repoRoot, paths.audioPath),
        defaultOutputPath: path.relative(repoRoot, paths.outputPath),
      },
      null,
      2,
    ),
  );
} catch (error) {
  console.error(`[validate:episode] ${error.message}`);
  process.exit(1);
}
