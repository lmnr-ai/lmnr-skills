import { Composition } from 'remotion';
import { SessionViewLaunch } from './SessionViewLaunch';
import { FPS } from './lib/anim';
import { durationS } from './timeline';

export const RemotionRoot = () => (
  <>
    <Composition
      id="SessionViewLaunch"
      component={SessionViewLaunch}
      durationInFrames={Math.round(durationS() * FPS)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ subtitles: true, variant: 'subtitles' as const }}
    />
    {/* On-screen text instead of subtitles, for watching without sound */}
    <Composition
      id="SessionViewLaunchText"
      component={SessionViewLaunch}
      durationInFrames={Math.round(durationS() * FPS)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ subtitles: true, variant: 'text' as const }}
    />
  </>
);
