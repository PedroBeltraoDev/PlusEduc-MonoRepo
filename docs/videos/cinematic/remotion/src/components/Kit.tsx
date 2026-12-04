import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, DISPLAY, FONT, FPS, MONO, SPRING, glass, sp, tw } from '../theme';

/** Rótulo da seção, no canto superior esquerdo: número + título, com linha que se desenha. */
export const SectionTag: React.FC<{ n: string; title: string; at?: number; out?: number }> = ({ n, title, at = 0.25, out }) => {
  const f = useCurrentFrame();
  const k = Math.min(1, sp(f, at, SPRING.enter));
  const o = out ? tw(f, [out - 0.4, out], [1, 0]) : 1;
  return (
    <div style={{ position: 'absolute', left: 96, top: 72, display: 'flex', alignItems: 'center', gap: 18, opacity: k * o, fontFamily: FONT }}>
      <span style={{ fontFamily: MONO, fontSize: 20, color: C.cyan, letterSpacing: 2, fontWeight: 500 }}>{n}</span>
      <span style={{ width: 56 * k, height: 1.5, background: `linear-gradient(90deg, ${C.cyan}, transparent)` }} />
      <span style={{ fontSize: 21, color: C.mist, fontWeight: 500, letterSpacing: 3.2, textTransform: 'uppercase', translate: `${(1 - k) * -14}px 0` }}>{title}</span>
    </div>
  );
};

/** Texto que surge palavra por palavra, subindo por trás de uma máscara (como o título na abertura do app). */
export const Reveal: React.FC<{ text: string; at: number; size?: number; weight?: number; color?: string; stagger?: number; style?: React.CSSProperties; font?: string; out?: number; lineHeight?: number }> = ({
  text, at, size = 64, weight = 700, color = C.white, stagger = 0.045, style, font = DISPLAY, out, lineHeight = 1.12,
}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const o = out !== undefined ? tw(f, [out - 0.35, out], [1, 0]) : 1;
  return (
    <div style={{ fontFamily: font, fontSize: size, fontWeight: weight, color, lineHeight, letterSpacing: size > 50 ? -1.2 : -0.3, opacity: o, ...style }}>
      {words.map((w, i) => {
        const k = sp(f, at + i * stagger, SPRING.snappy);
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - Math.min(1, k)) * 105}%)`, opacity: Math.min(1, k * 1.4) }}>
              {w}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Fade + subida curta + desfoque de profundidade (o "enter" do Ultra Motion). */
export const Enter: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number; out?: number; blur?: boolean; cfg?: typeof SPRING.enter }> = ({
  at, children, style, dist = 18, out, blur = true, cfg = SPRING.enter,
}) => {
  const f = useCurrentFrame();
  const k = sp(f, at, cfg);
  const kc = Math.min(1, k);
  const o = out !== undefined ? tw(f, [out - 0.35, out], [1, 0]) : 1;
  return (
    <div style={{ opacity: kc * o, transform: `translateY(${(1 - k) * dist}px) scale(${0.985 + 0.015 * k})`, filter: blur ? `blur(${(1 - kc) * 8}px)` : undefined, ...style }}>
      {children}
    </div>
  );
};

/** Número que conta até o valor (curta duração, como os contadores do dashboard). */
export const Counter: React.FC<{ to: number; at: number; dur?: number; decimals?: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> = ({
  to, at, dur = 1.2, decimals = 0, prefix = '', suffix = '', style,
}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at * FPS, (at + dur) * FPS], [0, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3) });
  const txt = v.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{prefix}{txt}{suffix}</span>;
};

export const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; alpha?: number; radius?: number }> = ({ children, style, alpha = 0.6, radius = 22 }) => (
  <div style={{ ...glass(alpha), borderRadius: radius, ...style }}>{children}</div>
);

export const Chip: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.cyan, style }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999, fontFamily: FONT, fontSize: 20, fontWeight: 600, color: C.white,
    background: `${color}22`, border: `1px solid ${color}66`, ...style }}>
    <span style={{ width: 8, height: 8, borderRadius: 4, background: color, boxShadow: `0 0 10px ${color}` }} />
    {children}
  </span>
);

/** Ícones simples em traço (desenhados aqui, sem bibliotecas externas). */
export const Icon: React.FC<{ name: string; size?: number; color?: string; stroke?: number }> = ({ name, size = 28, color = C.cyan, stroke = 2 }) => {
  const p = { fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const d: Record<string, React.ReactNode> = {
    users: <><circle cx="9" cy="8" r="3.2" {...p} /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" {...p} /><circle cx="17.5" cy="9" r="2.5" {...p} /><path d="M16 14.2c2.8.3 5 2.6 5 5.8" {...p} /></>,
    monitor: <><rect x="3" y="4" width="18" height="12" rx="2" {...p} /><path d="M8 20h8M12 16v4" {...p} /></>,
    server: <><rect x="4" y="3.5" width="16" height="7" rx="2" {...p} /><rect x="4" y="13.5" width="16" height="7" rx="2" {...p} /><path d="M8 7h.01M8 17h.01" {...p} /></>,
    db: <><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" {...p} /><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" {...p} /></>,
    spark: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" {...p} /><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" {...p} /></>,
    chip: <><rect x="6" y="6" width="12" height="12" rx="2" {...p} /><rect x="9.5" y="9.5" width="5" height="5" {...p} /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" {...p} /></>,
    desktop: <><rect x="2.5" y="4" width="19" height="13" rx="2" {...p} /><path d="M2.5 13.5h19M9 21h6" {...p} /></>,
    wave: <><path d="M3 12c2.5-5 5-5 7.5 0s5 5 7.5 0" {...p} /><path d="M3 17c2.5-3 5-3 7.5 0s5 3 7.5 0" {...p} opacity={0.5} /></>,
    shield: <><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z" {...p} /><path d="M8.8 12.2l2.2 2.2 4.4-4.6" {...p} /></>,
    file: <><path d="M6 3h8l4 4v14H6z" {...p} /><path d="M14 3v4h4" {...p} /></>,
    check: <><circle cx="12" cy="12" r="9" {...p} /><path d="M8 12.5l2.7 2.7L16.5 9" {...p} /></>,
    clock: <><circle cx="12" cy="12" r="9" {...p} /><path d="M12 7v5l3.5 2" {...p} /></>,
    send: <><path d="M21 3L10 14" {...p} /><path d="M21 3l-7 18-4-7-7-4z" {...p} /></>,
    phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.2" {...p} /><path d="M11 18.5h2" {...p} /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" {...p} /></>,
    lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" {...p} /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" {...p} /></>,
    history: <><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" {...p} /><path d="M3 4v4h4M12 8v4l3 2" {...p} /></>,
    brain: <><path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 2.5V4.5zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 2.5V4.5z" {...p} /></>,
    gauge: <><path d="M4 16a8 8 0 1 1 16 0" {...p} /><path d="M12 16l4-5" {...p} /></>,
    layers: <><path d="M12 3l9 5-9 5-9-5z" {...p} /><path d="M3 13l9 5 9-5" {...p} /></>,
    test: <><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" {...p} /></>,
    target: <><circle cx="12" cy="12" r="9" {...p} /><circle cx="12" cy="12" r="5" {...p} /><circle cx="12" cy="12" r="1.2" {...p} /></>,
    route: <><circle cx="6" cy="18" r="2.5" {...p} /><circle cx="18" cy="6" r="2.5" {...p} /><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" {...p} /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24">{d[name] ?? null}</svg>;
};

export const mono: React.CSSProperties = { fontFamily: MONO };
export const body: React.CSSProperties = { fontFamily: FONT, color: C.mist };
