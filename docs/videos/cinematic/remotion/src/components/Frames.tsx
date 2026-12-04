import React from 'react';
import { C, FONT } from '../theme';
import { ScreenView, type Layer } from './Screen';

const CHROME = 46;

/** Janela de navegador elegante (barra discreta, cantos arredondados, sombra profunda e brilho ciano por baixo). */
export const BrowserFrame: React.FC<{ width: number; layers: Layer[]; url: string; style?: React.CSSProperties; glow?: number }> = ({ width, layers, url, style, glow = 1 }) => {
  const vh = Math.round((width * 1080) / 1920);
  return (
    <div
      style={{
        position: 'absolute', width, height: vh + CHROME, borderRadius: 18, overflow: 'hidden',
        background: '#0D1733', border: '1px solid rgba(160,200,255,0.18)',
        boxShadow: `0 60px 120px -40px rgba(0,0,0,0.85), 0 30px 90px -30px rgba(79,195,247,${0.35 * glow}), inset 0 1px 0 rgba(255,255,255,0.08)`,
        ...style,
      }}
    >
      <div style={{ height: CHROME, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9, background: 'linear-gradient(#142250, #0E1A3E)' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.85 }} />
        ))}
        <div
          style={{
            marginLeft: 22, flex: 1, maxWidth: 560, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.07)',
            display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', color: C.mist, fontFamily: FONT, fontSize: 15, fontWeight: 500,
          }}
        >
          <svg width="12" height="14" viewBox="0 0 12 14"><rect x="1" y="6" width="10" height="7.5" rx="1.6" fill={C.cyan} opacity="0.85" /><path d="M3.2 6V4.2a2.8 2.8 0 0 1 5.6 0V6" stroke={C.cyan} strokeWidth="1.6" fill="none" opacity="0.85" /></svg>
          <span style={{ opacity: 0.9 }}>{url}</span>
        </div>
      </div>
      <div style={{ position: 'relative', width, height: vh }}>
        <ScreenView layers={layers} vw={width} vh={vh} />
      </div>
    </div>
  );
};

/** Celular (proporção do iPhone 390x844) com ilha dinâmica e bordas metálicas. */
export const PhoneFrame: React.FC<{ width: number; layers: Layer[]; style?: React.CSSProperties }> = ({ width, layers, style }) => {
  const bezel = Math.round(width * 0.035);
  const inner = width - bezel * 2;
  const ih = Math.round((inner * 844) / 390);
  const statusH = Math.round(inner * 0.12);
  return (
    <div
      style={{
        position: 'absolute', width, height: ih + bezel * 2, borderRadius: width * 0.16, padding: bezel,
        background: 'linear-gradient(145deg, #2A3557 0%, #0B1230 45%, #1A2448 100%)',
        boxShadow: '0 60px 110px -35px rgba(0,0,0,0.9), 0 25px 80px -30px rgba(79,195,247,0.4), inset 0 0 0 1.5px rgba(200,220,255,0.25)',
        ...style,
      }}
    >
      <div style={{ position: 'relative', width: inner, height: ih, borderRadius: width * 0.13, overflow: 'hidden', background: '#F9FAFB' }}>
        {/* barra de status do aparelho (a tela capturada começa logo abaixo dela) */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: statusH, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: `0 ${inner * 0.09}px`, fontFamily: FONT, fontWeight: 600, fontSize: inner * 0.04, color: '#0A2463' }}>
          <span>9:41</span>
          <span style={{ display: 'flex', gap: inner * 0.015, alignItems: 'center' }}>
            {[0.35, 0.55, 0.75, 1].map((h) => <span key={h} style={{ width: inner * 0.008, height: inner * 0.03 * h, background: '#0A2463', borderRadius: 1 }} />)}
            <span style={{ marginLeft: inner * 0.02, width: inner * 0.06, height: inner * 0.028, border: '1.5px solid #0A2463', borderRadius: 3, padding: 1 }}>
              <span style={{ display: 'block', width: '75%', height: '100%', background: '#0A2463', borderRadius: 1 }} />
            </span>
          </span>
        </div>
        <div style={{ position: 'absolute', left: 0, top: statusH, width: inner, height: ih - statusH }}>
          <ScreenView layers={layers} vw={inner} vh={ih - statusH} />
        </div>
        <div style={{ position: 'absolute', top: inner * 0.025, left: '50%', width: inner * 0.3, height: inner * 0.08, marginLeft: -inner * 0.15, borderRadius: 999, background: '#000' }} />
      </div>
    </div>
  );
};
