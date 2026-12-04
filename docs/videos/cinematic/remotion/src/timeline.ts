// Linha do tempo gerada por scripts/montar_timeline.py a partir da DURAÇÃO REAL de cada fala narrada.
// As cenas usam o início de cada fala para sincronizar destaques, câmera e textos com a narração.
import data from './data/timeline.json';
import caixasJson from './data/caixas.json';

export interface Fala { cena: string; i: number; inicio: number; fim: number; texto: string }
export interface Cena { id: string; inicio: number; fim: number; titulo: string; falas: Fala[] }
export interface Legenda { inicio: number; fim: number; texto: string }
export interface Timeline { duracao: number; cenas: Cena[]; legendas: Legenda[] }

export const TL = data as Timeline;

export const cena = (id: string): Cena => {
  const c = TL.cenas.find((x) => x.id === id);
  if (!c) throw new Error(`cena ${id} ausente na timeline`);
  return c;
};

/** Início (s, relativo à cena) da fala `n` (1..). Com `frac`, um ponto dentro da fala (0 = início, 1 = fim). */
export const fala = (c: Cena, n: number, frac = 0): number => {
  const f = c.falas[n - 1];
  if (!f) return c.fim - c.inicio;
  return f.inicio - c.inicio + (f.fim - f.inicio) * frac;
};

export interface Shot { w: number; h: number; marks: Record<string, [number, number, number, number]> }
export const CAIXAS = caixasJson as unknown as Record<string, Shot>;
export const shot = (name: string): Shot => CAIXAS[name] ?? { w: 1920, h: 1080, marks: {} };
