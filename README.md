# Remotion Social Video Prototype

This repo uses Remotion Studio for preview and CLI tools for episode creation, validation, and rendering. The source of truth for content is each episode's `project.json`.

## Install

```console
npm i
```

## Create A New Episode

```console
npm run new:episode -- --series luma --id episode-002-kindness-at-dawn --title "Kindness at Dawn"
```

This creates:

```text
projects/luma/episode-002-kindness-at-dawn/project.json
projects/luma/episode-002-kindness-at-dawn/studio-notes.md
public/projects/luma/episode-002-kindness-at-dawn/audio/
```

It also registers the episode in:

```text
projects/luma/episodes.json
```

Edit `project.json`, then add narration audio at:

```text
public/projects/luma/episode-002-kindness-at-dawn/audio/narration.wav
```

## Preview In Remotion Studio

Open the default episode:

```console
npm run studio:episode
```

Open a specific episode package:

```console
npm run studio:episode -- --props=projects/luma/episode-002-kindness-at-dawn/project.json
```

In Studio, select the `HybridEpisode` composition. Remotion watches the props file, so saved JSON changes are applied while Studio is open.

## Validate

Validate the default episode:

```console
npm run validate:episode
```

Validate a specific episode:

```console
npm run validate:episode -- projects/luma/episode-002-kindness-at-dawn/project.json
```

Validation checks:

1. Episode JSON shape.
2. Canonical folder structure: `projects/<series>/<episodeId>/project.json`.
3. Episode registration in `projects/<series>/episodes.json`.
4. Scene timing equals total composition duration.
5. Narration audio exists under the matching `public/projects/<series>/<episodeId>/audio/` folder.

## Render

Render the default episode:

```console
npm run render:episode
```

Render a specific episode:

```console
npm run render:episode -- projects/luma/episode-002-kindness-at-dawn/project.json
```

Override the output path:

```console
npm run render:episode -- projects/luma/episode-002-kindness-at-dawn/project.json --out projects/luma/episode-002-kindness-at-dawn/renders/review.mp4
```

If Chrome is not auto-detected, set:

```console
REMOTION_BROWSER_EXECUTABLE=/path/to/chrome npm run render:episode
```

The render command writes an ffprobe-backed validation report next to the MP4.

## Project Boundaries

- `src/` is the Remotion render engine.
- `projects/` stores editable episode content and registry files.
- `public/` stores required render input assets.
- `projects/**/renders/` stores generated output and is ignored by Git.
- `tools/` owns CLI workflow automation.
- `tests/` verifies package structure, validation, and scaffolding behavior.
