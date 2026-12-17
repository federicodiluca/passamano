// Codice partita di "Completa la frase": come per Nomi cose città, tutto si ricava dal codice.
// 4 caratteri di seme + 1 per il numero di giocatori + 1 per il mazzo, più 2 facoltativi: l'impronta
// delle carte personalizzate di chi ha creato la partita (che viaggiano nel link o nel QR).
// Ogni giocatore pesca da una sequenza tutta sua (posizioni k, k+N, k+2N... del mazzo mescolato):
// le mani non si sovrappongono mai.
import { mescolaConSeme, nuovoSeme } from './partitaCategorie';
import { frasi, risposte, frasiPiccanti, rispostePiccanti, scene, didascalie } from '../data/frasi';
import { impronta, personale } from './mazzoPersonale';

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export type Mazzo = 'normale' | 'misto' | 'piccante' | 'didascalie';
const MAZZI: Mazzo[] = ['normale', 'misto', 'piccante', 'didascalie'];
export type ImpCarte = { seme: string; giocatori: number; mazzo: Mazzo; firma?: string };

/** Carte personalizzate fissate all'inizio della partita: aggiunte (frasi, risposte, scene) e impronte delle tolte. */
export type PersCarte = { f: string[]; r: string[]; s: string[]; t: string[] };
export const PERS_VUOTA: PersCarte = { f: [], r: [], s: [], t: [] };

/** Id dei mazzi personalizzabili (vedi MioMazzo). */
export const ID_FRASI = 'frase-frasi';
export const ID_RISPOSTE = 'frase-risposte';
export const ID_SCENE = 'frase-scene';

export const BIANCA = '';
const BIANCHE = 10;

export { nuovoSeme };

export function codificaCarte(imp: ImpCarte) {
  return imp.seme + ALFABETO[imp.giocatori] + ALFABETO[MAZZI.indexOf(imp.mazzo)] + (imp.firma ?? '');
}

export const pulisciCodice = (t: string) => t.toUpperCase().replace(/[^A-Z0-9]/g, '');

export function decodificaCarte(testo: string): ImpCarte | null {
  const c = pulisciCodice(testo);
  if ((c.length !== 6 && c.length !== 8) || [...c].some((x) => !ALFABETO.includes(x))) return null;
  const giocatori = ALFABETO.indexOf(c[4]);
  const mazzo = MAZZI[ALFABETO.indexOf(c[5])];
  if (giocatori < 3 || giocatori > 12 || !mazzo) return null;
  return { seme: c.slice(0, 4), giocatori, mazzo, firma: c.slice(6) || undefined };
}

/** Le carte personalizzate salvate su questo telefono, pronte per una partita. */
export function persLocali(): PersCarte {
  const f = personale(ID_FRASI);
  const r = personale(ID_RISPOSTE);
  const s = personale(ID_SCENE);
  return { f: f.aggiunte, r: r.aggiunte, s: s.aggiunte, t: [...f.tolte, ...r.tolte, ...s.tolte].map(impronta).sort() };
}

const vuota = (p: PersCarte) => !p.f.length && !p.r.length && !p.s.length && !p.t.length;

/** Due caratteri che riassumono le carte personalizzate: servono a capire se due telefoni hanno lo stesso mazzo. */
export function firmaDi(p: PersCarte) {
  if (vuota(p)) return '';
  const h = parseInt(impronta(JSON.stringify([p.f, p.r, p.s, [...p.t].sort()])), 36);
  return ALFABETO[h % 32] + ALFABETO[Math.floor(h / 32) % 32];
}

export type CarteDellaPartita = { f: string[]; r: string[] };

export function carteDellaPartita(m: Mazzo, p: PersCarte = PERS_VUOTA): CarteDellaPartita {
  const base =
    m === 'normale'
      ? { f: frasi, r: risposte }
      : m === 'piccante'
        ? { f: frasiPiccanti, r: rispostePiccanti }
        : m === 'didascalie'
          ? { f: scene, r: didascalie }
          : { f: [...frasi, ...frasiPiccanti], r: [...risposte, ...rispostePiccanti] };
  const tolte = new Set(p.t);
  const tieni = (c: string) => !tolte.has(impronta(c));
  const f = [...base.f.filter(tieni), ...(m === 'didascalie' ? p.s : p.f)];
  const r = [...base.r.filter(tieni), ...p.r];
  // se qualcuno ha tolto proprio tutto, si torna al mazzo di base
  return { f: f.length ? f : base.f, r: r.length >= 20 ? r : base.r };
}

/** Frase del giro (da 0). */
export function fraseDelGiro(imp: ImpCarte, carte: CarteDellaPartita, giro: number) {
  const { f } = carte;
  const ciclo = Math.floor(giro / f.length);
  return mescolaConSeme(f, `${imp.seme}:f${ciclo}`)[giro % f.length];
}

/** La j-esima carta pescata dal giocatore k (da 0). BIANCA è una carta da scrivere. */
export function cartaDi(imp: ImpCarte, carte: CarteDellaPartita, k: number, j: number) {
  const base = [...carte.r, ...Array(BIANCHE).fill(BIANCA)];
  const pos = k + j * imp.giocatori;
  const ciclo = Math.floor(pos / base.length);
  return mescolaConSeme(base, `${imp.seme}:r${ciclo}`)[pos % base.length];
}

/** Giocatore (da 0) che fa il giudice nel giro. */
export const giudiceDel = (imp: ImpCarte, giro: number) => giro % imp.giocatori;

export const leggibileCarte = (c: string) => `${c.slice(0, 3)}-${c.slice(3, 6)}${c.length > 6 ? '-' + c.slice(6) : ''}`;
