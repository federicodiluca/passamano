// Esporta e importa i dati principali (giocatori, gruppi, storie giocate, carte personalizzate) tramite un link,
// compresso e codificato in base64url, da aprire su un altro telefono. Nessun server.
import { leggi, scrivi } from './util';

import { tuttiIMazzi, unisciMazzi, type Personale } from './mazzoPersonale';

export type Pacchetto = { g?: string[]; gr?: Record<string, string[]>; s?: string[]; m?: Record<string, Personale> };

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const daB64url = (t: string) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function trasforma(dati: Uint8Array, flusso: CompressionStream | DecompressionStream) {
  const s = new Blob([dati]).stream().pipeThrough(flusso);
  return new Uint8Array(await new Response(s).arrayBuffer());
}

export function raccogli(cosa: { giocatori: boolean; gruppi: boolean; storie: boolean; carte?: boolean }): Pacchetto {
  const p: Pacchetto = {};
  if (cosa.giocatori) p.g = leggi<string[]>('giocatori', []);
  if (cosa.gruppi) p.gr = leggi<Record<string, string[]>>('gruppi', {});
  if (cosa.storie) p.s = leggi<string[]>('storie:giocate', []);
  if (cosa.carte) {
    const m = tuttiIMazzi();
    if (Object.keys(m).length) p.m = m;
  }
  return p;
}

export const codifica = (p: Pacchetto) => codificaJSON(p);

/** Qualsiasi dato JSON in una stringa corta da mettere in un link (compressa se il browser lo permette). */
export async function codificaJSON(p: unknown): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(p));
  if (typeof CompressionStream === 'undefined') return 'j' + b64url(json);
  return 'z' + b64url(await trasforma(json, new CompressionStream('deflate-raw')));
}

export const decodifica = (t: string) => decodificaJSON<Pacchetto>(t);

export async function decodificaJSON<T>(t: string): Promise<T | null> {
  try {
    const dati = daB64url(t.slice(1));
    const json = t[0] === 'z' ? await trasforma(dati, new DecompressionStream('deflate-raw')) : dati;
    const p = JSON.parse(new TextDecoder().decode(json));
    return typeof p === 'object' && p ? p : null;
  } catch {
    return null;
  }
}

/** Unisce il pacchetto ai dati del telefono: giocatori sostituiti, gruppi e storie aggiunti. */
export function importa(p: Pacchetto) {
  if (p.g?.length) scrivi('giocatori', p.g.slice(0, 20));
  if (p.gr) scrivi('gruppi', { ...leggi<Record<string, string[]>>('gruppi', {}), ...p.gr });
  if (p.s?.length) scrivi('storie:giocate', [...new Set([...leggi<string[]>('storie:giocate', []), ...p.s])]);
  if (p.m) unisciMazzi(p.m);
}
