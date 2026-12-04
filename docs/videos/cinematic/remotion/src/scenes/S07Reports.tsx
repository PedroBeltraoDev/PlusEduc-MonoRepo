import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Icon, SectionTag } from '../components/Kit';
import type { Layer } from '../components/Screen';
import { BrowserStage, NotesColumn } from '../components/Stage';
import { cena, fala } from '../timeline';
import { C, FONT, MONO, SPRING, sp, tw } from '../theme';

const FILES = [
  { ext: 'PDF', col: '#EF4444' },
  { ext: 'XLSX', col: '#22A559' },
  { ext: 'CSV', col: '#4FC3F7' },
];
const ROLES = [
  { icon: 'users', title: 'Professor', text: 'suas turmas, matérias, notas e atividades' },
  { icon: 'phone', title: 'Aluno', text: 'só o próprio portal: atividades, notas e desempenho' },
  { icon: 'shield', title: 'Administrador', text: 'aprovações, todas as turmas e o histórico completo' },
];

/** Relatórios, administração e segurança (telas reais; e-mails do domínio fictício pluseduc.local). */
export const S07Reports: React.FC = () => {
  const f = useCurrentFrame();
  const c = cena('c07');
  const F = (n: number, k = 0) => fala(c, n, k);
  const dur = c.fim - c.inicio;
  const layers: Layer[] = [
    {
      img: 'd16_relatorios_full', from: 0,
      cam: [{ t: 0, x: 960, y: 460, z: 1.15 }, { t: F(1, 0.45), x: 1300, y: 430, z: 1.7 }, { t: F(2), x: 1320, y: 430, z: 1.75 }],
      hl: [
        { t0: F(1, 0.1), t1: F(1, 0.42), box: [288, 188, 1600, 110], label: 'Boletim, desempenho, atenção, entregas e histórico', side: 'bottom' },
        { t0: F(1, 0.5), t1: F(2) - 0.1, box: 'exportar', label: 'Exporta com os filtros aplicados', side: 'bottom' },
      ],
    },
    {
      img: 'a03_aprovacao', from: F(3) - 0.1,
      cam: [{ t: F(3) - 0.1, x: 1088, y: 700, z: 1.25 }, { t: F(3, 0.38), x: 1088, y: 760, z: 1.4 }],
      hl: [{ t0: F(3, 0.05), t1: F(3, 0.38), box: 'pendentes', label: 'Aprovar ou recusar professores', side: 'top' }],
    },
    {
      img: 'a04_historico_detalhe', from: F(3, 0.42),
      cam: [{ t: F(3, 0.42), x: 1100, y: 400, z: 1.3 }, { t: F(3, 0.7), x: 640, y: 480, z: 1.8 }, { t: dur, x: 620, y: 490, z: 1.9 }],
      hl: [
        { t0: F(3, 0.47), t1: F(3, 0.66), box: [385, 384, 900, 56], label: 'Quem e quando', side: 'bottom', pad: 6 },
        { t0: F(3, 0.7), t1: dur, box: [316, 455, 600, 150], label: 'Antes 4,5 → depois 6,0', side: 'right' },
      ],
    },
  ];
  // perfis (fala 2): o navegador recua e os três perfis entram na frente
  const roles = Math.min(1, sp(f, F(2) - 0.15, SPRING.enter)) * (1 - tw(f, [F(3) - 0.3, F(3) + 0.1], [0, 1]));
  return (
    <AbsoluteFill>
      <SectionTag n="06" title="Relatórios, administração e segurança" />
      <NotesColumn
        notes={[
          { at: F(1), icon: 'file', title: 'Relatórios', text: 'PDF, Excel ou CSV, com os filtros da tela' },
          { at: F(2), icon: 'lock', title: 'Perfis e permissões', text: 'login com token JWT · senhas com bcrypt' },
          { at: F(3), icon: 'check', title: 'Aprovação de professores', text: 'cadastro público só entra após o ADMIN' },
          { at: F(3, 0.45), icon: 'history', title: 'Histórico de operações', text: 'quem, quando, antes e depois', color: C.amber },
        ]}
      />
      <div style={{ opacity: 1 - 0.75 * roles, filter: roles > 0.02 ? `blur(${roles * 6}px)` : undefined }}>
        <BrowserStage dur={dur} layers={layers} url={[[0, 'PlusEduc · /relatorios'], [F(3) - 0.1, 'PlusEduc · /configuracoes (ADMIN)'], [F(3, 0.42), 'PlusEduc · /historico']]} />
      </div>
      {/* arquivos exportados saltando do botão */}
      {FILES.map((x, i) => {
        const k = sp(f, F(1, 0.55) + i * 0.16, SPRING.snappy);
        const out = tw(f, [F(2) - 0.4, F(2)], [1, 0]);
        return (
          <div key={x.ext} style={{ position: 'absolute', left: 1300 + i * 150, top: 640 - Math.min(1, k) * 40, opacity: Math.min(1, k) * out, transform: `scale(${0.7 + 0.3 * Math.min(1, k)}) rotate(${(i - 1) * 6}deg)` }}>
            <div style={{ width: 112, height: 138, borderRadius: 12, background: '#fff', position: 'relative', boxShadow: `0 24px 50px -16px rgba(0,0,0,0.7), 0 0 40px -10px ${x.col}` }}>
              <div style={{ position: 'absolute', right: 0, top: 0, width: 30, height: 30, background: '#E5E7EB', borderBottomLeftRadius: 10 }} />
              {[0, 1, 2, 3].map((r) => <div key={r} style={{ position: 'absolute', left: 16, right: 22, top: 44 + r * 14, height: 5, borderRadius: 3, background: '#E5E7EB' }} />)}
              <div style={{ position: 'absolute', left: 12, bottom: 14, padding: '4px 10px', borderRadius: 6, background: x.col, fontFamily: MONO, fontWeight: 700, fontSize: 18, color: '#fff' }}>{x.ext}</div>
            </div>
          </div>
        );
      })}
      {/* perfis */}
      <div style={{ position: 'absolute', left: 560, top: 330, display: 'flex', gap: 26, opacity: roles }}>
        {ROLES.map((r, i) => {
          const k = Math.min(1, sp(f, F(2) - 0.1 + i * 0.12, SPRING.enter));
          return (
            <div key={r.title} style={{ width: 380, padding: '26px 26px', borderRadius: 24, background: 'linear-gradient(160deg, rgba(20,44,100,0.95), rgba(6,14,40,0.97))',
              border: '1.5px solid rgba(79,195,247,0.55)', boxShadow: '0 40px 80px -30px rgba(0,0,0,0.9), 0 0 50px -16px rgba(79,195,247,0.6)',
              transform: `translateY(${(1 - k) * 40}px)`, opacity: k }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Icon name={r.icon} size={40} />
                <Icon name="lock" size={24} color={C.slate} />
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.white, marginTop: 18 }}>{r.title}</div>
              <div style={{ fontFamily: FONT, fontSize: 20, color: C.mist, marginTop: 8, lineHeight: 1.4 }}>{r.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
