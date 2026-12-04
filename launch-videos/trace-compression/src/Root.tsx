import { Composition } from 'remotion';
import { TraceCompression } from './TraceCompression';
import { FPS } from './lib/anim';
import { durationS } from './timeline';

export const RemotionRoot = () => (
  <>
    <Composition
      id="TraceCompression"
      component={TraceCompression}
      durationInFrames={Math.round(durationS() * FPS)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ subtitles: true, variant: 'subtitles' as const }}
    />
    {/* On-screen text instead of subtitles, for watching without sound */}
    <Composition
      id="TraceCompressionText"
      component={TraceCompression}
      durationInFrames={Math.round(durationS() * FPS)}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{ subtitles: true, variant: 'text' as const }}
    />
  </>
);
