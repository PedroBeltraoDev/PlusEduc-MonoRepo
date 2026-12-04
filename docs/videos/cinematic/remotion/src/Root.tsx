import React from 'react';
import { Composition } from 'remotion';
import { PlusEducCinematic, TOTAL_FRAMES } from './Video';
import { Thumbnail } from './Thumbnail';
import { FPS, H, W } from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PlusEducCinematic" component={PlusEducCinematic} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ subtitles: true }} />
    {/* versão sem legendas queimadas (as legendas vão no arquivo SRT) */}
    <Composition id="PlusEducCinematicClean" component={PlusEducCinematic} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ subtitles: false }} />
    <Composition id="Thumbnail" component={Thumbnail} durationInFrames={300} fps={FPS} width={W} height={H} />
  </>
);
