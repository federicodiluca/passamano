// Esporta e importa i dati principali (giocatori, gruppi, storie giocate) tramite un link,
// compresso e codificato in base64url, da aprire su un altro telefono. Nessun server.
import { leggi, scrivi } from './util';

export type Pacchetto = { g?: string[]; gr?: Record<string, string[]>; s?: string[] };

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const daB64url = (t: string) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function trasforma(dati: Uint8Array, flusso: CompressionStream | DecompressionStream) {
  const s = new Blob([dati]).stream().pipeThrough(flusso);
  return new Uint8Array(await new Response(s).arrayBuffer());
}

export function raccogli(cosa: { giocatori: boolean; gruppi: boolean; storie: boolean }): Pacchetto {
  const p: Pacchetto = {};
  if (cosa.giocatori) p.g = leggi<string[]>('giocatori', []);
  if (cosa.gruppi) p.gr = leggi<Record<string, string[]>>('gruppi', {});
  if (cosa.storie) p.s = leggi<string[]>('storie:giocate', []);
  return p;
}

export async function codifica(p: Pacchetto): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(p));
  if (typeof CompressionStream === 'undefined') return 'j' + b64url(json);
  return 'z' + b64url(await trasforma(json, new CompressionStream('deflate-raw')));
}

export async function decodifica(t: string): Promise<Pacchetto | null> {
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
}
