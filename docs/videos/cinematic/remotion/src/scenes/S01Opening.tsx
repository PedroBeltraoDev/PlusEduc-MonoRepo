import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Enter, Glass, Reveal } from '../components/Kit';
import { LogoDisc } from '../components/Logo';
import { cena, fala } from '../timeline';
import { C, DISPLAY, FONT, FPS, MONO, SPRING, kf, sp, tw } from '../theme';

const TEAM = [
  { ini: 'PB', nome: 'Pedro Antônio Silva Pedroso Beltrão', papel: 'Scrum Master · Desenvolvimento' },
  { ini: 'AF', nome: 'André Marcílio da Silva Ferreira', papel: 'UI/UX · Testes · Documentação' },
  { ini: 'EL', nome: 'Evandro Albuquerque do Rêgo Lima', papel: 'UI/UX · Testes · Documentação' },
];
const HIT = 3.4; // impacto da trilha: revelação da marca

export const S01Opening: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = cena('c01');
  const f1 = fala(c, 1);
  const f2 = fala(c, 2);
  // câmera: aproximação lenta com leve inclinação que se endireita
  const push = kf(f, [0, HIT, 15], [0.9, 1, 1.06]);
  const tilt = kf(f, [0, HIT + 0.6], [10, 0]);
  // a marca sobe quando a equipe entra
  const up = sp(f, f1 - 0.2, SPRING.camera);
  const logoY = interpolate(up, [0, 1], [0, -250]);
  const logoS = interpolate(up, [0, 1], [1, 0.62]);
  // flare anamórfico e clarão no impacto
  const flareW = tw(f, [0.4, HIT], [0, 1700]);
  const flareO = kf(f, [0.4, 1.4, HIT, HIT + 1.4], [0, 0.55, 1, 0]);
  const flash = kf(f, [HIT - 0.05, HIT + 0.06, HIT + 0.9], [0, 0.55, 0], (x) => x);
  const fromBlack = tw(f, [0, 1.2], [1, 0]);

  return (
    <AbsoluteFill style={{ perspective: 1600 }}>
      <AbsoluteFill style={{ transform: `scale(${push}) rotateX(${tilt}deg)`, transformOrigin: '50% 55%' }}>
        {/* feixe de luz horizontal */}
        <div style={{ position: 'absolute', left: 960 - flareW / 2, top: 418, width: flareW, height: 3, borderRadius: 3, opacity: flareO,
          background: 'linear-gradient(90deg, transparent, rgba(79,195,247,0.9) 35%, #fff 50%, rgba(79,195,247,0.9) 65%, transparent)', filter: 'blur(1.2px)',
          boxShadow: '0 0 40px 8px rgba(79,195,247,0.35)', transform: `translateY(${logoY}px)` }} />
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `translateY(${logoY - 60}px) scale(${logoS})` }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <LogoDisc size={250} at={1.0} speed={1.55} spin={1} />
            <div style={{ height: 40 }} />
            <div style={{ display: 'flex', overflow: 'hidden', fontFamily: DISPLAY, fontWeight: 700, fontSize: 128, letterSpacing: -3.5, color: C.white, lineHeight: 1.05 }}>
              {'PlusEduc'.split('').map((ch, i) => {
                const k = sp(f, HIT + 0.05 + i * 0.045, SPRING.snappy);
                return (
                  <span key={i} style={{ display: 'inline-block', transform: `translateY(${(1 - Math.min(1, k)) * 110}%)`, opacity: Math.min(1, k * 1.3),
                    color: i >= 4 ? C.cyan : C.white, textShadow: '0 10px 50px rgba(79,195,247,0.35)' }}>{ch}</span>
                );
              })}
            </div>
            <Enter at={HIT + 0.55} dist={10}>
              <div style={{ marginTop: 14, fontFamily: FONT, fontSize: 30, fontWeight: 500, color: C.cyan, letterSpacing: 1.5 }}>Soluções Inteligentes para a Educação</div>
            </Enter>
          </div>
        </AbsoluteFill>

        {/* equipe */}
        <AbsoluteFill style={{ alignItems: 'center', top: 560 }}>
          <Enter at={f1} dist={14}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontFamily: MONO, fontSize: 21, letterSpacing: 4, color: C.mist, textTransform: 'uppercase' }}>
              <span style={{ color: C.cyan }}>Grupo 08</span>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: C.slate }} />
              <span>Ciência da Computação</span>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: C.slate }} />
              <span style={{ color: C.white }}>UNINASSAU</span>
            </div>
          </Enter>
          <div style={{ display: 'flex', gap: 30, marginTop: 34 }}>
            {TEAM.map((m, i) => (
              <Enter key={m.ini} at={f1 + 0.7 + i * 0.28} dist={26}>
                <Glass style={{ width: 500, padding: '24px 26px', display: 'flex', gap: 20, alignItems: 'center' }} alpha={0.75}>
                  <div style={{ width: 64, height: 64, borderRadius: 32, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: `linear-gradient(135deg, ${C.blue}, ${C.cyan})`, fontFamily: FONT, fontWeight: 700, fontSize: 23, color: C.white,
                    boxShadow: '0 10px 30px -8px rgba(79,195,247,0.6)' }}>{m.ini}</div>
                  <div>
                    <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 24, color: C.white, lineHeight: 1.22 }}>{m.nome}</div>
                    <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 18, color: C.slate, marginTop: 6 }}>{m.papel}</div>
                  </div>
                </Glass>
              </Enter>
            ))}
          </div>
          <div style={{ marginTop: 34 }}>
            <Reveal text="Fábrica de Software  ·  Tópicos Avançados" at={f2 + 0.2} size={30} weight={500} color={C.mist} stagger={0.06} font={FONT} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(40% 30% at 50% 40%, rgba(180,230,255,1), rgba(79,195,247,0.4) 40%, transparent 70%)', opacity: flash, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: '#000', opacity: fromBlack }} />
      {t < 0 ? null : null}
    </AbsoluteFill>
  );
};
