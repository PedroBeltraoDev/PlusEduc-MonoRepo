import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { FPS, ease } from '../theme';

/**
 * Transição entre cenas: a cena entra vindo da profundidade (escala + desfoque, como o "enter" do Ultra Motion)
 * e sai recuando enquanto a próxima já aparece por cima (as sequências se sobrepõem `OVERLAP` segundos).
 */
export const OVERLAP = 0.7;

export const SceneWrap: React.FC<{ children: React.ReactNode; enter?: 'depth' | 'fade' | 'none'; exit?: 'depth' | 'fade' | 'none' }> = ({ children, enter = 'depth', exit = 'depth' }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = f / FPS;
  const total = durationInFrames / FPS;
  const ki = enter === 'none' ? 1 : interpolate(t, [0, OVERLAP], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const ko = exit === 'none' ? 1 : interpolate(t, [total - OVERLAP, total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const scaleIn = enter === 'depth' ? 1.06 - 0.06 * ki : 1;
  const scaleOut = exit === 'depth' ? 0.94 + 0.06 * ko : 1;
  const blur = (enter === 'depth' ? (1 - ki) * 14 : 0) + (exit === 'depth' ? (1 - ko) * 10 : 0);
  return (
    <AbsoluteFill style={{ opacity: Math.min(ki, ko), transform: `scale(${scaleIn * scaleOut})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};
