import assert from "node:assert/strict";
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  stat,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { createEpisode } from "../tools/episode-scaffold.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, "..");
const sourceEpisodeDir = path.join(
  repoRoot,
  "projects/luma/episode-001-kindness-in-the-rain",
);
const sourceAudioDir = path.join(
  repoRoot,
  "public/projects/luma/episode-001-kindness-in-the-rain/audio",
);

const setupTempRepo = async () => {
  const tempRoot = await mkdtemp(path.join(tmpdir(), "remotion-episode-"));
  const targetEpisodeDir = path.join(
    tempRoot,
    "projects/luma/episode-001-kindness-in-the-rain",
  );
  const targetAudioDir = path.join(
    tempRoot,
    "public/projects/luma/episode-001-kindness-in-the-rain/audio",
  );

  await mkdir(path.dirname(targetEpisodeDir), { recursive: true });
  await cp(sourceEpisodeDir, targetEpisodeDir, { recursive: true });
  await mkdir(targetAudioDir, { recursive: true });
  await cp(sourceAudioDir, targetAudioDir, { recursive: true });
  await writeFile(
    path.join(tempRoot, "projects/luma/episodes.json"),
    `${JSON.stringify(
      {
        seriesSlug: "luma",
        seriesId: "luma-little-star",
        episodes: [
          {
            episodeId: "episode-001-kindness-in-the-rain",
            title: "Luma and the Rainy Night",
            status: "rendered",
            projectPath:
              "projects/luma/episode-001-kindness-in-the-rain/project.json",
          },
        ],
      },
      null,
      2,
    )}\n`,
  );

  return tempRoot;
};

test("creates a new episode package and registers it", async () => {
  const tempRoot = await setupTempRepo();

  const result = await createEpisode({
    repoRoot: tempRoot,
    series: "luma",
    episodeId: "episode-002-kindness-at-dawn",
    title: "Kindness at Dawn",
  });

  const project = JSON.parse(await readFile(result.projectPath, "utf8"));
  const registry = JSON.parse(
    await readFile(path.join(tempRoot, "projects/luma/episodes.json"), "utf8"),
  );

  assert.equal(project.episodeId, "episode-002-kindness-at-dawn");
  assert.equal(project.title, "Kindness at Dawn");
  assert.equal(
    project.audio.narration,
    "projects/luma/episode-002-kindness-at-dawn/audio/narration.wav",
  );
  assert.match(project.scenes[0].title, /^Draft scene 1/);
  assert.equal(registry.episodes.at(-1).status, "draft");
  assert.equal(
    registry.episodes.at(-1).projectPath,
    "projects/luma/episode-002-kindness-at-dawn/project.json",
  );

  const audioDir = await stat(
    path.join(
      tempRoot,
      "public/projects/luma/episode-002-kindness-at-dawn/audio",
    ),
  );
  assert.equal(audioDir.isDirectory(), true);
});

test("rejects duplicate episode ids", async () => {
  const tempRoot = await setupTempRepo();

  await assert.rejects(
    createEpisode({
      repoRoot: tempRoot,
      series: "luma",
      episodeId: "episode-001-kindness-in-the-rain",
      title: "Duplicate",
    }),
    /already exists/,
  );
});

test("rejects unsafe or nonstandard episode ids", async () => {
  const tempRoot = await setupTempRepo();

  await assert.rejects(
    createEpisode({
      repoRoot: tempRoot,
      series: "luma",
      episodeId: "../episode-002",
      title: "Unsafe",
    }),
    /episode id/i,
  );
});
