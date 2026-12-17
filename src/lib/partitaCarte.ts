// Codice partita di "Completa la frase": come per Nomi cose città, tutto si ricava dal codice.
// 4 caratteri di seme + 1 per il numero di giocatori + 1 per il mazzo. Ogni giocatore pesca da una
// sequenza tutta sua (posizioni k, k+N, k+2N... del mazzo mescolato): le mani non si sovrappongono mai.
import { mescolaConSeme, nuovoSeme } from './partitaCategorie';
import { frasi, risposte, frasiPiccanti, rispostePiccanti, scene, didascalie } from '../data/frasi';

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export type Mazzo = 'normale' | 'misto' | 'piccante' | 'didascalie';
const MAZZI: Mazzo[] = ['normale', 'misto', 'piccante', 'didascalie'];
export type ImpCarte = { seme: string; giocatori: number; mazzo: Mazzo };

export const BIANCA = '';
const BIANCHE = 10;

export { nuovoSeme };

export function codificaCarte(imp: ImpCarte) {
  return imp.seme + ALFABETO[imp.giocatori] + ALFABETO[MAZZI.indexOf(imp.mazzo)];
}

export function decodificaCarte(testo: string): ImpCarte | null {
  const c = testo.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length !== 6 || [...c].some((x) => !ALFABETO.includes(x))) return null;
  const giocatori = ALFABETO.indexOf(c[4]);
  const mazzo = MAZZI[ALFABETO.indexOf(c[5])];
  if (giocatori < 3 || giocatori > 12 || !mazzo) return null;
  return { seme: c.slice(0, 4), giocatori, mazzo };
}

function elenchi(m: Mazzo) {
  if (m === 'normale') return { f: frasi, r: risposte };
  if (m === 'piccante') return { f: frasiPiccanti, r: rispostePiccanti };
  if (m === 'didascalie') return { f: scene, r: didascalie };
  return { f: [...frasi, ...frasiPiccanti], r: [...risposte, ...rispostePiccanti] };
}

/** Frase del giro (da 0). */
export function fraseDelGiro(imp: ImpCarte, giro: number) {
  const { f } = elenchi(imp.mazzo);
  const ciclo = Math.floor(giro / f.length);
  return mescolaConSeme(f, `${imp.seme}:f${ciclo}`)[giro % f.length];
}

/** La j-esima carta pescata dal giocatore k (da 0). BIANCA è una carta da scrivere. */
export function cartaDi(imp: ImpCarte, k: number, j: number) {
  const { r } = elenchi(imp.mazzo);
  const base = [...r, ...Array(BIANCHE).fill(BIANCA)];
  const pos = k + j * imp.giocatori;
  const ciclo = Math.floor(pos / base.length);
  return mescolaConSeme(base, `${imp.seme}:r${ciclo}`)[pos % base.length];
}

/** Giocatore (da 0) che fa il giudice nel giro. */
export const giudiceDel = (imp: ImpCarte, giro: number) => giro % imp.giocatori;

export const leggibileCarte = (c: string) => `${c.slice(0, 3)}-${c.slice(3)}`;
