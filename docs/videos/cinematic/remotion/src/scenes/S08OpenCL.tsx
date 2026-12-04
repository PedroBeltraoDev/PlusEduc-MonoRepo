import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Enter, Icon, Reveal, SectionTag } from '../components/Kit';
import { cena, fala } from '../timeline';
import { C, DISPLAY, FONT, FPS, MONO, SPRING, sp, tw } from '../theme';

/**
 * OpenCL no PlusEduc (PlusEduc-BE-Python/app/compute/grade_stats.cl): redução segmentada, um work-group por grupo
 * (aluno ou disciplina). Números EXCLUSIVAMENTE de docs/sprint-08/resultados/benchmark_opencl.txt (GPU Radeon RX 580,
 * conforme docs/MANUAL_TECNICO.md). CUDA não é usado.
 */
const BENCH = [
  { n: '1 mil', py: 0.63, cl: 2.8, r: '0,23×' },
  { n: '10 mil', py: 6.35, cl: 11.4, r: '0,56×' },
  { n: '100 mil', py: 104.46, cl: 101.61, r: '1,03×' },
  { n: '1 milhão', py: 1345.87, cl: 1111.07, r: '1,21×' },
];
const fmt = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const KERNEL: { txt: string; key?: 'loop' | 'red' | 'out' }[] = [
  { txt: '__kernel void grade_stats(' },
  { txt: '    __global const double *values, …' },
  { txt: '    __global const int *offsets, …)' },
  { txt: '{' },
  { txt: '  const int begin = offsets[group];', key: 'loop' },
  { txt: '  const int end = offsets[group + 1];', key: 'loop' },
  { txt: '  for (int i = begin + lid; i < end; i += lsize)', key: 'loop' },
  { txt: '      sum += values[i];  …', key: 'loop' },
  { txt: '  barrier(CLK_LOCAL_MEM_FENCE);', key: 'red' },
  { txt: '  for (int stride = lsize / 2; stride > 0; stride >>= 1)', key: 'red' },
  { txt: '      l_sum[lid] += l_sum[lid + stride];', key: 'red' },
  { txt: '  if (lid == 0) out_sum[group] = l_sum[0];', key: 'out' },
  { txt: '}' },
];

// segmentos (CSR): cada cor é um aluno; cada work-group reduz um segmento
const SEGS = [9, 7, 11, 8];
const SEG_COL = [C.cyan, C.violet, C.green, C.amber];

export const S08OpenCL: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = cena('c08');
  const F = (n: number, k = 0) => fala(c, n, k);

  const p1 = 1 - tw(f, [F(2) - 0.4, F(2) + 0.1], [0, 1]);
  const p2 = Math.min(1, sp(f, F(2) - 0.2, SPRING.enter)) * (1 - tw(f, [F(4) - 0.4, F(4) + 0.1], [0, 1]));
  const p4 = Math.min(1, sp(f, F(4) - 0.2, SPRING.enter));

  // fase 1: grade de núcleos acendendo em ondas
  const cores = [];
  const COLS = 24;
  const ROWS = 10;
  for (let r = 0; r < ROWS; r++) {
    for (let q = 0; q < COLS; q++) {
      const d = Math.hypot(q - COLS / 2, (r - ROWS / 2) * 1.6);
      const wave = 0.5 + 0.5 * Math.sin(t * 4 - d * 0.6);
      const on = Math.min(1, sp(f, F(1, 0.3) + d * 0.025, SPRING.gentle));
      cores.push(<div key={`${r}-${q}`} style={{ width: 22, height: 22, borderRadius: 5, background: `rgba(79,195,247,${0.08 + 0.75 * on * wave})`, boxShadow: on * wave > 0.6 ? '0 0 12px rgba(79,195,247,0.7)' : undefined }} />);
    }
  }

  // fase 2: redução segmentada
  const loopK = Math.min(1, sp(f, F(2, 0.3), SPRING.gentle));
  const redK = tw(f, [F(2, 0.55), F(2, 0.9)], [0, 1]);
  const keyOn = { loop: F(2, 0.3), red: F(2, 0.55), out: F(2, 0.88) };
  let cell = 0;

  // fase 3: decisão
  const decK = Math.min(1, sp(f, F(3) - 0.1, SPRING.enter));

  // fase 4: gráfico (escala logarítmica: 1 ms a 2000 ms)
  const logY = (ms: number) => (Math.log10(ms) + 0.5) / (Math.log10(2000) + 0.5);
  const CH = 420;

  return (
    <AbsoluteFill>
      <SectionTag n="07" title="OpenCL · processamento paralelo" />

      {/* 1 — o que é */}
      <AbsoluteFill style={{ opacity: p1 }}>
        <div style={{ position: 'absolute', left: 110, top: 300, width: 700 }}>
          <Reveal text="OpenCL" at={F(1) - 0.1} size={110} />
          <Enter at={F(1, 0.15)}>
            <div style={{ fontFamily: FONT, fontSize: 32, color: C.mist, lineHeight: 1.4, marginTop: 18 }}>padrão aberto para executar <b style={{ color: C.white }}>o mesmo cálculo</b> em muitos núcleos <b style={{ color: C.cyan }}>ao mesmo tempo</b></div>
          </Enter>
          <div style={{ display: 'flex', gap: 16, marginTop: 34 }}>
            <Enter at={F(1, 0.55)}><span style={chipStyle(C.cyan)}><Icon name="chip" size={24} /> GPU</span></Enter>
            <Enter at={F(1, 0.68)}><span style={chipStyle(C.cyan)}><Icon name="server" size={24} /> CPU compatível</span></Enter>
            <Enter at={F(1, 0.8)}><span style={chipStyle(C.slate)}>sem CUDA · padrão Khronos</span></Enter>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 900, top: 290, display: 'grid', gridTemplateColumns: `repeat(${COLS}, 22px)`, gap: 9, transform: 'perspective(1400px) rotateY(-16deg) rotateX(8deg)' }}>{cores}</div>
      </AbsoluteFill>

      {/* 2 — o kernel do PlusEduc */}
      <AbsoluteFill style={{ opacity: p2 }}>
        <div style={{ position: 'absolute', left: 110, top: 200, width: 900 }}>
          <div style={{ fontFamily: FONT, fontSize: 22, color: C.mist, marginBottom: 18 }}>Notas ordenadas por aluno · <span style={{ fontFamily: MONO, color: C.cyan }}>offsets</span> delimitam cada segmento (formato CSR)</div>
          {/* registros */}
          <div style={{ display: 'flex', gap: 14 }}>
            {SEGS.map((n, s) => (
              <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {Array.from({ length: n }).map((_, i) => {
                    const idx = cell++;
                    const k = Math.min(1, sp(f, F(2) + idx * 0.018, SPRING.snappy));
                    const lane = i % 4; // work-item (lsize = 4 neste desenho)
                    const pulse = loopK > 0.5 ? 0.5 + 0.5 * Math.sin(t * 6 - lane * 1.4) : 0;
                    return <div key={i} style={{ width: 18, height: 44, borderRadius: 4, background: SEG_COL[s], opacity: k * (0.45 + 0.55 * pulse * (1 - redK) + 0.2 * redK), transform: `translateY(${(1 - k) * 20}px)` }} />;
                  })}
                </div>
                {/* work-group: work-items e redução em árvore */}
                <svg width={n * 22} height={150} style={{ overflow: 'visible', opacity: loopK }}>
                  {[0, 1, 2, 3].map((w) => {
                    const x = (n * 22) * (w + 0.5) / 4;
                    const lvl1 = (Math.floor(w / 2) + 0.5) * (n * 22) / 2;
                    const mid = (n * 22) / 2;
                    const a = Math.min(1, redK * 3);
                    const b = Math.min(1, Math.max(0, redK * 3 - 1));
                    const cK = Math.min(1, Math.max(0, redK * 3 - 2));
                    return (
                      <g key={w}>
                        <circle cx={x} cy={14} r={7} fill={SEG_COL[s]} />
                        <line x1={x} y1={21} x2={x + (lvl1 - x) * a} y2={21 + 44 * a} stroke={SEG_COL[s]} strokeWidth={2} />
                        {w % 2 === 0 ? <line x1={lvl1} y1={66} x2={lvl1 + (mid - lvl1) * b} y2={66 + 40 * b} stroke={SEG_COL[s]} strokeWidth={2} /> : null}
                        {w === 0 ? <circle cx={mid} cy={118} r={11 * cK} fill={SEG_COL[s]} style={{ filter: `drop-shadow(0 0 10px ${SEG_COL[s]})` }} /> : null}
                      </g>
                    );
                  })}
                </svg>
                <div style={{ fontFamily: MONO, fontSize: 16, color: SEG_COL[s], opacity: Math.min(1, sp(f, keyOn.out, SPRING.snappy)) }}>aluno {s + 1}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 22, marginTop: 26, fontFamily: FONT, fontSize: 19, color: C.mist }}>
            <span style={{ opacity: loopK }}>● cada grupo de trabalho soma as notas de um aluno, em fatias intercaladas</span>
            <span style={{ opacity: Math.min(1, redK * 2) }}>● soma em árvore na memória local → média e frequência</span>
          </div>
        </div>
        {/* trecho real do kernel */}
        <div style={{ position: 'absolute', left: 1070, top: 200, width: 740, borderRadius: 18, overflow: 'hidden', background: 'rgba(5,12,32,0.95)', border: '1px solid rgba(160,200,255,0.18)' }}>
          <div style={{ padding: '10px 18px', fontFamily: MONO, fontSize: 15, color: C.slate, background: 'rgba(255,255,255,0.04)' }}>app/compute/grade_stats.cl (trecho)</div>
          <div style={{ padding: '12px 0' }}>
            {KERNEL.map((l, i) => {
              const k = Math.min(1, sp(f, F(2) + 0.1 + i * 0.05, SPRING.snappy));
              const hk = l.key ? Math.min(1, sp(f, keyOn[l.key], SPRING.snappy)) * (l.key === 'loop' ? 1 - 0.7 * Math.min(1, redK * 2) : 1) : 0;
              return (
                <div key={i} style={{ padding: '2px 18px', fontFamily: MONO, fontSize: 17.5, whiteSpace: 'pre', color: hk > 0.3 ? C.white : '#8FA6CF', opacity: k,
                  background: `rgba(79,195,247,${0.12 * hk})`, borderLeft: `3px solid rgba(79,195,247,${hk})` }}>{l.txt}</div>
              );
            })}
          </div>
        </div>

        {/* 3 — decisão OpenCL × Python */}
        <div style={{ position: 'absolute', left: 1070, top: 700, width: 740, opacity: decK, transform: `translateY(${(1 - decK) * 24}px)` }}>
          <div style={{ borderRadius: 18, padding: '16px 22px', background: 'rgba(8,18,48,0.92)', border: '1px solid rgba(79,195,247,0.35)' }}>
            <div style={{ fontFamily: FONT, fontSize: 21, color: C.white, fontWeight: 600 }}>≥ 50.000 registros <span style={{ color: C.slate, fontWeight: 400 }}>e</span> dispositivo disponível?</div>
            <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
              <span style={{ ...chipStyle(C.amber), fontSize: 18 }}>sim → kernel OpenCL</span>
              <span style={{ ...chipStyle(C.green), fontSize: 18, boxShadow: `0 0 ${30 * Math.min(1, sp(f, F(3, 0.3), SPRING.snappy))}px -6px ${C.green}` }}>não, ou falha → Python, mesmo resultado</span>
            </div>
            <div style={{ fontFamily: MONO, fontSize: 15, color: C.slate, marginTop: 10 }}>OPENCL_MIN_RECORDS = 50000</div>
          </div>
        </div>
      </AbsoluteFill>

      {/* 4 — benchmark real */}
      <AbsoluteFill style={{ opacity: p4 }}>
        <div style={{ position: 'absolute', left: 110, top: 190 }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, color: C.white, letterSpacing: -0.8 }}>Benchmark medido · Sprint 08</div>
          <div style={{ fontFamily: FONT, fontSize: 21, color: C.mist, marginTop: 6 }}>tempo do recálculo em ms (escala logarítmica) · GPU Radeon RX 580 · menor é melhor</div>
        </div>
        <div style={{ position: 'absolute', left: 140, top: 330, width: 1100, height: CH }}>
          {[1, 10, 100, 1000].map((g) => (
            <div key={g} style={{ position: 'absolute', left: 0, right: 0, top: CH - logY(g) * CH, borderTop: '1px dashed rgba(142,163,200,0.2)' }}>
              <span style={{ position: 'absolute', left: -6, top: -12, transform: 'translateX(-100%)', fontFamily: MONO, fontSize: 15, color: C.slate }}>{g.toLocaleString('pt-BR')}</span>
            </div>
          ))}
          {BENCH.map((b, i) => {
            const k = tw(f, [F(4) + i * 0.18, F(4) + i * 0.18 + 0.9], [0, 1]);
            const x = 60 + i * 265;
            const hi = i === 3;
            return (
              <div key={b.n}>
                {[{ v: b.py, col: '#64748B', lab: 'Python' }, { v: b.cl, col: C.amber, lab: 'OpenCL' }].map((bar, j) => {
                  const h = logY(bar.v) * CH * k;
                  return (
                    <div key={j} style={{ position: 'absolute', left: x + j * 82, bottom: 0, width: 70, height: h, borderRadius: '10px 10px 2px 2px', background: bar.col,
                      boxShadow: hi && j === 1 ? `0 0 40px -6px ${C.amber}` : undefined }}>
                      <div style={{ position: 'absolute', top: -30, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 15, color: C.mist, opacity: k }}>{fmt(bar.v)}</div>
                    </div>
                  );
                })}
                <div style={{ position: 'absolute', left: x - 10, top: CH + 14, width: 172, textAlign: 'center', fontFamily: FONT, fontSize: 20, color: C.white, fontWeight: 600 }}>{b.n}</div>
                <div style={{ position: 'absolute', left: x - 10, top: CH + 44, width: 172, textAlign: 'center', fontFamily: MONO, fontSize: hi ? 26 : 19, fontWeight: hi ? 700 : 500,
                  color: hi ? C.amber : C.slate, opacity: k }}>{b.r}</div>
              </div>
            );
          })}
          <div style={{ position: 'absolute', right: 0, top: -6, display: 'flex', gap: 20, fontFamily: FONT, fontSize: 18, color: C.mist }}>
            <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 3, background: '#64748B', marginRight: 8 }} />Python</span>
            <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 3, background: C.amber, marginRight: 8 }} />OpenCL</span>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 1330, top: 330, width: 480, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Enter at={F(4, 0.35)}>
            <div style={cardStyle(C.green)}><b style={{ color: C.white }}>Comprovado:</b> 1,21× mais rápido com 1 milhão de registros; abaixo de 100 mil, o Python é mais rápido.</div>
          </Enter>
          <Enter at={F(4, 0.6)}>
            <div style={cardStyle(C.amber)}><b style={{ color: C.white }}>Limite:</b> a meta de 4× (RNF07) não foi atingida. Por isso o kernel só entra em lotes grandes.</div>
          </Enter>
          <Enter at={F(4, 0.8)}>
            <div style={{ fontFamily: MONO, fontSize: 14, color: C.slate }}>fonte: docs/sprint-08/resultados/benchmark_opencl.txt</div>
          </Enter>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

function chipStyle(col: string): React.CSSProperties {
  return { display: 'inline-flex', alignItems: 'center', gap: 10, padding: '9px 18px', borderRadius: 999, fontFamily: FONT, fontWeight: 600, fontSize: 21, color: C.white, background: `${col}1f`, border: `1px solid ${col}77` };
}
function cardStyle(col: string): React.CSSProperties {
  return { borderRadius: 18, padding: '16px 20px', fontFamily: FONT, fontSize: 20, lineHeight: 1.45, color: C.mist, background: 'rgba(8,18,48,0.9)', border: `1px solid ${col}66`, borderLeft: `4px solid ${col}` };
}
