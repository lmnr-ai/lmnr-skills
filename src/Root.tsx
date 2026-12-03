import { Composition } from 'remotion';
import { AgentVersionsLaunch } from './AgentVersionsLaunch';
import { FPS } from './lib/anim';
import { durationS } from './timeline';

export const RemotionRoot = () => (
  <Composition
    id="AgentVersionsLaunch"
    component={AgentVersionsLaunch}
    durationInFrames={Math.round(durationS() * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ subtitles: true }}
  />
);
