import { Composition } from 'remotion';
import { EvalLaunch } from './EvalLaunch';
import { FPS } from './lib/anim';
import { durationS } from './timeline';

export const RemotionRoot = () => (
  <Composition
    id="EvalLaunch"
    component={EvalLaunch}
    durationInFrames={Math.round(durationS() * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ subtitles: true }}
  />
);
