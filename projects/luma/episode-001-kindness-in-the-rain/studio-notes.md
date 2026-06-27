# Luma and the Rainy Night

Hybrid-mode verification episode.

Use Remotion Studio to inspect the `HybridEpisode` composition. The episode is driven by `project.json`, while audio is stored under `public/projects/luma/episode-001-kindness-in-the-rain/audio/narration.wav` so Remotion can load it with `staticFile()`.

Render target:

```bash
./node_modules/.bin/remotion render src/index.ts HybridEpisode projects/luma/episode-001-kindness-in-the-rain/renders/episode-001.mp4 --props=projects/luma/episode-001-kindness-in-the-rain/project.json --overwrite --browser-executable=/usr/bin/google-chrome
```
