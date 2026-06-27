#!/usr/bin/env node
import { spawn } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import {
  inspectRenderedVideo,
  resolveDefaultRenderPaths,
  validateEpisodePackage,
  writeValidationReport,
} from "./episode-package.mjs";

const parseCli = () =>
  parseArgs({
    allowPositionals: true,
    options: {
      out: { type: "string" },
      composition: { type: "string", default: "HybridEpisode" },
      "browser-executable": { type: "string" },
      "skip-render": { type: "boolean", default: false },
    },
  });

const fileExists = async (filePath) => {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
};

const resolveBrowserExecutable = async (requestedPath) => {
  if (requestedPath) {
    return requestedPath;
  }
  if (process.env.REMOTION_BROWSER_EXECUTABLE) {
    return process.env.REMOTION_BROWSER_EXECUTABLE;
  }
  return (await fileExists("/usr/bin/google-chrome"))
    ? "/usr/bin/google-chrome"
    : undefined;
};

const runRender = async ({
  repoRoot,
  projectPath,
  outputPath,
  composition,
  browserExecutable,
}) => {
  const remotionBin = path.join(
    repoRoot,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "remotion.cmd" : "remotion",
  );
  const args = [
    "render",
    "src/index.ts",
    composition,
    outputPath,
    `--props=${projectPath}`,
    "--overwrite",
    "--codec=h264",
  ];

  if (browserExecutable) {
    args.push(`--browser-executable=${browserExecutable}`);
  }

  await new Promise((resolve, reject) => {
    const child = spawn(remotionBin, args, { cwd: repoRoot, stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`Remotion render failed with exit code ${code}`));
    });
  });
};

const cli = parseCli();
const projectPath = cli.positionals[0];

if (!projectPath) {
  console.error("Usage: node tools/render-episode.mjs <project.json> [--out file.mp4]");
  process.exit(1);
}

try {
  const repoRoot = process.cwd();
  const validated = await validateEpisodePackage({ projectPath, repoRoot });
  const paths = resolveDefaultRenderPaths({
    projectPath: validated.projectPath,
    repoRoot,
    episode: validated.episode,
    outputPath: cli.values.out,
  });

  await mkdir(paths.renderDir, { recursive: true });
  if (!cli.values["skip-render"]) {
    const browserExecutable = await resolveBrowserExecutable(
      cli.values["browser-executable"],
    );
    await runRender({
      repoRoot,
      projectPath: validated.projectPath,
      outputPath: paths.outputPath,
      composition: cli.values.composition,
      browserExecutable,
    });
  }

  const report = await inspectRenderedVideo({
    outputPath: paths.outputPath,
    episode: validated.episode,
    repoRoot,
  });
  await writeValidationReport({ validationPath: paths.validationPath, report });

  console.log(
    JSON.stringify(
      {
        status: report.status,
        outputPath: report.outputPath,
        validationPath: path.relative(repoRoot, paths.validationPath),
      },
      null,
      2,
    ),
  );
} catch (error) {
  console.error(`[render:episode] ${error.message}`);
  process.exit(1);
}
