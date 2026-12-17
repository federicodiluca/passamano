// Carte personalizzate: per ogni mazzo si possono aggiungere carte proprie e togliere quelle che non piacciono.
// Tutto in localStorage con chiave "mazzo:<id>". Le carte tolte si salvano per testo, così restano tolte
// anche se un aggiornamento dell'app cambia l'ordine del mazzo.
import { leggi, scrivi } from './util';

export type Personale = { aggiunte: string[]; tolte: string[] };

const VUOTO: Personale = { aggiunte: [], tolte: [] };
export const chiaveMazzo = (id: string) => `mazzo:${id}`;
const normalizza = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ');

export function personale(id: string): Personale {
  const p = leggi<Personale>(chiaveMazzo(id), VUOTO);
  return { aggiunte: p.aggiunte ?? [], tolte: p.tolte ?? [] };
}

export function salvaPersonale(id: string, p: Personale) {
  scrivi(chiaveMazzo(id), p);
}

/** Il mazzo da usare: quello di base senza le carte tolte, più le carte aggiunte. */
export function applica(base: string[], p: Personale): string[] {
  const tolte = new Set(p.tolte.map(normalizza));
  const visti = new Set<string>();
  return [...base, ...p.aggiunte].filter((c) => {
    const n = normalizza(c);
    if (tolte.has(n) || visti.has(n)) return false;
    visti.add(n);
    return true;
  });
}

export const carteDi = (id: string, base: string[]) => applica(base, personale(id));

export function aggiungi(id: string, testo: string) {
  const t = testo.trim().replace(/\s+/g, ' ');
  if (!t) return;
  const p = personale(id);
  const n = normalizza(t);
  salvaPersonale(id, {
    aggiunte: p.aggiunte.some((c) => normalizza(c) === n) ? p.aggiunte : [...p.aggiunte, t],
    tolte: p.tolte.filter((c) => normalizza(c) !== n),
  });
}

/** Toglie una carta: se era una carta aggiunta la cancella, altrimenti la segna come tolta. */
export function togli(id: string, testo: string) {
  const p = personale(id);
  const n = normalizza(testo);
  if (p.aggiunte.some((c) => normalizza(c) === n)) {
    salvaPersonale(id, { ...p, aggiunte: p.aggiunte.filter((c) => normalizza(c) !== n) });
  } else if (!p.tolte.some((c) => normalizza(c) === n)) {
    salvaPersonale(id, { ...p, tolte: [...p.tolte, testo] });
  }
}

export function rimetti(id: string, testo: string) {
  const p = personale(id);
  const n = normalizza(testo);
  salvaPersonale(id, { ...p, tolte: p.tolte.filter((c) => normalizza(c) !== n) });
}

/** Hash FNV-1a a 32 bit in base 36: per confrontare carte e mazzi tra telefoni senza mandare tutto il testo. */
export function impronta(testo: string) {
  let h = 0x811c9dc5;
  for (const ch of normalizza(testo)) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/** Tutte le chiavi dei mazzi personalizzati salvati (per esportarli). */
export function tuttiIMazzi(): Record<string, Personale> {
  const out: Record<string, Personale> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith('passamano:mazzo:')) {
        const id = k.slice('passamano:mazzo:'.length);
        const p = personale(id);
        if (p.aggiunte.length || p.tolte.length) out[id] = p;
      }
    }
  } catch {
    /* niente */
  }
  return out;
}

/** Unisce mazzi arrivati da un altro telefono: le carte si sommano, niente si perde. */
export function unisciMazzi(arrivati: Record<string, Personale>) {
  for (const [id, a] of Object.entries(arrivati)) {
    const p = personale(id);
    const tolte = applica(a.tolte ?? [], { aggiunte: [], tolte: p.tolte });
    salvaPersonale(id, {
      aggiunte: applica([...p.aggiunte, ...(a.aggiunte ?? [])], { aggiunte: [], tolte: [] }),
      tolte: [...p.tolte, ...tolte],
    });
  }
}
