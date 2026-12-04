import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Icon, SectionTag } from '../components/Kit';
import { cena, fala } from '../timeline';
import { C, FONT, FPS, MONO, SPRING, kf, sp } from '../theme';

interface Node { id: string; x: number; y: number; w: number; icon: string; title: string; tech: string; role: string; at: number; color?: string; dashed?: boolean }

/** Arquitetura REAL (docs/ARQUITETURA.md): navegador → React/TS → API REST FastAPI → MongoDB; Gemini (opcional) e OpenCL. */
export const S03Architecture: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = cena('c03');
  const F = (n: number, k = 0) => fala(c, n, k);
  const NODES: Node[] = [
    { id: 'users', x: 235, y: 520, w: 270, icon: 'users', title: 'Usuários', tech: 'Professor · Aluno · Admin', role: 'navegador ou aplicativo desktop', at: F(1, 0.02) },
    { id: 'ui', x: 640, y: 520, w: 380, icon: 'monitor', title: 'Interface web', tech: 'React 18 + TypeScript', role: 'telas, rotas e sessão · Vite · Tailwind', at: F(1, 0.12) },
    { id: 'api', x: 1105, y: 520, w: 390, icon: 'server', title: 'API REST · FastAPI', tech: 'Python 3.12 · 100 rotas', role: 'regras de negócio · JWT e perfis · histórico', at: F(1, 0.5) },
    { id: 'db', x: 1600, y: 520, w: 330, icon: 'db', title: 'MongoDB', tech: 'banco de documentos', role: 'turmas, alunos, notas, atividades', at: F(2), color: C.green },
    { id: 'ai', x: 1600, y: 262, w: 330, icon: 'spark', title: 'Google Gemini', tech: 'IA generativa (opcional)', role: 'gera atividades; com alternativa', at: F(3, 0.02), color: C.violet, dashed: true },
    { id: 'cl', x: 1600, y: 778, w: 330, icon: 'chip', title: 'OpenCL', tech: 'GPU ou CPU compatível', role: 'estatísticas de notas em lote', at: F(3, 0.5), color: C.amber },
  ];
  const by = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const LINKS: { a: string; b: string; label: string; at: number; dashed?: boolean; color?: string }[] = [
    { a: 'users', b: 'ui', label: 'HTTPS', at: F(1, 0.1) },
    { a: 'ui', b: 'api', label: 'REST · JSON · JWT', at: F(1, 0.45) },
    { a: 'api', b: 'db', label: 'PyMongo', at: F(2) - 0.1, color: C.green },
    { a: 'api', b: 'ai', label: 'HTTPS · opcional', at: F(3) - 0.05, dashed: true, color: C.violet },
    { a: 'api', b: 'cl', label: 'kernel', at: F(3, 0.48), color: C.amber },
  ];
  const electron = sp(f, F(4) - 0.05, SPRING.gentle);
  const motionGlow = kf(f, [F(4, 0.45), F(4, 0.6), F(4, 1) + 0.5], [0, 1, 0.6]);
  // câmera: plano levemente inclinado que se aproxima do nó em foco
  const focusX = kf(f, [0, F(1, 0.5), F(2), F(3), F(4), F(4, 0.7)], [-50, 20, -70, -80, 20, 0]);
  const zoom = kf(f, [0, F(1, 0.5), F(4), F(4, 0.8)], [1.08, 1.0, 0.96, 0.98]);
  const rx = kf(f, [0, 25], [14, 6]);

  return (
    <AbsoluteFill>
      <SectionTag n="02" title="Arquitetura e tecnologias" />
      <AbsoluteFill style={{ perspective: 2000 }}>
        <AbsoluteFill style={{ transform: `translateX(${focusX}px) scale(${zoom}) rotateX(${rx}deg) rotateY(${Math.sin(t * 0.18) * 2}deg)`, transformOrigin: '50% 55%' }}>
          {/* Electron envolve interface + API */}
          <div style={{ position: 'absolute', left: 430, top: 335, width: 880, height: 370, borderRadius: 30, border: `2px dashed rgba(79,195,247,${0.55 * electron})`,
            background: `rgba(79,195,247,${0.04 * electron})`, opacity: Math.min(1, electron), transform: `scale(${1.04 - 0.04 * Math.min(1, electron)})` }}>
            <div style={{ position: 'absolute', left: 26, bottom: -22, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px', borderRadius: 999, background: C.navyDeep,
              border: '1px solid rgba(79,195,247,0.5)', fontFamily: FONT, fontSize: 20, fontWeight: 600, color: C.white }}>
              <Icon name="desktop" size={22} /> Electron <span style={{ color: C.slate, fontWeight: 500 }}>· aplicativo desktop que empacota interface e API</span>
            </div>
          </div>
          <svg width={1920} height={1080} style={{ position: 'absolute', overflow: 'visible' }}>
            {LINKS.map((l, i) => {
              const A = by[l.a];
              const B = by[l.b];
              const k = Math.min(1, sp(f, l.at, SPRING.camera));
              const ax = A.x + A.w / 2 - 6;
              const bx = B.x - B.w / 2 + 6;
              const ay = A.y;
              const by2 = B.y;
              const mx = (ax + bx) / 2;
              const d = `M ${ax} ${ay} C ${mx} ${ay}, ${mx} ${by2}, ${bx} ${by2}`;
              const col = l.color ?? C.cyan;
              const pk = ((t - l.at) * 0.55) % 1;
              return (
                <g key={i} opacity={k}>
                  <path d={d} stroke={col} strokeOpacity={0.35} strokeWidth={2} fill="none" strokeDasharray={l.dashed ? '8 8' : undefined} />
                  <path d={d} stroke={col} strokeWidth={2.5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
                  {t > l.at + 0.6 && [0, 0.33, 0.66].map((o) => {
                    const u = (pk + o + 1) % 1;
                    const v = 1 - u;
                    const px = v * v * v * ax + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * bx;
                    const py = v * v * v * ay + 3 * v * v * u * ay + 3 * v * u * u * by2 + u * u * u * by2;
                    const fade = Math.sin(Math.PI * u);
                    return <circle key={o} cx={px} cy={py} r={4.5} fill={col} opacity={fade} style={{ filter: `drop-shadow(0 0 6px ${col})` }} />;
                  })}
                </g>
              );
            })}
          </svg>
          {/* rótulos das ligações */}
          {LINKS.map((l, i) => {
            const A = by[l.a];
            const B = by[l.b];
            const k = Math.min(1, sp(f, l.at + 0.35, SPRING.enter));
            const x = (A.x + A.w / 2 + B.x - B.w / 2) / 2;
            const y = (A.y + B.y) / 2 + (A.y === B.y ? -30 : 0);
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: k, fontFamily: MONO, fontSize: 16, color: l.color ?? C.cyan,
                background: 'rgba(3,8,23,0.85)', padding: '4px 10px', borderRadius: 8, whiteSpace: 'nowrap', border: `1px solid ${(l.color ?? C.cyan)}44` }}>{l.label}</div>
            );
          })}
          {NODES.map((n) => {
            const k = sp(f, n.at, SPRING.enter);
            const kc = Math.min(1, k);
            const col = n.color ?? C.cyan;
            const active = interpolate(t, [n.at, n.at + 0.2, n.at + 2.4, n.at + 3.4], [0, 1, 1, 0.35], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            const isUi = n.id === 'ui';
            return (
              <div key={n.id} style={{ position: 'absolute', left: n.x - n.w / 2, top: n.y - 92, width: n.w, opacity: kc, transform: `translateY(${(1 - k) * 30}px) scale(${0.94 + 0.06 * k})`,
                filter: `blur(${(1 - kc) * 8}px)` }}>
                <div style={{ borderRadius: 22, padding: '22px 24px', background: 'linear-gradient(160deg, rgba(20,40,90,0.92), rgba(6,14,40,0.95))',
                  border: `1.5px ${n.dashed ? 'dashed' : 'solid'} ${col}${Math.round(40 + 160 * active).toString(16).padStart(2, '0')}`,
                  boxShadow: `0 30px 70px -30px rgba(0,0,0,0.8), 0 0 ${60 * active}px -10px ${col}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: `${col}1f`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${col}55` }}>
                      <Icon name={n.icon} size={28} color={col} />
                    </div>
                    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: C.white, letterSpacing: -0.3 }}>{n.title}</div>
                  </div>
                  <div style={{ fontFamily: MONO, fontSize: 18, color: col, marginTop: 14 }}>{n.tech}</div>
                  <div style={{ fontFamily: FONT, fontSize: 18, color: C.mist, marginTop: 6, lineHeight: 1.35 }}>{n.role}</div>
                  {isUi ? (
                    <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 12px', borderRadius: 999, fontFamily: FONT, fontSize: 16, fontWeight: 600,
                      color: C.white, background: `rgba(79,195,247,${0.1 + 0.25 * motionGlow})`, border: `1px solid rgba(79,195,247,${0.3 + 0.6 * motionGlow})`,
                      boxShadow: `0 0 ${30 * motionGlow}px rgba(79,195,247,0.6)`, opacity: Math.min(1, sp(f, F(4, 0.4), SPRING.snappy)) }}>
                      <Icon name="wave" size={18} /> Ultra Motion · animações fluidas
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
