import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { TL } from '../timeline';
import { FONT, FPS } from '../theme';

/** Legendas sincronizadas com a narração (as mesmas do arquivo SRT), discretas e sempre legíveis. */
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cue = TL.legendas.find((c) => t >= c.inicio - 0.05 && t <= c.fim + 0.12);
  if (!cue) return null;
  const k = interpolate(t, [cue.inicio - 0.05, cue.inicio + 0.12, cue.fim, cue.fim + 0.12], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 46, pointerEvents: 'none' }}>
      <div
        style={{
          maxWidth: 1240, textAlign: 'center', padding: '12px 26px', borderRadius: 14, opacity: k,
          background: 'rgba(3,8,23,0.62)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)',
          fontFamily: FONT, fontWeight: 500, fontSize: 31, lineHeight: 1.34, color: '#F4F7FF', letterSpacing: 0.1,
          textShadow: '0 2px 8px rgba(0,0,0,0.5)', whiteSpace: 'pre-line',
        }}
      >
        {cue.texto}
      </div>
    </AbsoluteFill>
  );
};
