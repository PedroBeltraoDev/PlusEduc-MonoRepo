// Identidade visual do PlusEduc (cores do Logo.tsx e da interface) e a "física" do PlusEduc Ultra Motion
// (PlusEduc-UI/src/motion/profiles.ts, perfil Ultra), reaproveitadas no vídeo para manter a mesma linguagem de movimento.
import { Easing, interpolate, spring, type SpringConfig } from 'remotion';

export const FPS = 60;
export const W = 1920;
export const H = 1080;

export const C = {
  navy: '#0A2463',
  navyDeep: '#050F2C',
  ink: '#030817',
  blue: '#1E5AA8',
  cyan: '#4FC3F7',
  white: '#FFFFFF',
  mist: '#C9D8F2',
  slate: '#8EA3C8',
  green: '#34D399',
  amber: '#FBBF24',
  red: '#F87171',
  violet: '#A78BFA',
};

export const FONT = "'Inter', 'Inter Display', system-ui, sans-serif";
export const DISPLAY = "'Inter Display', 'Inter', system-ui, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, monospace";

// Molas do perfil Ultra (stiffness, damping, mass), convertidas para o spring() do Remotion.
const ultra = (stiffness: number, damping: number, mass: number): Partial<SpringConfig> => ({ stiffness, damping, mass });
export const SPRING = {
  enter: ultra(260, 26, 0.9),
  snappy: ultra(520, 32, 0.7),
  gentle: ultra(180, 24, 1),
  // versões mais lentas para movimentos de câmera "cinematográficos"
  camera: ultra(60, 22, 1.4),
  drift: ultra(30, 18, 1.6),
};

export const sec = (s: number) => Math.round(s * FPS);

/** Mola do Ultra Motion começando em `start` (segundos) — retorna 0..1 (pode ultrapassar levemente). */
export const sp = (frame: number, start: number, cfg: Partial<SpringConfig> = SPRING.enter, durationS?: number) =>
  spring({ frame: frame - sec(start), fps: FPS, config: cfg, durationInFrames: durationS ? sec(durationS) : undefined });

export const ease = Easing.bezier(0.65, 0, 0.35, 1); // mesma curva do livro desenhado na abertura do app
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

/** Interpolação por tempo (segundos) com curva suave e valores travados. */
export const tw = (frame: number, [a, b]: [number, number], [from, to]: [number, number], easing = ease) =>
  interpolate(frame, [sec(a), sec(b)], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** Keyframes por tempo (segundos). */
export const kf = (frame: number, times: number[], values: number[], easing = ease) =>
  interpolate(frame, times.map(sec), values, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export const glass = (alpha = 0.55): React.CSSProperties => ({
  background: `linear-gradient(160deg, rgba(30,90,168,${alpha * 0.32}) 0%, rgba(10,36,99,${alpha * 0.55}) 60%, rgba(5,15,44,${alpha * 0.7}) 100%)`,
  border: '1px solid rgba(160,200,255,0.16)',
  boxShadow: '0 30px 80px -30px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.08)',
  backdropFilter: 'blur(18px)',
});
