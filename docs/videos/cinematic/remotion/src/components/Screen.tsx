import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { shot } from '../timeline';
import { C, FONT, FPS, SPRING, ease, sp } from '../theme';

/** Ponto de câmera: no instante t (s, relativo à cena), centraliza (x, y) da página (px CSS) com zoom z (1 = largura toda). */
export interface Cam { t: number; x: number; y: number; z: number }
export type Box = [number, number, number, number];
export interface Hl { t0: number; t1: number; box: Box | string; label?: string; side?: 'top' | 'bottom' | 'left' | 'right'; dim?: number; pad?: number }
export interface Layer { img: string; from: number; cam: Cam[]; hl?: Hl[] }

const camAt = (cams: Cam[], t: number): Cam => {
  if (t <= cams[0].t) return cams[0];
  for (let i = 1; i < cams.length; i++) {
    if (t <= cams[i].t) {
      const a = cams[i - 1];
      const b = cams[i];
      const k = ease((t - a.t) / Math.max(0.001, b.t - a.t));
      return { t, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
    }
  }
  return cams[cams.length - 1];
};

const placement = (img: string, cam: Cam, vw: number, vh: number) => {
  const s = shot(img);
  const scale = (vw / s.w) * cam.z;
  const pw = s.w * scale;
  const ph = s.h * scale;
  let tx = vw / 2 - cam.x * scale;
  let ty = vh / 2 - cam.y * scale;
  tx = pw <= vw ? (vw - pw) / 2 : Math.min(0, Math.max(vw - pw, tx));
  ty = ph <= vh ? 0 : Math.min(0, Math.max(vh - ph, ty));
  return { scale, tx, ty, s };
};

/** Tela real com câmera (pan/zoom suaves), troca de capturas por dissolução e destaques sincronizados. */
export const ScreenView: React.FC<{ layers: Layer[]; vw: number; vh: number; radius?: number }> = ({ layers, vw, vh, radius = 0 }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const active = layers.filter((l) => t >= l.from - 0.01);
  const visible = active.length ? active.slice(-2) : [layers[0]];
  const top = visible[visible.length - 1];
  const topCam = camAt(top.cam, t);
  const topPl = placement(top.img, topCam, vw, vh);

  return (
    <div style={{ position: 'absolute', inset: 0, width: vw, height: vh, overflow: 'hidden', borderRadius: radius, background: '#F3F5F9' }}>
      {visible.map((l) => {
        const cam = camAt(l.cam, t);
        const { scale, tx, ty, s } = placement(l.img, cam, vw, vh);
        const isTop = l === top && layers.indexOf(l) > 0;
        const k = isTop ? interpolate(t, [l.from, l.from + 0.45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease }) : 1;
        return (
          <div key={l.img + l.from} style={{ position: 'absolute', inset: 0, opacity: k, transform: `scale(${1.015 - 0.015 * k})`, transformOrigin: '50% 50%' }}>
            <Img
              src={staticFile(`telas/${l.img}.webp`)}
              style={{ position: 'absolute', left: 0, top: 0, width: s.w, height: s.h, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}
            />
          </div>
        );
      })}
      {(top.hl ?? []).map((h, i) => (
        <Highlight key={i} h={h} img={top.img} t={t} pl={topPl} vw={vw} vh={vh} />
      ))}
    </div>
  );
};

const Highlight: React.FC<{ h: Hl; img: string; t: number; pl: ReturnType<typeof placement>; vw: number; vh: number }> = ({ h, img, t, pl, vw, vh }) => {
  const frame = useCurrentFrame();
  if (t < h.t0 - 0.05 || t > h.t1 + 0.6) return null;
  const box = typeof h.box === 'string' ? pl.s.marks[h.box] : h.box;
  if (!box) return null;
  const inK = sp(frame, h.t0, SPRING.snappy);
  const outK = interpolate(t, [h.t1, h.t1 + 0.45], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const k = Math.min(1, inK) * outK;
  const pad = h.pad ?? 10;
  const x = pl.tx + (box[0] - pad) * pl.scale;
  const y = pl.ty + (box[1] - pad) * pl.scale;
  const w = (box[2] + pad * 2) * pl.scale;
  const hh = (box[3] + pad * 2) * pl.scale;
  const grow = 1 + (1 - Math.min(1, inK)) * 0.06;
  const dim = (h.dim ?? 0.42) * k;
  const side = h.side ?? (y > 90 ? 'top' : 'bottom');
  const labelStyle: React.CSSProperties =
    side === 'top' ? { left: x, top: y - 54 } : side === 'bottom' ? { left: x, top: y + hh + 14 } : side === 'left' ? { left: x - 18, top: y, transform: 'translateX(-100%)' } : { left: x + w + 18, top: y };
  void img;
  return (
    <>
      <svg width={vw} height={vh} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <defs>
          <mask id={`m${h.t0}-${box[0]}`}>
            <rect width={vw} height={vh} fill="white" />
            <rect x={x} y={y} width={w} height={hh} rx={14} fill="black" />
          </mask>
        </defs>
        <rect width={vw} height={vh} fill={`rgba(3,8,23,${dim})`} mask={`url(#m${h.t0}-${box[0]})`} />
      </svg>
      <div
        style={{
          position: 'absolute', left: x, top: y, width: w, height: hh, borderRadius: 14,
          border: `2.5px solid ${C.cyan}`, opacity: k, transform: `scale(${grow})`, transformOrigin: '50% 50%',
          boxShadow: `0 0 0 6px rgba(79,195,247,${0.14 * k}), 0 0 38px rgba(79,195,247,${0.55 * k})`,
        }}
      />
      {h.label ? (
        <div
          style={{
            position: 'absolute', ...labelStyle, opacity: k, whiteSpace: 'nowrap',
            padding: '10px 18px 10px 14px', borderRadius: 999, fontFamily: FONT, fontWeight: 600, fontSize: 22, color: C.white,
            background: 'linear-gradient(135deg, rgba(10,36,99,0.96), rgba(30,90,168,0.94))', border: '1px solid rgba(79,195,247,0.55)',
            boxShadow: '0 12px 30px -10px rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', gap: 10,
            translate: `0 ${(1 - Math.min(1, inK)) * 10}px`,
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 5, background: C.cyan, boxShadow: `0 0 12px ${C.cyan}` }} />
          {h.label}
        </div>
      ) : null}
    </>
  );
};
