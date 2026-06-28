import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  resolveDefaultRenderPaths,
  validateEpisodePackage,
} from "../tools/episode-package.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, "..");
const fixtureProjectPath = path.join(
  repoRoot,
  "projects/luma/episode-001-kindness-in-the-rain/project.json",
);
let variantCounter = 0;

const writeProjectVariant = async (mutate) => {
  const project = JSON.parse(await readFile(fixtureProjectPath, "utf8"));
  mutate(project);
  const variantPath = path.join(
    tmpdir(),
    `episode-package-${process.pid}-${variantCounter}.json`,
  );
  variantCounter += 1;
  await writeFile(variantPath, `${JSON.stringify(project, null, 2)}\n`);
  return variantPath;
};

test("validates the committed episode package and resolves render paths", async () => {
  const result = await validateEpisodePackage({
    projectPath: fixtureProjectPath,
    repoRoot,
  });
  const paths = resolveDefaultRenderPaths({
    projectPath: fixtureProjectPath,
    repoRoot,
    episode: result.episode,
  });

  assert.equal(result.episode.episodeId, "episode-001-kindness-in-the-rain");
  assert.equal(result.expectedDurationSeconds, 30);
  assert.equal(result.audioPath, paths.audioPath);
  assert.equal(
    paths.outputPath,
    path.join(
      repoRoot,
      "projects/luma/episode-001-kindness-in-the-rain/renders/episode-001-kindness-in-the-rain.mp4",
    ),
  );
});

test("rejects packages outside the canonical project folder", async () => {
  const variantPath = await writeProjectVariant((project) => {
    project.title = "Misplaced package";
  });

  await assert.rejects(
    validateEpisodePackage({ projectPath: variantPath, repoRoot }),
    /must live at projects\/<series>\/<episodeId>\/project.json/,
  );
});

test("rejects packages where scene timing does not match composition timing", async () => {
  const variantPath = await writeProjectVariant((project) => {
    project.durationFrames += 1;
  });

  await assert.rejects(
    validateEpisodePackage({
      projectPath: variantPath,
      repoRoot,
      enforceProjectStructure: false,
    }),
    /durationFrames must equal the sum of scene durationFrames/,
  );
});

test("rejects packages with missing narration audio", async () => {
  const variantPath = await writeProjectVariant((project) => {
    project.audio.narration = "projects/luma/missing/audio.wav";
  });

  await assert.rejects(
    validateEpisodePackage({
      projectPath: variantPath,
      repoRoot,
      enforceProjectStructure: false,
    }),
    /Missing narration audio asset/,
  );
});
