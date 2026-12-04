import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BrowserFrame } from './Frames';
import { Icon } from './Kit';
import type { Layer } from './Screen';
import { C, FONT, FPS, SPRING, kf, sp } from '../theme';

export interface Note { at: number; icon: string; title: string; text: string; color?: string }

/** Coluna de anotações à esquerda, sincronizada com a narração: a anotação ativa acende, as anteriores recuam. */
export const NotesColumn: React.FC<{ notes: Note[]; x?: number; y?: number; w?: number; gap?: number }> = ({ notes, x = 96, y = 190, w = 360, gap = 18 }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const activeIdx = notes.reduce((acc, n, i) => (t >= n.at ? i : acc), -1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap }}>
      {notes.map((n, i) => {
        const k = sp(f, n.at, SPRING.enter);
        const kc = Math.min(1, k);
        const col = n.color ?? C.cyan;
        const on = i === activeIdx;
        const lit = on ? Math.min(1, sp(f, n.at, SPRING.snappy)) : i < activeIdx ? 1 - Math.min(1, sp(f, notes[activeIdx].at, SPRING.snappy)) : 0;
        return (
          <div key={i} style={{ opacity: kc * (0.5 + 0.5 * lit), transform: `translateX(${(1 - k) * -26}px)`, filter: `blur(${(1 - kc) * 6}px)`,
            display: 'flex', gap: 16, padding: '16px 18px', borderRadius: 18,
            background: `linear-gradient(135deg, rgba(20,44,100,${0.35 + 0.4 * lit}), rgba(6,14,40,${0.35 + 0.4 * lit}))`,
            border: `1px solid ${col}${Math.round(30 + 120 * lit).toString(16).padStart(2, '0')}`,
            boxShadow: `0 0 ${40 * lit}px -12px ${col}` }}>
            <div style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${col}1f`, border: `1px solid ${col}55` }}>
              <Icon name={n.icon} size={24} color={col} />
            </div>
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 650, fontSize: 23, color: C.white, lineHeight: 1.2 }}>{n.title}</div>
              <div style={{ fontFamily: FONT, fontWeight: 450, fontSize: 18, color: C.mist, lineHeight: 1.35, marginTop: 5 }}>{n.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Navegador em perspectiva à direita do quadro, com leve deriva de câmera (paralaxe com o fundo). */
export const BrowserStage: React.FC<{ layers: Layer[]; url: string | [number, string][]; left?: number; top?: number; width?: number; at?: number; dur: number }> = ({
  layers, url, left = 500, top = 118, width = 1320, at = 0.1, dur,
}) => {
  const f = useCurrentFrame();
  const k = sp(f, at, SPRING.camera);
  const ry = kf(f, [0, 1.5, dur], [-9, -4, -1.5]);
  const drift = kf(f, [0, dur], [10, -10]);
  const t = f / FPS;
  const u = typeof url === 'string' ? url : url.reduce((acc, [from, v]) => (t >= from ? v : acc), url[0][1]);
  return (
    <div style={{ position: 'absolute', inset: 0, perspective: 2200 }}>
      <div style={{ position: 'absolute', left, top, transformOrigin: '100% 50%', transform: `translateX(${(1 - Math.min(1, k)) * 120 + drift}px) rotateY(${ry}deg)`, opacity: Math.min(1, k * 1.5) }}>
        <BrowserFrame width={width} layers={layers} url={u} style={{ position: 'relative' }} />
      </div>
    </div>
  );
};
