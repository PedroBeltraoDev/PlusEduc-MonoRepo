import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SectionTag } from '../components/Kit';
import type { Layer } from '../components/Screen';
import { BrowserStage, NotesColumn } from '../components/Stage';
import { cena, fala } from '../timeline';
import { C } from '../theme';

/** Gestão pedagógica: painel real da professora (dados fictícios de demonstração), filtros, turmas e notas. */
export const S04Management: React.FC = () => {
  const c = cena('c04');
  const F = (n: number, k = 0) => fala(c, n, k);
  const dur = c.fim - c.inicio;
  const layers: Layer[] = [
    {
      img: 'd02_dashboard_full', from: 0,
      cam: [
        { t: 0, x: 960, y: 540, z: 1.0 },
        { t: F(1, 0.6), x: 960, y: 520, z: 1.06 },
        { t: F(2) + 0.25, x: 1230, y: 380, z: 1.85 },
        { t: F(3, 0.05), x: 1380, y: 380, z: 1.85 },
        { t: F(3, 0.55), x: 1493, y: 1450, z: 1.75 },
        { t: F(4), x: 1493, y: 1470, z: 1.8 },
      ],
      hl: [
        { t0: F(2) + 0.3, t1: F(3) - 0.1, box: [826, 301, 792, 124], label: 'Calculados a partir dos lançamentos', side: 'bottom' },
        { t0: F(3, 0.08), t1: F(3, 0.45), box: [1636, 301, 252, 124], label: 'Média < 6,0 ou frequência < 75%', side: 'bottom' },
        { t0: F(3, 0.62), t1: F(4) - 0.15, box: [1100, 1199, 787, 514], label: '18 alunos em atenção', side: 'left' },
      ],
    },
    {
      img: 'd03_dashboard_filtro', from: F(4) - 0.15,
      cam: [{ t: F(4) - 0.15, x: 1000, y: 260, z: 1.2 }, { t: F(5), x: 1040, y: 250, z: 1.3 }],
      hl: [{ t0: F(4) + 0.15, t1: F(5) - 0.2, box: 'filtros', label: 'Turma · Disciplina · Período', side: 'bottom' }],
    },
    {
      img: 'd04_turmas', from: F(5) - 0.1,
      cam: [{ t: F(5) - 0.1, x: 1100, y: 420, z: 1.15 }, { t: F(5, 0.3), x: 1300, y: 360, z: 1.35 }],
      hl: [{ t0: F(5, 0.04), t1: F(5, 0.28), box: [1500, 96, 392, 54], label: 'Novas turmas e alunos', side: 'bottom' }],
    },
    {
      img: 'd05_turma_full', from: F(5, 0.31),
      cam: [{ t: F(5, 0.31), x: 1060, y: 560, z: 1.12 }, { t: F(5, 0.66), x: 1080, y: 600, z: 1.22 }],
      hl: [{ t0: F(5, 0.36), t1: F(5, 0.64), box: [300, 340, 1580, 520], label: 'Cada série com suas matérias e professores', side: 'top' }],
    },
    {
      img: 'd07_notas', from: F(5, 0.67),
      cam: [{ t: F(5, 0.67), x: 1100, y: 640, z: 1.2 }, { t: dur, x: 1060, y: 700, z: 1.34 }],
      hl: [{ t0: F(5, 0.72), t1: dur, box: [668, 520, 500, 560], label: 'Notas e frequência lado a lado', side: 'right' }],
    },
  ];
  return (
    <AbsoluteFill>
      <SectionTag n="03" title="Gestão pedagógica" />
      <NotesColumn
        notes={[
          { at: F(1), icon: 'monitor', title: 'Painel da professora', text: 'Helena Duarte · Matemática (dados fictícios de demonstração)' },
          { at: F(2), icon: 'chart', title: 'Indicadores reais', text: 'média, frequência e taxa de entrega' },
          { at: F(3), icon: 'target', title: 'Alunos em atenção', text: 'média abaixo de 6,0 ou frequência abaixo de 75%', color: C.amber },
          { at: F(4), icon: 'layers', title: 'Filtros', text: 'por turma, disciplina e período' },
          { at: F(5), icon: 'users', title: 'Turmas e boletim', text: 'cadastro, matérias por série, notas e frequência' },
        ]}
      />
      <BrowserStage dur={dur} url={[[0, 'PlusEduc · /dashboard'], [F(5) - 0.1, 'PlusEduc · /turmas'], [F(5, 0.67), 'PlusEduc · /notas']]} layers={layers} />
    </AbsoluteFill>
  );
};
