# Remotion Social Video Prototype

This repo contains a Remotion-first prototype for producing a vertical social video from a structured episode package.

## Commands

Install dependencies:

```console
npm i
```

Open Remotion Studio:

```console
npm run dev
```

Validate the committed episode package:

```console
npm run validate:episode
```

Render the episode and write an ffprobe-backed validation report:

```console
npm run render:episode
```

The default render target is:

```console
projects/luma/episode-001-kindness-in-the-rain/renders/episode-001-kindness-in-the-rain.mp4
```

Override the output path when needed:

```console
npm run render:episode -- --out projects/luma/episode-001-kindness-in-the-rain/renders/review.mp4
```

If Chrome is not auto-detected, set:

```console
REMOTION_BROWSER_EXECUTABLE=/path/to/chrome npm run render:episode
```

## Production Gate

`npm run render:episode` performs three checks before handing back an MP4:

1. Validates the JSON episode package shape.
2. Confirms scene timing equals the composition duration and narration audio exists under `public/`.
3. Probes the rendered MP4 for expected dimensions, frame rate, duration, and audio stream.

Generated renders are ignored by Git. Source packages, code, and required audio assets are versioned.
