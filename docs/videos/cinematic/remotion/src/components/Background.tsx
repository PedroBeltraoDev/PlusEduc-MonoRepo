import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FPS } from '../theme';

/**
 * Palco do vídeo: azul-marinho profundo da marca, duas luzes volumétricas que respiram devagar,
 * uma grade em perspectiva quase imperceptível (profundidade), vinheta e granulação fina de filme.
 * `tint` desloca a luz principal (0 = ciano da marca, 1 = âmbar para a cena do problema).
 */
export const Background: React.FC<{ tint?: number; grid?: number; energy?: number }> = ({ tint = 0, grid = 0.35, energy = 1 }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const lx = 50 + Math.sin(t * 0.11) * 14;
  const ly = 30 + Math.cos(t * 0.083) * 8;
  const l2x = 78 + Math.sin(t * 0.07 + 1.3) * 10;
  const warm = `rgba(${Math.round(79 + (251 - 79) * tint)},${Math.round(195 + (146 - 195) * tint)},${Math.round(247 + (60 - 247) * tint)},${0.16 * energy})`;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 40%, ${C.navyDeep} 0%, ${C.ink} 62%, #01040C 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(42% 38% at ${lx}% ${ly}%, ${warm}, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(36% 46% at ${l2x}% 88%, rgba(30,90,168,${0.22 * energy}), transparent 72%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(30% 30% at 12% 75%, rgba(10,36,99,0.55), transparent 70%)` }} />
      {/* grade em perspectiva */}
      <AbsoluteFill style={{ perspective: 900, opacity: grid }}>
        <div
          style={{
            position: 'absolute', left: '-50%', right: '-50%', top: '52%', height: '120%',
            transform: `rotateX(74deg) translateY(${(t * 22) % 80}px)`, transformOrigin: '50% 0%',
            backgroundImage: 'linear-gradient(rgba(79,195,247,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(79,195,247,0.18) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)',
          }}
        />
      </AbsoluteFill>
      {/* poucas luzes desfocadas, bem discretas */}
      {[0, 1, 2, 3, 4].map((i) => {
        const x = (i * 23.7 + 11 + Math.sin(t * 0.05 * (i + 1)) * 6) % 100;
        const y = (i * 37.3 + 17 + t * (0.6 + i * 0.15)) % 110 - 5;
        return (
          <div key={i} style={{ position: 'absolute', left: `${x}%`, top: `${100 - y}%`, width: 120 + i * 30, height: 120 + i * 30, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(79,195,247,0.10), transparent 65%)', filter: 'blur(6px)', opacity: interpolate(Math.sin(t * 0.3 + i), [-1, 1], [0.3, 0.9]) }} />
        );
      })}
      <Grain />
      <AbsoluteFill style={{ background: 'radial-gradient(85% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 8;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <svg width="100%" height="100%">
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
