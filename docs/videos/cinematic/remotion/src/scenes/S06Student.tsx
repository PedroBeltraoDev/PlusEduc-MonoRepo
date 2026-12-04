import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BrowserFrame, PhoneFrame } from '../components/Frames';
import { Icon, SectionTag } from '../components/Kit';
import type { Layer } from '../components/Screen';
import { cena, fala } from '../timeline';
import { C, FONT, FPS, SPRING, kf, sp } from '../theme';

const Label: React.FC<{ at: number; icon: string; text: string; color?: string; style?: React.CSSProperties }> = ({ at, icon, text, color = C.cyan, style }) => {
  const f = useCurrentFrame();
  const k = Math.min(1, sp(f, at, SPRING.snappy));
  return (
    <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999, background: 'rgba(5,15,44,0.9)', border: `1px solid ${color}77`,
      fontFamily: FONT, fontWeight: 600, fontSize: 20, color: C.white, opacity: k, transform: `translateY(${(1 - k) * 10}px)`, whiteSpace: 'nowrap', ...style }}>
      <Icon name={icon} size={22} color={color} /> {text}
    </div>
  );
};

/** Portal do aluno: a atividade chega à Laura no computador e no celular; correção automática e retorno da professora. */
export const S06Student: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = cena('c06');
  const F = (n: number, k = 0) => fala(c, n, k);
  const dur = c.fim - c.inicio;

  const desk: Layer[] = [
    { img: 's02_atividades', from: 0, cam: [{ t: 0, x: 900, y: 400, z: 1.25 }, { t: F(2), x: 820, y: 360, z: 1.45 }],
      hl: [{ t0: F(1, 0.3), t1: F(2) - 0.15, box: 'fracoes', label: 'Nova atividade da professora', side: 'bottom' }] },
    { img: 's03_respondendo_full', from: F(2) - 0.1, cam: [{ t: F(2) - 0.1, x: 1000, y: 1100, z: 1.3 }, { t: F(2, 0.35), x: 900, y: 1900, z: 1.4 }],
      hl: [{ t0: F(2, 0.2), t1: F(2, 0.4), box: 'enviar', label: 'Enviar atividade', side: 'right' }] },
    { img: 's04_resultado_full', from: F(2, 0.45), cam: [{ t: F(2, 0.45), x: 1100, y: 540, z: 1.15 }, { t: F(3), x: 1100, y: 540, z: 1.2 }],
      hl: [
        { t0: F(2, 0.5), t1: F(2, 0.75), box: 'incorreta', label: 'Corrigida na hora, com a resposta certa', side: 'bottom', pad: 60 },
        { t0: F(2, 0.78), t1: F(3) - 0.1, box: [337, 806, 1530, 112], label: 'Discursiva: aguardando a professora', side: 'top' },
      ] },
    { img: 'd13_correcao', from: F(3) - 0.05, cam: [{ t: F(3) - 0.05, x: 1000, y: 620, z: 1.25 }, { t: F(3, 0.5), x: 1000, y: 650, z: 1.35 }],
      hl: [{ t0: F(3, 0.12), t1: F(3, 0.5), box: 'cartao', label: 'Comentário da professora', side: 'top' }] },
    { img: 'd14_atividade', from: F(3, 0.55), cam: [{ t: F(3, 0.55), x: 1200, y: 400, z: 1.35 }, { t: F(4), x: 1250, y: 380, z: 1.5 }],
      hl: [{ t0: F(3, 0.62), t1: F(4), box: 'lancar', label: 'Lançar notas no boletim', side: 'bottom' }] },
    { img: 'd15_lancadas', from: F(4) - 0.1, cam: [{ t: F(4) - 0.1, x: 1250, y: 380, z: 1.5 }, { t: dur, x: 1250, y: 360, z: 1.55 }],
      hl: [{ t0: F(4), t1: dur, box: 'aviso', side: 'left', label: 'Notas lançadas' }] },
  ];
  const phone: Layer[] = [
    { img: 'm03_aluno_atividades', from: 0, cam: [{ t: 0, x: 195, y: 400, z: 1 }] },
    { img: 'm04_resultado_full', from: F(2, 0.5), cam: [{ t: F(2, 0.5), x: 195, y: 300, z: 1 }, { t: F(3, 0.3), x: 195, y: 560, z: 1 }, { t: F(3, 0.8), x: 195, y: 1150, z: 1 }] },
    { img: 'm05_notas', from: F(4) - 0.15, cam: [{ t: F(4) - 0.15, x: 195, y: 422, z: 1 }] },
    { img: 'm06_desempenho_full', from: F(4, 0.5), cam: [{ t: F(4, 0.5), x: 195, y: 300, z: 1 }, { t: dur, x: 195, y: 700, z: 1 }] },
  ];

  // no fim, o celular ganha o centro (Laura acompanhando o próprio desempenho)
  const focusPhone = Math.min(1, sp(f, F(4) - 0.2, SPRING.camera));
  const deskK = Math.min(1, sp(f, 0.15, SPRING.camera));
  const phoneK = Math.min(1, sp(f, F(1, 0.45), SPRING.enter));
  const swing = kf(f, [0, dur], [-7, -3]);
  const teacher = t >= F(3) - 0.05 && t < F(4) - 0.1;

  return (
    <AbsoluteFill>
      <SectionTag n="05" title="Portal do aluno" />
      <AbsoluteFill style={{ perspective: 2200 }}>
        <div style={{ position: 'absolute', left: 110, top: 200, opacity: deskK * (1 - 0.55 * focusPhone),
          transform: `translateX(${(1 - deskK) * -120 - focusPhone * 60}px) rotateY(${-swing}deg) scale(${1 - 0.06 * focusPhone})`, transformOrigin: '0% 50%',
          filter: focusPhone > 0.02 ? `blur(${focusPhone * 3}px)` : undefined }}>
          <BrowserFrame width={1160} layers={desk} url={teacher || t >= F(4) - 0.1 ? 'PlusEduc · /atividades (professora)' : 'PlusEduc · /aluno/atividades'} style={{ position: 'relative' }} />
        </div>
        <div style={{ position: 'absolute', left: 1400, top: 150, opacity: phoneK,
          transform: `translateY(${(1 - phoneK) * 80}px) translateX(${-focusPhone * 120}px) rotateY(${swing * 0.8 + 4 * focusPhone}deg) scale(${1 + 0.1 * focusPhone})`, transformOrigin: '50% 50%' }}>
          <PhoneFrame width={330} layers={phone} style={{ position: 'relative' }} />
        </div>
      </AbsoluteFill>
      <Label at={F(1) + 0.3} icon="monitor" text={teacher ? 'Professora Helena · correção' : 'Laura · computador'} color={teacher ? C.amber : C.cyan} style={{ left: 130, top: 140 }} />
      <Label at={F(1, 0.5)} icon="phone" text="Laura · celular" style={{ left: 1430 - focusPhone * 120, top: 98 }} />
    </AbsoluteFill>
  );
};
