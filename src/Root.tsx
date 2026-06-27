import "./index.css";
import { Composition } from "remotion";
import { HybridEpisode } from "./hybrid/HybridEpisode";
import {
  defaultHybridEpisodeProps,
  hybridEpisodeSchema,
} from "./hybrid/schema";
import { LittleStarStory } from "./story/LittleStarStory";
import { COMPOSITION } from "./story/constants";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LittleStarStory"
        component={LittleStarStory}
        durationInFrames={COMPOSITION.durationInFrames}
        fps={COMPOSITION.fps}
        width={COMPOSITION.width}
        height={COMPOSITION.height}
      />
      <Composition
        id="HybridEpisode"
        component={HybridEpisode}
        durationInFrames={defaultHybridEpisodeProps.durationFrames}
        fps={defaultHybridEpisodeProps.fps}
        width={defaultHybridEpisodeProps.width}
        height={defaultHybridEpisodeProps.height}
        schema={hybridEpisodeSchema}
        defaultProps={defaultHybridEpisodeProps}
      />
    </>
  );
};
