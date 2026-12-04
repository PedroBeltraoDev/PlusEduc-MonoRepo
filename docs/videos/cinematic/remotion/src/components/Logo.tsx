import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SPRING, sec, sp, tw } from '../theme';

/**
 * O logo ORIGINAL do PlusEduc (PlusEduc-UI/src/app/components/Logo.tsx), montado por partes como na abertura
 * cinematográfica do app: órbitas, engrenagens externas, engrenagem central, livro desenhado, páginas e centro.
 * `at` = instante (s) em que a montagem começa; `speed` estica o tempo para a escala de cinema.
 */
export const LogoMark: React.FC<{ size: number; at?: number; speed?: number; spin?: number }> = ({ size, at = 0, speed = 1.6, spin = 0 }) => {
  const f = useCurrentFrame();
  const s = speed;
  const orb = sp(f, at + 0.05 * s, SPRING.gentle);
  const outer = sp(f, at + 0.18 * s, SPRING.gentle);
  const gear = sp(f, at + 0.12 * s, SPRING.enter);
  const book = tw(f, [at + 0.35 * s, at + 0.9 * s], [0, 1]);
  const pages = tw(f, [at + 0.75 * s, at + 1.05 * s], [0, 1]);
  const center = sp(f, at + 0.6 * s, SPRING.snappy);
  const rot = (f - sec(at)) / 60;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <g style={{ transformOrigin: '60px 60px', transform: `rotate(${(1 - orb) * -40 + rot * 4 * spin}deg) scale(${0.6 + 0.4 * orb})`, opacity: Math.min(1, orb) }}>
        <circle cx="60" cy="60" r="55" stroke="#4FC3F7" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.55" fill="none" />
        <circle cx="60" cy="60" r="45" stroke="#1E5AA8" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" fill="none" />
      </g>
      <g style={{ transformOrigin: '60px 60px', transform: `rotate(${(1 - outer) * 30 - rot * 2 * spin}deg) scale(${0.85 + 0.15 * outer})`, opacity: Math.min(1, outer) }}>
        <path d="M60 15 L62 20 L67 18 L65 23 L70 23 L67 28 L70 33 L65 33 L67 38 L62 36 L60 41 L58 36 L53 38 L55 33 L50 33 L53 28 L50 23 L55 23 L53 18 L58 20 Z" fill="#4FC3F7" opacity="0.28" />
        <path d="M15 60 L20 62 L18 67 L23 65 L23 70 L28 67 L33 70 L33 65 L38 67 L36 62 L41 60 L36 58 L38 53 L33 55 L33 50 L28 53 L23 50 L23 55 L18 53 L20 58 Z" fill="#4FC3F7" opacity="0.28" />
        <path d="M60 105 L58 100 L53 102 L55 97 L50 97 L53 92 L50 87 L55 87 L53 82 L58 84 L60 79 L62 84 L67 82 L65 87 L70 87 L67 92 L70 97 L65 97 L67 102 L62 100 Z" fill="#4FC3F7" opacity="0.28" />
        <path d="M105 60 L100 58 L102 53 L97 55 L97 50 L92 53 L87 50 L87 55 L82 53 L84 58 L79 60 L84 62 L82 67 L87 65 L87 70 L92 67 L97 70 L97 65 L102 67 L100 62 Z" fill="#4FC3F7" opacity="0.28" />
      </g>
      <g style={{ transformOrigin: '60px 60px', transform: `scale(${0.4 + 0.6 * gear})`, opacity: Math.min(1, gear * 1.3) }}>
        <circle cx="60" cy="60" r="38" fill="#1E5AA8" />
        <rect x="57" y="20" width="6" height="8" fill="#1E5AA8" rx="1" />
        <rect x="57" y="92" width="6" height="8" fill="#1E5AA8" rx="1" />
        <rect x="20" y="57" width="8" height="6" fill="#1E5AA8" rx="1" />
        <rect x="92" y="57" width="8" height="6" fill="#1E5AA8" rx="1" />
        <rect x="30" y="30" width="7" height="7" fill="#1E5AA8" rx="1" transform="rotate(45 33.5 33.5)" />
        <rect x="83" y="30" width="7" height="7" fill="#1E5AA8" rx="1" transform="rotate(-45 86.5 33.5)" />
        <rect x="30" y="83" width="7" height="7" fill="#1E5AA8" rx="1" transform="rotate(-45 33.5 86.5)" />
        <rect x="83" y="83" width="7" height="7" fill="#1E5AA8" rx="1" transform="rotate(45 86.5 86.5)" />
        <ellipse cx="60" cy="60" rx="28" ry="28" fill="white" />
      </g>
      <path
        d="M60 45 L60 75 M60 45 L45 48 L45 78 L60 75 M60 45 L75 48 L75 78 L60 75"
        stroke="#0A2463" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - book} opacity={book > 0 ? 1 : 0}
      />
      <g opacity={pages}>
        <path d="M50 52 L50 72 M54 53 L54 73" stroke="#1E5AA8" strokeWidth="1" opacity="0.4" />
        <path d="M70 52 L70 72 M66 53 L66 73" stroke="#1E5AA8" strokeWidth="1" opacity="0.4" />
      </g>
      <circle cx="60" cy="60" r="5" fill="#0A2463" style={{ transformOrigin: '60px 60px', transform: `scale(${Math.max(0, center)})` }} />
    </svg>
  );
};

/** Disco claro com o logo (como na abertura do app) e brilho ciano. */
export const LogoDisc: React.FC<{ size: number; at?: number; speed?: number; spin?: number }> = ({ size, at = 0, speed, spin }) => {
  const f = useCurrentFrame();
  const k = sp(f, at, SPRING.enter);
  return (
    <div
      style={{
        width: size, height: size, borderRadius: '50%', background: 'rgba(255,255,255,0.96)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 30px 90px -20px rgba(79,195,247,${0.65 * Math.min(1, k)}), 0 0 0 1px rgba(255,255,255,0.4)`,
        transform: `scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.5), filter: `blur(${(1 - Math.min(1, k)) * 8}px)`,
      }}
    >
      <LogoMark size={size * 0.8} at={at} speed={speed} spin={spin} />
    </div>
  );
};
