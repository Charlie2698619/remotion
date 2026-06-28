#!/usr/bin/env node
import path from "node:path";
import { parseArgs } from "node:util";

import { createEpisode } from "./episode-scaffold.mjs";

const cli = parseArgs({
  options: {
    series: { type: "string", default: "luma" },
    id: { type: "string" },
    title: { type: "string" },
    template: { type: "string" },
  },
});

if (!cli.values.id || !cli.values.title) {
  console.error(
    'Usage: node tools/new-episode.mjs --series luma --id episode-002-kindness-at-dawn --title "Kindness at Dawn"',
  );
  process.exit(1);
}

try {
  const repoRoot = process.cwd();
  const result = await createEpisode({
    repoRoot,
    series: cli.values.series,
    episodeId: cli.values.id,
    title: cli.values.title,
    templatePath: cli.values.template,
  });

  console.log(
    JSON.stringify(
      {
        status: "created",
        episodeId: result.episodeId,
        projectPath: path.relative(repoRoot, result.projectPath),
        audioDir: path.relative(repoRoot, result.audioDir),
        registryPath: path.relative(repoRoot, result.registryPath),
      },
      null,
      2,
    ),
  );
} catch (error) {
  console.error(`[new:episode] ${error.message}`);
  process.exit(1);
}
