import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Enter } from '../components/Kit';
import { LogoDisc } from '../components/Logo';
import { cena, fala } from '../timeline';
import { C, DISPLAY, FONT, FPS, MONO, SPRING, kf, sp, tw } from '../theme';

const WALL = ['d02_dashboard', 'd11_gerada', 's04_resultado', 'd16_relatorios', 'd05_turma', 'a04_historico_detalhe', 'd13_correcao', 's06_desempenho', 'd18_dashboard_escuro', 'd07_notas'];
const CHAIN = ['dados', 'conhecimento', 'decisões', 'novas oportunidades de aprendizagem'];

/** Encerramento: mosaico das telas reais, a frase final em cadeia e o cartão final da marca. */
export const S10Closing: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = cena('c10');
  const F = (k = 0) => fala(c, 1, k);
  const dur = c.fim - c.inicio;
  const endAt = Math.min(F(0.86), dur - 3.3); // a marca pousa sobre as últimas palavras
  const wallOut = tw(f, [endAt - 0.3, endAt + 0.6], [0, 1]);
  const toBlack = tw(f, [dur - 0.75, dur - 0.04], [0, 1]);
  const drift = t * 26;
  return (
    <AbsoluteFill>
      {/* mosaico 3D */}
      <AbsoluteFill style={{ perspective: 1800, opacity: (1 - wallOut) * Math.min(1, sp(f, 0, SPRING.gentle)), filter: `blur(${wallOut * 10}px)` }}>
        <div style={{ position: 'absolute', left: -260, top: -80, width: 2600, display: 'grid', gridTemplateColumns: 'repeat(5, 480px)', gap: 30,
          transform: `rotateX(28deg) rotateZ(-9deg) translateX(${-drift}px) translateY(${kf(f, [0, dur], [40, -40])}px) scale(${1 + 0.08 * wallOut})` }}>
          {WALL.map((w, i) => (
            <Img key={w} src={staticFile(`telas/${w}.webp`)} style={{ width: 480, height: 270, objectFit: 'cover', objectPosition: 'top left', borderRadius: 12,
              opacity: 0.38 + 0.18 * Math.sin(t * 1.2 + i), boxShadow: '0 30px 60px -20px rgba(0,0,0,0.8)', border: '1px solid rgba(160,200,255,0.18)' }} />
          ))}
        </div>
        <AbsoluteFill style={{ background: 'radial-gradient(60% 55% at 50% 50%, rgba(5,15,44,0.55), rgba(3,8,23,0.92) 75%)' }} />
      </AbsoluteFill>

      {/* a frase final, em cadeia, acompanhando a narração */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: 1 - wallOut }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap', justifyContent: 'center', width: 1500 }}>
          {CHAIN.map((w, i) => {
            const at = F([0.02, 0.2, 0.42, 0.62][i]);
            const k = Math.min(1, sp(f, at, SPRING.enter));
            const last = i === CHAIN.length - 1;
            return (
              <React.Fragment key={w}>
                {i > 0 ? <span style={{ fontFamily: FONT, fontSize: 40, color: C.cyan, opacity: k }}>→</span> : null}
                <span style={{ fontFamily: DISPLAY, fontWeight: last ? 700 : 600, fontSize: last ? 52 : 48, letterSpacing: -0.8, color: last ? C.white : C.mist, opacity: k,
                  transform: `translateY(${(1 - k) * 18}px)`, filter: `blur(${(1 - k) * 6}px)`, textShadow: last ? '0 0 40px rgba(79,195,247,0.5)' : undefined }}>{w}</span>
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* cartão final */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, sp(f, endAt, SPRING.gentle)) }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${kf(f, [endAt, dur], [0.96, 1.02])})` }}>
          <LogoDisc size={170} at={endAt} speed={2.2} />
          <div style={{ display: 'flex', fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, letterSpacing: -3, color: C.white, marginTop: 30, lineHeight: 1.05 }}>
            {'PlusEduc'.split('').map((ch, i) => {
              const k = Math.min(1, sp(f, endAt + 0.25 + i * 0.04, SPRING.snappy));
              return <span key={i} style={{ display: 'inline-block', color: i >= 4 ? C.cyan : C.white, opacity: k, transform: `translateY(${(1 - k) * 60}%)` }}>{ch}</span>;
            })}
          </div>
          <Enter at={endAt + 0.75}>
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 36, color: C.mist, marginTop: 14 }}>Tecnologia que transforma a aprendizagem.</div>
          </Enter>
          <Enter at={endAt + 1.2}>
            <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: 4, color: C.slate, marginTop: 36, textTransform: 'uppercase' }}>Grupo 08 · Ciência da Computação · UNINASSAU</div>
          </Enter>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#000', opacity: toBlack }} />
    </AbsoluteFill>
  );
};
