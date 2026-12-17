// Codice partita di Categorie: permette a più telefoni di avere le stesse categorie e la stessa
// sequenza di lettere senza nessun server. Tutto è ricavato in modo deterministico dal codice.
//
// Codice corto (5 caratteri): 4 di "seme" + 1 di opzioni (durata e lettere difficili). Le 8 categorie
// sono estratte a caso dal seme. Codice lungo (14): in più 9 caratteri con le categorie scelte a mano.

export const CATEGORIE = [
  'Nome di persona', 'Città italiana', 'Città o nazione straniera', 'Animale', 'Frutta o verdura', 'Cibo o piatto',
  'Oggetto di casa', 'Mestiere', 'Marca', 'Sport', 'Personaggio famoso', 'Film o serie TV', 'Cantante o band',
  'Fiume, lago o mare', 'Colore', 'Parte del corpo', 'Strumento musicale', 'Pianta o fiore', 'Capo d\'abbigliamento',
  'Mezzo di trasporto', 'Cosa che si trova in cucina', 'Cosa da mettere in valigia', 'Scusa per arrivare in ritardo',
  'Parola inglese', 'Verbo', 'Aggettivo per una persona', 'Personaggio di fiaba o cartone', 'Materia scolastica',
  'Gioco o giocattolo', 'Dolce', 'Bevanda', 'Regalo di Natale brutto', 'Cosa che fa paura', 'Cosa rotonda',
  'Squadra di calcio', 'App o sito', 'Faccenda di casa', 'Meta per le vacanze', 'Cosa che si trova in spiaggia',
  'Cosa che si fa la domenica', 'Parola che fa ridere', 'Cosa che si trova in ufficio o a scuola',
];

export const FACILI = 'ABCDEFGILMNOPRSTUVZ'.split('');
export const DIFFICILI = 'HJKQWXY'.split('');

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 simboli, niente I/O/0/1 che si confondono

export type Impostazioni = { seme: string; categorie: number[]; durata: number; difficili: boolean; aMano: boolean };

export function rng(seme: string) {
  let h = 1779033703;
  for (const c of seme) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), (h = (h << 13) | (h >>> 19));
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function mescolaConSeme<T>(arr: T[], seme: string): T[] {
  const r = rng(seme);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function nuovoSeme() {
  let s = '';
  for (let i = 0; i < 4; i++) s += ALFABETO[Math.floor(Math.random() * 32)];
  return s;
}

export function categorieDaSeme(seme: string) {
  return mescolaConSeme([...CATEGORIE.keys()], seme + ':cat').slice(0, 8).sort((a, b) => a - b);
}

/** Lettera del giro (da 0): ogni lettera esce una volta prima di ripetersi. */
export function letteraDelGiro(imp: Impostazioni, giro: number) {
  const alfabeto = imp.difficili ? [...FACILI, ...DIFFICILI] : FACILI;
  const ciclo = Math.floor(giro / alfabeto.length);
  return mescolaConSeme(alfabeto, `${imp.seme}:${ciclo}`)[giro % alfabeto.length];
}

export function codifica(imp: Impostazioni): string {
  const opz = (Math.max(0, Math.min(15, Math.round((imp.durata - 30) / 15))) << 1) | (imp.difficili ? 1 : 0);
  let codice = imp.seme + ALFABETO[opz];
  if (imp.aMano) {
    let bits = 0n;
    imp.categorie.forEach((i) => (bits |= 1n << BigInt(i)));
    for (let k = 0; k < 9; k++) codice += ALFABETO[Number((bits >> BigInt(k * 5)) & 31n)];
  }
  return codice;
}

export function decodifica(testo: string): Impostazioni | null {
  const c = testo.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length !== 5 && c.length !== 14) return null;
  if ([...c].some((x) => !ALFABETO.includes(x))) return null;
  const seme = c.slice(0, 4);
  const opz = ALFABETO.indexOf(c[4]);
  const durata = 30 + (opz >> 1) * 15;
  const difficili = (opz & 1) === 1;
  if (c.length === 5) return { seme, categorie: categorieDaSeme(seme), durata, difficili, aMano: false };
  let bits = 0n;
  for (let k = 0; k < 9; k++) bits |= BigInt(ALFABETO.indexOf(c[5 + k])) << BigInt(k * 5);
  const categorie = [...CATEGORIE.keys()].filter((i) => (bits >> BigInt(i)) & 1n);
  if (!categorie.length) return null;
  return { seme, categorie, durata, difficili, aMano: true };
}

/** Codice a gruppi di 4-5 per leggerlo ad alta voce. */
export const leggibile = (codice: string) => (codice.length === 5 ? codice : codice.match(/.{1,5}/g)!.join('-'));
