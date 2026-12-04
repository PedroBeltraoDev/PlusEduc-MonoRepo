import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Counter, Enter, Icon, SectionTag } from '../components/Kit';
import { cena, fala } from '../timeline';
import { C, DISPLAY, FONT, MONO, SPRING, sp } from '../theme';

const TILES = [
  { icon: 'layers', title: 'Gestão centralizada', text: 'turmas, notas, frequência e atividades', k: 0.1 },
  { icon: 'users', title: 'Professor e aluno conectados', text: 'portal do aluno no computador e no celular', k: 0.25 },
  { icon: 'target', title: 'Atividades personalizadas', text: 'recomendação explicável + IA com reserva', k: 0.45 },
  { icon: 'check', title: 'Correção automática', text: 'objetivas na hora; discursivas com a professora', k: 0.63 },
  { icon: 'history', title: 'Rastreabilidade', text: 'histórico com quem, quando, antes e depois', k: 0.8 },
];
const NEXT = [
  { rf: 'RF19', title: 'Predição de risco' },
  { rf: 'RF21', title: 'Agrupamento por perfil' },
  { rf: 'RF22', title: 'Grupos de reforço otimizados' },
];

/** Resultados verificados no repositório (100 rotas no OpenAPI; 194 testes coletados pelo pytest) e próximos passos. */
export const S09Results: React.FC = () => {
  const f = useCurrentFrame();
  const c = cena('c09');
  const F = (n: number, k = 0) => fala(c, n, k);
  const shrink = Math.min(1, sp(f, F(2) - 0.3, SPRING.camera));
  return (
    <AbsoluteFill>
      <SectionTag n="08" title="Resultados" />
      {/* entregas comprovadas */}
      <div style={{ position: 'absolute', left: 110, top: 170, width: 1700, transform: `translateY(${-10 * shrink}px)` }}>
        <Enter at={F(1) - 0.1}>
          <div style={{ fontFamily: MONO, fontSize: 18, color: C.green, letterSpacing: 2, marginBottom: 16 }}>FUNCIONANDO NO SISTEMA</div>
        </Enter>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 18 }}>
          {TILES.map((x) => {
            const k = Math.min(1, sp(f, F(1, x.k), SPRING.enter));
            return (
              <div key={x.title} style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)`, borderRadius: 22, padding: shrink > 0.5 ? '18px 20px' : '24px 22px',
                background: 'linear-gradient(160deg, rgba(20,44,100,0.9), rgba(6,14,40,0.94))', border: '1px solid rgba(52,211,153,0.35)', minHeight: 190 - 40 * shrink }}>
                <div style={{ width: 50, height: 50, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(52,211,153,0.14)' }}>
                  <Icon name={x.icon} size={28} color={C.green} />
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: C.white, marginTop: 14, lineHeight: 1.2 }}>{x.title}</div>
                <div style={{ fontFamily: FONT, fontSize: 18, color: C.mist, marginTop: 6, lineHeight: 1.35 }}>{x.text}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* números verificados */}
      <div style={{ position: 'absolute', left: 110, top: 470, display: 'flex', gap: 26, opacity: Math.min(1, sp(f, F(2) - 0.15, SPRING.enter)) }}>
        {[
          { to: 100, label: 'rotas documentadas', sub: 'OpenAPI · Swagger em /docs', img: 'a05_swagger', at: F(2) },
          { to: 194, label: 'testes automatizados', sub: 'pytest · 111 unitários ok aqui · 83 de integração (banco real)', icon: 'test', at: F(2, 0.4) },
        ].map((m) => {
          const k = Math.min(1, sp(f, m.at, SPRING.enter));
          return (
            <div key={m.label} style={{ width: 600, height: 250, borderRadius: 24, overflow: 'hidden', position: 'relative', opacity: k, transform: `scale(${0.95 + 0.05 * k})`,
              background: 'rgba(8,18,48,0.92)', border: '1px solid rgba(79,195,247,0.4)', boxShadow: '0 40px 80px -40px rgba(0,0,0,0.9)' }}>
              {m.img ? <Img src={staticFile(`telas/${m.img}.webp`)} style={{ position: 'absolute', right: -60, top: -10, width: 420, opacity: 0.28, transform: 'rotate(-4deg)', borderRadius: 10 }} /> : null}
              <div style={{ position: 'absolute', left: 32, top: 26 }}>
                <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 120, color: C.white, letterSpacing: -4, lineHeight: 1 }}>
                  <Counter to={m.to} at={m.at} dur={1.1} />
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 28, color: C.cyan, marginTop: 10 }}>{m.label}</div>
                <div style={{ fontFamily: MONO, fontSize: 17, color: C.slate, marginTop: 6 }}>{m.sub}</div>
              </div>
            </div>
          );
        })}
        <Enter at={F(2, 0.7)}>
          <div style={{ width: 440, height: 250, borderRadius: 24, padding: '26px 28px', background: 'rgba(8,18,48,0.7)', border: '1px dashed rgba(142,163,200,0.45)' }}>
            <div style={{ fontFamily: MONO, fontSize: 16, color: C.slate, letterSpacing: 2 }}>BENEFÍCIOS ESPERADOS</div>
            <div style={{ fontFamily: FONT, fontSize: 21, color: C.mist, lineHeight: 1.45, marginTop: 12 }}>
              intervenção mais cedo e menos trabalho manual para o professor
            </div>
            <div style={{ fontFamily: FONT, fontSize: 17, color: C.slate, marginTop: 12 }}>ainda a medir em uso real na escola</div>
          </div>
        </Enter>
      </div>

      {/* próximos passos (não implementados) */}
      <div style={{ position: 'absolute', left: 110, top: 765, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Enter at={F(3) - 0.1}>
          <div style={{ fontFamily: MONO, fontSize: 18, color: C.amber, letterSpacing: 2, width: 250 }}>PRÓXIMOS PASSOS<br /><span style={{ color: C.slate, fontSize: 15, letterSpacing: 1 }}>ainda não implementados</span></div>
        </Enter>
        {NEXT.map((n, i) => {
          const k = Math.min(1, sp(f, F(3, 0.12 + i * 0.18), SPRING.snappy));
          return (
            <div key={n.rf} style={{ opacity: k, transform: `translateX(${(1 - k) * 20}px)`, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderRadius: 16,
              border: `1.5px dashed ${C.amber}99`, background: 'rgba(251,191,36,0.06)' }}>
              <span style={{ fontFamily: MONO, fontSize: 17, color: C.amber }}>{n.rf}</span>
              <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 22, color: C.white }}>{n.title}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
