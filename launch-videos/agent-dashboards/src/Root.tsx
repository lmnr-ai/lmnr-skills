import { Composition } from 'remotion';
import { DashboardsLaunch } from './DashboardsLaunch';
import { FPS } from './lib/anim';
import { durationS } from './timeline';

export const RemotionRoot = () => (
  <>
    <Composition
      id="DashboardsLaunch"
      component={DashboardsLaunch}
      durationInFrames={Math.round(durationS() * FPS)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ subtitles: true, variant: 'subtitles' as const }}
    />
    {/* On-screen text instead of subtitles, for watching without sound */}
    <Composition
      id="DashboardsLaunchText"
      component={DashboardsLaunch}
      durationInFrames={Math.round(durationS() * FPS)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ subtitles: true, variant: 'text' as const }}
    />
  </>
);
