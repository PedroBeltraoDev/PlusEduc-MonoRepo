import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Background } from './components/Background';
import { BrowserFrame, PhoneFrame } from './components/Frames';
import { LogoDisc } from './components/Logo';
import { C, DISPLAY, FONT, MONO } from './theme';
import { loadFonts } from './fonts';

loadFonts();

/**
 * Miniatura do YouTube: desenhada em 1920x1080 e exportada em 1280x720 (--scale). Renderizar no último quadro
 * da composição (as animações de entrada já assentadas): npx remotion still Thumbnail out/thumb.jpg --frame=299 --scale=0.6667
 */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <Background energy={1.3} grid={0.45} />
    <div style={{ position: 'absolute', inset: 0, perspective: 2200 }}>
      <div style={{ position: 'absolute', left: 860, top: 170, transform: 'rotateY(-14deg) rotateX(4deg)', transformOrigin: '0% 50%' }}>
        <BrowserFrame width={1180} url="PlusEduc · /gerar-atividade" glow={1.6} style={{ position: 'relative' }}
          layers={[{ img: 'd08_recomendacao', from: 0, cam: [{ t: 0, x: 620, y: 820, z: 1.75 }], hl: [{ t0: 0, t1: 99, box: 'recomendacao', dim: 0.3, pad: 8 }] }]} />
      </div>
      <div style={{ position: 'absolute', left: 1530, top: 430, transform: 'rotateY(-10deg) rotate(4deg)' }}>
        <PhoneFrame width={300} style={{ position: 'relative' }} layers={[{ img: 'm04_resultado_full', from: 0, cam: [{ t: 0, x: 195, y: 330, z: 1 }] }]} />
      </div>
    </div>
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(3,8,23,0.96) 0%, rgba(3,8,23,0.85) 38%, rgba(3,8,23,0) 58%)' }} />
    <div style={{ position: 'absolute', left: 110, top: 200, width: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <LogoDisc size={150} at={0} />
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 150, letterSpacing: -5, color: C.white, lineHeight: 1 }}>
          Plus<span style={{ color: C.cyan }}>Educ</span>
        </div>
      </div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 72, lineHeight: 1.08, color: C.white, marginTop: 56, letterSpacing: -1.5 }}>
        Do dado à atividade <span style={{ color: C.cyan }}>personalizada</span>
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 44 }}>
        {['IA com regra explicável', 'OpenCL', 'Portal do aluno'].map((t) => (
          <span key={t} style={{ whiteSpace: 'nowrap', padding: '10px 20px', borderRadius: 999, fontFamily: FONT, fontWeight: 700, fontSize: 27, color: C.white, background: 'rgba(79,195,247,0.16)', border: '2px solid rgba(79,195,247,0.6)' }}>{t}</span>
        ))}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: C.mist, marginTop: 60 }}>GRUPO 08 · UNINASSAU</div>
    </div>
  </AbsoluteFill>
);
