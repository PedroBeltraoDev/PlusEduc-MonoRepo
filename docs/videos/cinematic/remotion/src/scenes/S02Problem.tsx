import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { BrowserFrame } from '../components/Frames';
import { Chip, Enter, Reveal, SectionTag } from '../components/Kit';
import { cena, fala } from '../timeline';
import { C, FONT, FPS, MONO, SPRING, kf, sp } from '../theme';

// Fragmentos de informação escolar espalhados (planilhas, cadernos, bilhetes) — desenhados em CSS.
const Sheet: React.FC = () => {
  const rows = [['Aluno', 'B1', 'B2', 'B3', 'Faltas'], ['Ana L.', '7,5', '6,0', '?', '2'], ['Arthur L.', '4,0', '4,5', '3,5', '1'], ['Laura M.', '5,5', '4,5', '—', '3'],
    ['Eduardo V.', '6,5', '7,0', '6,0', '11'], ['Felipe C.', '8,0', '#REF!', '8,5', '0']];
  return (
    <div style={{ width: 430, background: '#F7F9FC', borderRadius: 10, overflow: 'hidden', fontFamily: FONT, fontSize: 17, color: '#1f2937', boxShadow: '0 30px 60px -20px rgba(0,0,0,0.6)' }}>
      <div style={{ background: '#1E7A46', color: '#fff', padding: '8px 14px', fontSize: 15, fontFamily: MONO }}>notas_6A_FINAL(3).xlsx</div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr 1fr 1fr', borderBottom: '1px solid #dde3ea', background: i === 0 ? '#E8EDF3' : undefined, fontWeight: i === 0 ? 700 : 400 }}>
          {r.map((v, j) => (
            <div key={j} style={{ padding: '7px 10px', borderRight: '1px solid #dde3ea', color: v === '#REF!' || (j > 0 && j < 4 && parseFloat(v.replace(',', '.')) < 5) ? '#DC2626' : undefined }}>{v}</div>
          ))}
        </div>
      ))}
    </div>
  );
};
const Notebook: React.FC = () => (
  <div style={{ width: 340, height: 250, background: 'repeating-linear-gradient(#FFFDF5 0 33px, #BFD3EE 33px 34px)', borderRadius: 8, padding: '18px 22px 0 56px', position: 'relative',
    fontFamily: 'Caladea, Georgia, serif', fontStyle: 'italic', fontSize: 24, color: '#1e3a8a', boxShadow: '0 30px 60px -20px rgba(0,0,0,0.6)' }}>
    <div style={{ position: 'absolute', left: 40, top: 0, bottom: 0, width: 2, background: '#F87171' }} />
    <div style={{ lineHeight: '34px' }}>Faltas — outubro</div>
    <div style={{ lineHeight: '34px' }}>Eduardo: IIII IIII I</div>
    <div style={{ lineHeight: '34px' }}>Laura: III</div>
    <div style={{ lineHeight: '34px' }}>Bruno: II  (atestado?)</div>
    <div style={{ lineHeight: '34px', color: '#9ca3af' }}>conferir com a planilha…</div>
  </div>
);
const Sticky: React.FC<{ text: string; color?: string; rot?: number }> = ({ text, color = '#FDE68A', rot = -4 }) => (
  <div style={{ width: 230, height: 190, background: color, padding: 22, fontFamily: 'Caladea, Georgia, serif', fontStyle: 'italic', fontSize: 25, lineHeight: 1.3, color: '#3f3f46',
    transform: `rotate(${rot}deg)`, boxShadow: '0 25px 45px -18px rgba(0,0,0,0.6)' }}>{text}</div>
);
const Message: React.FC = () => (
  <div style={{ width: 380, background: '#fff', borderRadius: 16, padding: 18, fontFamily: FONT, boxShadow: '0 30px 60px -20px rgba(0,0,0,0.6)' }}>
    <div style={{ fontSize: 15, color: '#6b7280', marginBottom: 8 }}>Mensagem · Responsável</div>
    <div style={{ background: '#E7F0FF', borderRadius: 12, padding: '12px 14px', fontSize: 19, color: '#111827', lineHeight: 1.35 }}>Professora, a Laura disse que não entende frações. Ela vai recuperar?</div>
    <div style={{ fontSize: 14, color: '#9ca3af', marginTop: 8, textAlign: 'right' }}>visto · sem resposta</div>
  </div>
);
const Report: React.FC = () => (
  <div style={{ width: 330, background: '#fff', borderRadius: 6, padding: 20, fontFamily: FONT, boxShadow: '0 30px 60px -20px rgba(0,0,0,0.6)' }}>
    <div style={{ fontWeight: 700, color: '#111827', fontSize: 19 }}>Boletim — 3º bimestre</div>
    <div style={{ fontSize: 14, color: '#9ca3af', marginBottom: 10 }}>impresso em 28/09 · desatualizado</div>
    {[['Matemática', '4,8'], ['Português', '6,2'], ['Ciências', '6,4']].map(([a, b]) => (
      <div key={a} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #e5e7eb', padding: '6px 0', fontSize: 18, color: '#374151' }}><span>{a}</span><b style={{ color: b < '6' ? '#DC2626' : '#111827' }}>{b}</b></div>
    ))}
  </div>
);
const Files: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    {['planilha_final.xlsx', 'planilha_final_v2.xlsx', 'planilha_final_v2_REVISADA.xlsx'].map((n) => (
      <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.92)', borderRadius: 10, padding: '10px 16px', fontFamily: MONO, fontSize: 17, color: '#1f2937', boxShadow: '0 20px 40px -18px rgba(0,0,0,0.6)' }}>
        <span style={{ width: 22, height: 26, background: '#1E7A46', borderRadius: 3 }} />{n}
      </div>
    ))}
  </div>
);

const FRAGS: { el: React.ReactNode; x: number; y: number; z: number; ry: number; rz: number }[] = [
  { el: <Sheet />, x: -560, y: -170, z: -120, ry: 18, rz: -3 },
  { el: <Notebook />, x: 470, y: -190, z: -260, ry: -20, rz: 4 },
  { el: <Sticky text="Prova bimestral: recuperar quem tirou < 5?" />, x: -120, y: -260, z: -420, ry: 6, rz: -5 },
  { el: <Message />, x: 520, y: 170, z: -60, ry: -16, rz: -2 },
  { el: <Report />, x: -520, y: 210, z: -320, ry: 14, rz: 3 },
  { el: <Files />, x: 60, y: 230, z: -540, ry: -4, rz: 1 },
  { el: <Sticky text="Conselho de classe 15/12 — levar as notas" color="#BFDBFE" rot={5} />, x: 900, y: -20, z: -700, ry: -24, rz: 0 },
  { el: <Sticky text="Quem faltou mais? (ver caderno)" color="#FBCFE8" rot={-7} />, x: -930, y: 20, z: -650, ry: 26, rz: 0 },
];

const STUDENTS = ['#4FC3F7', '#A78BFA', '#34D399', '#FBBF24', '#F87171', '#60A5FA'];

export const S02Problem: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = cena('c02');
  const F = (n: number, k = 0) => fala(c, n, k);
  const tSol = F(3) - 0.2; // "Foi para mudar isso..."
  // 1) cada aluno, um caminho
  const paths = sp(f, 0.4, SPRING.camera);
  const pathsOut = kf(f, [F(2) - 0.2, F(2) + 0.8], [1, 0]);
  // 2) o caos da informação espalhada
  const chaos = sp(f, F(2) - 0.4, SPRING.camera);
  const converge = sp(f, tSol, { stiffness: 70, damping: 18, mass: 1 });
  const fragsO = interpolate(converge, [0, 0.75, 1], [1, 0.6, 0], { extrapolateRight: 'clamp' });
  // 3) a solução: o PlusEduc surge da profundidade
  const sol = sp(f, tSol + 0.45, SPRING.camera);
  const burst = kf(f, [tSol + 0.25, tSol + 0.5, tSol + 1.4], [0, 0.8, 0]);

  return (
    <AbsoluteFill>
      <SectionTag n="01" title="O problema" out={tSol + 0.2} />
      {/* cada aluno aprende de uma forma diferente: trajetórias distintas */}
      <AbsoluteFill style={{ opacity: Math.min(1, paths) * pathsOut }}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          {STUDENTS.map((col, i) => {
            const y0 = 330 + i * 72;
            const amp = 40 + ((i * 37) % 70);
            const d = `M 420 ${y0} C 760 ${y0 - amp}, 980 ${y0 + amp * (i % 2 ? 1 : -1)}, 1500 ${430 + ((i * 53) % 260)}`;
            const len = Math.min(1, sp(f, 0.5 + i * 0.16, SPRING.camera));
            return (
              <g key={i}>
                <path d={d} stroke={col} strokeWidth={3} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - len} opacity={0.85} style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
                <circle cx={420} cy={y0} r={22} fill={`${col}33`} stroke={col} strokeWidth={2} opacity={len} />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>

      {/* fragmentos espalhados em profundidade (paralaxe) */}
      <AbsoluteFill style={{ perspective: 1300, opacity: Math.min(1, chaos) * fragsO }}>
        <AbsoluteFill style={{ transformStyle: 'preserve-3d', transform: `rotateY(${Math.sin(t * 0.25) * 4}deg) rotateX(${4 + Math.cos(t * 0.2) * 2}deg)` }}>
          {FRAGS.map((g, i) => {
            const k = Math.min(1, sp(f, F(2) - 0.4 + i * 0.12, SPRING.gentle));
            const drift = Math.sin(t * 0.4 + i) * 12;
            const x = g.x * (1 - converge);
            const y = g.y * (1 - converge) + drift;
            const z = g.z + (1 - k) * -500 + converge * -300;
            return (
              <div key={i} style={{ position: 'absolute', left: 960, top: 520, transformStyle: 'preserve-3d',
                transform: `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${g.ry * (1 - converge)}deg) rotateZ(${g.rz + converge * 30}deg) scale(${1 - converge * 0.6})`,
                opacity: k, filter: `saturate(0.55) brightness(${0.85 - (i % 3) * 0.06}) blur(${Math.max(0, -g.z - 300) / 160}px)` }}>
                {g.el}
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* rótulos do problema */}
      <AbsoluteFill style={{ opacity: fragsO }}>
        <div style={{ position: 'absolute', left: 96, bottom: 190, display: 'flex', gap: 14 }}>
          <Enter at={F(2, 0.15)}><Chip color={C.amber}>Notas em planilhas</Chip></Enter>
          <Enter at={F(2, 0.4)}><Chip color={C.amber}>Faltas em cadernos</Chip></Enter>
          <Enter at={F(2, 0.65)}><Chip color={C.red}>Sinais que chegam tarde</Chip></Enter>
        </div>
      </AbsoluteFill>

      {/* clarão de convergência */}
      <AbsoluteFill style={{ background: 'radial-gradient(22% 22% at 50% 48%, rgba(200,240,255,0.95), rgba(79,195,247,0.3) 45%, transparent 70%)', opacity: burst, mixBlendMode: 'screen' }} />

      {/* a solução */}
      <AbsoluteFill style={{ perspective: 1800, opacity: Math.min(1, sol * 1.4) }}>
        <div style={{ position: 'absolute', left: 960, top: 520, transform: `translate(-50%, -50%) translateZ(${(1 - sol) * -900}px) rotateX(${(1 - sol) * 22 + 7}deg) rotateY(${-6 + sol * 2}deg)` }}>
          <div style={{ position: 'relative', width: 1300, height: 777 }}>
            <BrowserFrame width={1300} url="PlusEduc · /dashboard" layers={[{ img: 'd02_dashboard', from: 0, cam: [{ t: 0, x: 960, y: 540, z: 1 }] }]} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center' }}>
          <Reveal text="A gestão pedagógica, num só lugar." at={F(3, 0.55)} size={50} weight={600} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
