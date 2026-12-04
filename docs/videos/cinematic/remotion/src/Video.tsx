import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { Background } from './components/Background';
import { OVERLAP, SceneWrap } from './components/SceneWrap';
import { Subtitles } from './components/Subtitles';
import { S01Opening } from './scenes/S01Opening';
import { S02Problem } from './scenes/S02Problem';
import { S03Architecture } from './scenes/S03Architecture';
import { S04Management } from './scenes/S04Management';
import { S05AI } from './scenes/S05AI';
import { S06Student } from './scenes/S06Student';
import { S07Reports } from './scenes/S07Reports';
import { S08OpenCL } from './scenes/S08OpenCL';
import { S09Results } from './scenes/S09Results';
import { S10Closing } from './scenes/S10Closing';
import { TL, cena, fala } from './timeline';
import { FPS, kf } from './theme';
import { loadFonts } from './fonts';

loadFonts();

const SCENES: { id: string; C: React.FC }[] = [
  { id: 'c01', C: S01Opening }, { id: 'c02', C: S02Problem }, { id: 'c03', C: S03Architecture }, { id: 'c04', C: S04Management },
  { id: 'c05', C: S05AI }, { id: 'c06', C: S06Student }, { id: 'c07', C: S07Reports }, { id: 'c08', C: S08OpenCL },
  { id: 'c09', C: S09Results }, { id: 'c10', C: S10Closing },
];

const Stage: React.FC = () => {
  const f = useCurrentFrame();
  // luz âmbar apenas enquanto o problema é descrito (cena 02, até a virada para a solução)
  const c2 = cena('c02');
  const sol = c2.inicio + fala(c2, 3);
  const tint = kf(f, [c2.inicio, c2.inicio + 1.2, sol - 0.6, sol + 0.4], [0, 0.75, 0.75, 0]);
  const energy = kf(f, [0, 3.4, 4.4, 228, 236], [0.6, 1.25, 1, 1, 0.7]);
  return <Background tint={tint} energy={energy} />;
};

export const PlusEducCinematic: React.FC<{ subtitles?: boolean }> = ({ subtitles = true }) => {
  const hasMix = getStaticFiles().some((s) => s.name === 'audio/mix.wav');
  return (
    <AbsoluteFill style={{ background: '#030817' }}>
      <Stage />
      {SCENES.map(({ id, C }, i) => {
        const c = cena(id);
        const last = i === SCENES.length - 1;
        const from = Math.round(c.inicio * FPS);
        const dur = Math.round((c.fim - c.inicio + (last ? 0 : OVERLAP)) * FPS);
        return (
          <Sequence key={id} from={from} durationInFrames={dur} name={`${id} · ${c.titulo}`}>
            <SceneWrap enter={i === 0 ? 'none' : 'depth'} exit={last ? 'none' : 'depth'}>
              <C />
            </SceneWrap>
          </Sequence>
        );
      })}
      {subtitles ? <Subtitles /> : null}
      {hasMix ? <Audio src={staticFile('audio/mix.wav')} /> : null}
    </AbsoluteFill>
  );
};

export const TOTAL_FRAMES = Math.round(TL.duracao * FPS);
