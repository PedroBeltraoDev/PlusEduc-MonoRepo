import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BrowserFrame } from '../components/Frames';
import { Enter, Icon, Reveal, SectionTag } from '../components/Kit';
import type { Layer } from '../components/Screen';
import { cena, fala } from '../timeline';
import { C, DISPLAY, FONT, FPS, MONO, SPRING, kf, sp, tw } from '../theme';

/**
 * Cena 05 — o fluxo dado → análise → dificuldades → recomendação → atividade, com a fronteira honesta entre
 * o que é CÁLCULO (regra determinística do PedagogicalRecommendationService) e o que é IA (GeminiService),
 * incluindo o gerador de reserva (DemoAIService) que assumiu nesta gravação.
 */
const STEPS = [
  { icon: 'db', title: 'Dados', sub: 'notas · frequência' },
  { icon: 'chart', title: 'Análise', sub: 'média por matéria' },
  { icon: 'target', title: 'Dificuldades', sub: 'lacunas registradas' },
  { icon: 'check', title: 'Recomendação', sub: 'prioridade calculada' },
  { icon: 'spark', title: 'Atividade', sub: 'gerada com IA' },
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const Pipeline: React.FC<{ on: number[]; dock: number }> = ({ on, dock }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const NW = 250;
  const GAP = 62;
  const total = STEPS.length * NW + (STEPS.length - 1) * GAP;
  const s = lerp(1, 0.6, dock);
  const cy = lerp(600, 158, dock);
  return (
    <div style={{ position: 'absolute', left: 960 - total / 2, top: cy - 70, width: total, height: 140, transform: `scale(${s})`, transformOrigin: '50% 50%' }}>
      {/* faixa: regra do sistema × IA */}
      <div style={{ position: 'absolute', left: 0, top: -54, width: 4 * NW + 3 * GAP, display: 'flex', alignItems: 'center', gap: 12, opacity: 1 - dock * 0.15 }}>
        <div style={{ flex: 1, height: 1.5, background: `linear-gradient(90deg, transparent, ${C.cyan}88)` }} />
        <span style={{ fontFamily: MONO, fontSize: 19, color: C.cyan, letterSpacing: 2 }}>CÁLCULO DO SISTEMA · REGRA EXPLICÁVEL</span>
        <div style={{ flex: 1, height: 1.5, background: `linear-gradient(90deg, ${C.cyan}88, transparent)` }} />
      </div>
      <div style={{ position: 'absolute', left: 4 * (NW + GAP), top: -54, width: NW, textAlign: 'center', fontFamily: MONO, fontSize: 19, color: C.violet, letterSpacing: 2 }}>IA GENERATIVA</div>
      {STEPS.map((st, i) => {
        const k = Math.min(1, sp(f, 0.35 + i * 0.12, SPRING.enter));
        const lit = Math.min(1, sp(f, on[i], SPRING.snappy));
        const col = i === 4 ? C.violet : C.cyan;
        const pulse = t > on[i] ? 0.5 + 0.5 * Math.sin((t - on[i]) * 3) : 0;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: i * (NW + GAP), top: 0, width: NW, height: 140, borderRadius: 22, opacity: k, transform: `translateY(${(1 - k) * 20}px)`,
              background: `linear-gradient(160deg, rgba(20,44,100,${0.55 + 0.35 * lit}), rgba(6,14,40,0.9))`, border: `1.5px ${i === 4 ? 'dashed' : 'solid'} ${col}${Math.round(50 + 170 * lit).toString(16).padStart(2, '0')}`,
              boxShadow: `0 0 ${(30 + 20 * pulse) * lit}px -8px ${col}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Icon name={st.icon} size={34} color={lit > 0.5 ? col : C.slate} />
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: C.white }}>{st.title}</div>
              <div style={{ fontFamily: FONT, fontSize: 17, color: C.mist }}>{st.sub}</div>
            </div>
            {i < 4 ? (
              <div style={{ position: 'absolute', left: i * (NW + GAP) + NW + 8, top: 68, width: GAP - 16, height: 3, borderRadius: 2, background: 'rgba(142,163,200,0.25)', overflow: 'hidden', opacity: k }}>
                <div style={{ width: `${Math.min(1, sp(f, on[i + 1] - 0.3, SPRING.gentle)) * 100}%`, height: '100%', background: i === 3 ? `linear-gradient(90deg, ${C.cyan}, ${C.violet})` : C.cyan }} />
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Row: React.FC<{ label: string; value: string; at: number; color?: string; strong?: boolean }> = ({ label, value, at, color = C.white, strong }) => (
  <Enter at={at} dist={10}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '9px 0', borderBottom: '1px solid rgba(142,163,200,0.16)' }}>
      <span style={{ fontFamily: FONT, fontSize: 21, color: C.mist }}>{label}</span>
      <span style={{ fontFamily: MONO, fontSize: strong ? 28 : 23, fontWeight: strong ? 700 : 500, color }}>{value}</span>
    </div>
  </Enter>
);

// Linhas do pedido REAL gerado por GeminiService.build_prompt para a Laura (scripts/pedido_gemini.py), resumidas com "…".
const PROMPT: { txt: string; key?: string }[] = [
  { txt: 'Você é um professor especialista em educação inclusiva…' },
  { txt: 'Crie 5 questões sobre Frações equivalentes da matéria de Matemática.', key: 'topico' },
  { txt: 'Nível de dificuldade: FACIL' },
  { txt: 'Série dos alunos: 6º Ano do Ensino Fundamental.', key: 'serie' },
  { txt: '…adequados a essa série, conforme a BNCC…' },
  { txt: 'Dificuldades de aprendizagem do aluno/turma: Matemática - Frações', key: 'dific' },
  { txt: '  equivalentes, Língua Portuguesa - Interpretação de texto.', key: 'dific' },
  { txt: 'Adaptações inclusivas obrigatórias:', key: 'adapt' },
  { txt: '- Dislexia: reduza a densidade de texto e priorize enunciados curtos.', key: 'adapt' },
  { txt: 'Regras obrigatórias:' },
  { txt: '- Retorne APENAS JSON válido.', key: 'json' },
  { txt: 'Formato do JSON: [{"questionText": …, "questionType": …,' },
  { txt: '  "options": […], "correctAnswer": …, "explanation": …}]' },
];

export const S05AI: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = cena('c05');
  const F = (n: number, k = 0) => fala(c, n, k);
  const dur = c.fim - c.inicio;

  // fases
  const dock = Math.min(1, sp(f, F(2) - 0.35, SPRING.camera));
  const leftOut = tw(f, [F(5) - 0.1, F(5) + 0.5], [0, 1]);
  const toStage = Math.min(1, sp(f, F(5) - 0.1, SPRING.camera));
  const aiIn = Math.min(1, sp(f, F(6) - 0.15, SPRING.camera));
  const aiOut = tw(f, [F(7, 0.5) - 0.1, F(7, 0.5) + 0.3], [0, 1]);
  const back = Math.min(1, sp(f, F(7, 0.5) + 0.15, SPRING.camera));
  const browserHide = aiIn * (1 - back);

  // navegador: da direita (fase 2) ao palco central (fases 3, 5 e 6)
  const bx = lerp(700, 370, toStage);
  const by = lerp(250, 222, toStage);
  const bw = lerp(1100, 1180, toStage);
  const layers: Layer[] = [
    {
      img: 'd08_recomendacao', from: 0,
      cam: [
        { t: 0, x: 600, y: 860, z: 2.3 },
        { t: F(3), x: 600, y: 870, z: 2.3 },
        { t: F(5) - 0.1, x: 600, y: 880, z: 2.25 },
        { t: F(5) + 0.6, x: 700, y: 820, z: 1.55 },
      ],
      hl: [
        { t0: F(3, 0.3), t1: F(4, 0.9), box: [312, 920, 578, 24], label: 'Prioridade calculada: 11,20', side: 'bottom', pad: 6 },
        { t0: F(5) + 0.4, t1: F(5, 0.38), box: 'aplicar', label: 'Um clique aplica a recomendação', side: 'right' },
      ],
    },
    {
      img: 'd09_aplicada_full', from: F(5, 0.4),
      cam: [{ t: F(5, 0.4), x: 700, y: 1060, z: 1.6 }, { t: F(5, 0.62), x: 700, y: 1380, z: 1.75 }, { t: F(6), x: 700, y: 1420, z: 1.8 }],
      hl: [
        { t0: F(5, 0.42), t1: F(5, 0.6), box: [312, 1030, 578, 360], label: 'Matéria, tópico, dificuldade e quantidade', side: 'right' },
        { t0: F(5, 0.66), t1: F(6) - 0.1, box: 'dislexia', label: 'Adaptação: dislexia', side: 'right' },
      ],
    },
    {
      img: 'd11_gerada', from: F(7, 0.5),
      cam: [{ t: F(7, 0.5), x: 1300, y: 300, z: 1.35 }, { t: F(8) - 0.2, x: 1400, y: 260, z: 1.6 }],
      hl: [{ t0: F(7, 0.62), t1: F(8) - 0.15, box: 'aviso', label: 'A tela avisa: modo de demonstração', side: 'left' }],
    },
    {
      img: 'd11_gerada_full', from: F(8) - 0.1,
      cam: [{ t: F(8) - 0.1, x: 1300, y: 1000, z: 1.3 }, { t: F(8, 0.6), x: 1300, y: 2000, z: 1.4 }, { t: dur, x: 1300, y: 2050, z: 1.45 }],
      hl: [{ t0: F(8, 0.55), t1: dur, box: [1420, 2124, 444, 54], label: 'Enviar para a aluna', side: 'top' }],
    },
  ];

  // destaque das linhas do pedido em sincronia com "série, tópico, dificuldades e adaptações"
  const keyAt: Record<string, number> = { serie: F(6, 0.4), topico: F(6, 0.47), dific: F(6, 0.55), adapt: F(6, 0.68), json: F(6, 0.86) };
  const failAt = F(7) + 0.15;
  const reserveAt = F(7, 0.2);

  return (
    <AbsoluteFill>
      <SectionTag n="04" title="Inteligência artificial" />
      {/* título de abertura da cena */}
      <AbsoluteFill style={{ alignItems: 'center', top: 300, opacity: 1 - dock }}>
        <Reveal text="Do dado à atividade personalizada" at={0.4} size={66} />
      </AbsoluteFill>
      <Pipeline dock={dock} on={[F(2) + 0.2, F(2, 0.45), F(2, 0.75), F(3, 0.2), F(6) + 0.2]} />

      {/* coluna da análise: aluna + regra */}
      <div style={{ position: 'absolute', left: 110, top: 262, width: 540, opacity: 1 - leftOut, transform: `translateX(${-80 * leftOut}px)`, filter: `blur(${leftOut * 8}px)` }}>
        <Enter at={F(2) + 0.1} dist={24}>
          <div style={{ borderRadius: 22, padding: '20px 24px', background: 'rgba(8,18,48,0.88)', border: '1px solid rgba(79,195,247,0.35)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 52, height: 52, borderRadius: 26, background: `linear-gradient(135deg, ${C.blue}, ${C.cyan})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 20, color: C.white }}>LM</div>
              <div>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: C.white }}>Laura Mendes</div>
                <div style={{ fontFamily: FONT, fontSize: 17, color: C.slate }}>6º Ano A · aluna fictícia da demonstração</div>
              </div>
            </div>
            <div style={{ marginTop: 10 }}>
              <Row label="Média em Matemática" value="4,8" color={C.red} at={F(2, 0.25)} />
              <Row label="Frequência geral" value="90%" at={F(2, 0.4)} />
              <Row label="Lacuna · Frações equivalentes" value="ALTA" color={C.amber} at={F(2, 0.6)} />
              <Row label="Lacuna · Interpretação de texto" value="BAIXA" color={C.mist} at={F(2, 0.7)} />
            </div>
          </div>
        </Enter>
        <div style={{ height: 18 }} />
        <Enter at={F(3) + 0.05} dist={24}>
          <div style={{ borderRadius: 22, padding: '18px 24px', background: 'rgba(8,18,48,0.88)', border: '1px solid rgba(79,195,247,0.35)', position: 'relative' }}>
            <div style={{ fontFamily: MONO, fontSize: 17, color: C.cyan, letterSpacing: 1.5 }}>PONTUAÇÃO PEDAGÓGICA</div>
            <Row label="3 × gravidade (alta = 3)" value="9,0" at={F(3, 0.15)} />
            <Row label="7 − média (4,8)" value="+ 2,2" at={F(3, 0.3)} />
            <Row label="lacuna já superada?" value="não · 0" color={C.mist} at={F(3, 0.45)} />
            <Enter at={F(3, 0.6)} dist={8}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 }}>
                <span style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, color: C.white }}>= 11,2</span>
                <span style={{ padding: '7px 16px', borderRadius: 999, background: 'rgba(248,113,113,0.16)', border: '1px solid rgba(248,113,113,0.6)', fontFamily: FONT, fontWeight: 700, fontSize: 20, color: '#FCA5A5' }}>
                  ≥ 7 · prioridade alta
                </span>
              </div>
            </Enter>
          </div>
        </Enter>
      </div>

      {/* navegador com a tela real */}
      <div style={{ position: 'absolute', inset: 0, perspective: 2200 }}>
        <div style={{ position: 'absolute', left: bx, top: by, opacity: Math.min(1, sp(f, F(3) - 0.2, SPRING.enter)) * (1 - browserHide),
          transform: `translateX(${browserHide * -200}px) scale(${1 - 0.12 * browserHide}) rotateY(${lerp(-8, -2, toStage) + browserHide * 10}deg)`, transformOrigin: '50% 50%',
          filter: browserHide > 0.02 ? `blur(${browserHide * 10}px)` : undefined }}>
          <BrowserFrame width={bw} layers={layers} url="PlusEduc · /gerar-atividade" style={{ position: 'relative' }} />
        </div>
      </div>

      {/* carimbo: isso é cálculo */}
      {(() => {
        const k = sp(f, F(4), SPRING.snappy);
        const o = Math.min(1, k) * (1 - leftOut);
        return (
          <div style={{ position: 'absolute', left: 1450, top: 330, transform: `translateX(-50%) scale(${1.25 - 0.25 * Math.min(1, k)}) rotate(-3deg)`, opacity: o,
            padding: '14px 26px', borderRadius: 16, border: `2.5px solid ${C.cyan}`, background: 'rgba(3,8,23,0.92)', boxShadow: `0 0 50px -6px ${C.cyan}`,
            display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
            <Icon name="shield" size={30} />
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 27, color: C.white, letterSpacing: 0.4 }}>Regra determinística · sem IA</span>
          </div>
        );
      })()}

      {/* fase IA: pedido real → Gemini → validação; reserva quando não há chave */}
      <AbsoluteFill style={{ opacity: aiIn * (1 - aiOut), transform: `translateY(${(1 - aiIn) * 30}px)` }}>
        <div style={{ position: 'absolute', left: 110, top: 262, width: 960 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, fontFamily: FONT, fontSize: 20, color: C.mist }}>
            <Icon name="server" size={24} /> Pedido montado pelo backend <span style={{ fontFamily: MONO, color: C.slate, fontSize: 17 }}>GeminiService.build_prompt</span>
          </div>
          <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(160,200,255,0.18)', background: 'rgba(5,12,32,0.94)', boxShadow: '0 40px 90px -40px rgba(0,0,0,0.9)' }}>
            <div style={{ height: 38, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: 'rgba(255,255,255,0.04)', fontFamily: MONO, fontSize: 15, color: C.slate }}>
              <span style={{ width: 10, height: 10, borderRadius: 5, background: '#FF5F57' }} /><span style={{ width: 10, height: 10, borderRadius: 5, background: '#FEBC2E' }} />
              <span style={{ width: 10, height: 10, borderRadius: 5, background: '#28C840' }} /><span style={{ marginLeft: 10 }}>prompt · Laura Mendes · 6º Ano A</span>
            </div>
            <div style={{ padding: '14px 0' }}>
              {PROMPT.map((p, i) => {
                const k = Math.min(1, sp(f, F(6) + 0.05 + i * 0.07, SPRING.snappy));
                const hk = p.key ? Math.min(1, sp(f, keyAt[p.key], SPRING.snappy)) : 0;
                return (
                  <div key={i} style={{ display: 'flex', gap: 16, padding: '3px 20px', opacity: k, transform: `translateX(${(1 - k) * 12}px)`,
                    background: `rgba(79,195,247,${0.13 * hk})`, borderLeft: `3px solid rgba(79,195,247,${hk})` }}>
                    <span style={{ fontFamily: MONO, fontSize: 16, color: '#3B4E78', width: 22, textAlign: 'right' }}>{i + 1}</span>
                    <span style={{ fontFamily: MONO, fontSize: 18.5, color: hk > 0.3 ? C.white : '#9FB3D9', whiteSpace: 'pre' }}>{p.txt}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        {/* Gemini e validação */}
        {(() => {
          const gk = Math.min(1, sp(f, F(6, 0.2), SPRING.enter));
          const fail = Math.min(1, sp(f, failAt, SPRING.snappy));
          const rk = Math.min(1, sp(f, reserveAt, SPRING.enter));
          const vk = Math.min(1, sp(f, F(6, 0.8), SPRING.enter));
          const flow = (t * 0.9) % 1;
          return (
            <>
              <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                <path d="M 1075 470 C 1150 470, 1170 380, 1250 380" stroke={C.violet} strokeWidth={2.5} fill="none" strokeDasharray="8 8" opacity={gk * (1 - 0.6 * fail)} />
                <path d="M 1300 445 L 1300 520" stroke={C.green} strokeWidth={2.5} fill="none" opacity={vk * (1 - 0.6 * fail)} />
                <path d="M 1075 560 C 1150 560, 1170 790, 1250 790" stroke={C.amber} strokeWidth={2.5} fill="none" opacity={rk} />
                {gk > 0.5 && fail < 0.5 ? <circle cx={1075 + flow * 175} cy={470 - flow * 90} r={5} fill={C.violet} opacity={Math.sin(Math.PI * flow)} /> : null}
                {rk > 0.5 ? <circle cx={1075 + flow * 175} cy={560 + flow * 230} r={5} fill={C.amber} opacity={Math.sin(Math.PI * flow)} /> : null}
              </svg>
              <div style={{ position: 'absolute', left: 1250, top: 318, width: 560, opacity: gk * (1 - 0.45 * fail), transform: `translateX(${(1 - gk) * 30}px)` }}>
                <div style={{ borderRadius: 20, padding: '18px 22px', background: 'linear-gradient(160deg, rgba(60,40,120,0.75), rgba(10,10,40,0.92))', border: `1.5px solid ${C.violet}aa`,
                  boxShadow: `0 0 ${50 * (1 - fail)}px -10px ${C.violet}`, display: 'flex', alignItems: 'center', gap: 16, position: 'relative' }}>
                  <Icon name="spark" size={38} color={C.violet} />
                  <div>
                    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: C.white }}>Google Gemini</div>
                    <div style={{ fontFamily: FONT, fontSize: 18, color: C.mist }}>gera as questões a partir do pedido</div>
                  </div>
                  <div style={{ position: 'absolute', right: 18, top: '100%', marginTop: 10, transform: `scale(${0.6 + 0.4 * fail})`, transformOrigin: '100% 0%', opacity: fail, display: 'flex', alignItems: 'center', gap: 10,
                    padding: '6px 14px', borderRadius: 999, background: 'rgba(248,113,113,0.18)', border: `1px solid ${C.red}`, fontFamily: FONT, fontWeight: 600, fontSize: 17, color: '#FCA5A5' }}>
                    <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 3 L13 13 M13 3 L3 13" stroke={C.red} strokeWidth="2.6" strokeLinecap="round" /></svg>
                    sem chave nesta gravação
                  </div>
                </div>
              </div>
              <div style={{ position: 'absolute', left: 1250, top: 520, width: 560, opacity: vk * (1 - 0.45 * fail), transform: `translateY(${(1 - vk) * 16}px)` }}>
                <div style={{ borderRadius: 20, padding: '16px 22px', background: 'rgba(8,30,30,0.85)', border: `1.5px solid ${C.green}88` }}>
                  <div style={{ fontFamily: MONO, fontSize: 16, color: C.green, letterSpacing: 1.5, marginBottom: 6 }}>VALIDAÇÃO NO BACKEND</div>
                  {['JSON válido, convertido em questões', 'campos conferidos (pydantic)', 'adaptações aplicadas ao conteúdo'].map((x, i) => (
                    <div key={x} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT, fontSize: 19, color: C.mist, padding: '3px 0', opacity: Math.min(1, sp(f, F(6, 0.84) + i * 0.15, SPRING.snappy)) }}>
                      <Icon name="check" size={20} color={C.green} /> {x}
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ position: 'absolute', left: 1250, top: 728, width: 560, opacity: rk, transform: `translateX(${(1 - rk) * 30}px) scale(${0.96 + 0.04 * rk})` }}>
                <div style={{ borderRadius: 20, padding: '18px 22px', background: 'linear-gradient(160deg, rgba(90,60,10,0.6), rgba(20,14,4,0.92))', border: `1.5px solid ${C.amber}`,
                  boxShadow: `0 0 50px -12px ${C.amber}`, display: 'flex', alignItems: 'center', gap: 16 }}>
                  <Icon name="layers" size={36} color={C.amber} />
                  <div>
                    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: C.white }}>Gerador de reserva</div>
                    <div style={{ fontFamily: FONT, fontSize: 18, color: C.mist }}>modo de demonstração · sem chave ou sem conexão</div>
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </AbsoluteFill>

      {/* envio para a aluna */}
      {(() => {
        const k = sp(f, F(8, 0.62), SPRING.snappy);
        const fly = tw(f, [F(8, 0.62), F(8, 0.62) + 1.1], [0, 1]);
        return (
          <div style={{ position: 'absolute', left: 1630 + fly * 260, top: 860 - fly * 120, opacity: Math.min(1, k) * (1 - fly), transform: `rotate(${-20 * fly}deg) scale(${0.8 + 0.4 * Math.min(1, k)})` }}>
            <Icon name="send" size={54} color={C.cyan} />
          </div>
        );
      })()}
      {/* indicação discreta da fonte do conteúdo exibido */}
      <div style={{ position: 'absolute', right: 66, top: 300, width: 250, lineHeight: 1.45, fontFamily: DISPLAY, fontSize: 17, color: C.slate, letterSpacing: 0.4, borderLeft: `2px solid ${C.amber}`, paddingLeft: 14, opacity: kf(f, [F(7, 0.5), F(7, 0.6), dur - 0.4, dur], [0, 1, 1, 0]) }}>
        Questões desta gravação: gerador de reserva (sem chave do Gemini)
      </div>
    </AbsoluteFill>
  );
};
