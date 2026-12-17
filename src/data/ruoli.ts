// Ruoli di Lupi. Nomi generici del genere "lupi mannari", senza riferimenti a giochi commerciali.

export type RuoloId =
  | 'lupo' | 'popolano' | 'veggente' | 'guardia' | 'strega' | 'medium' | 'cacciatore' | 'indemoniato'
  | 'sindaco' | 'gemello' | 'matto';

export type Ruolo = {
  id: RuoloId;
  nome: string;
  squadra: 'villaggio' | 'lupi' | 'solo';
  icona: string;
  descrizione: string;
};

export const ruoli: Record<RuoloId, Ruolo> = {
  lupo: {
    id: 'lupo',
    nome: 'Lupo',
    squadra: 'lupi',
    icona: 'zampa',
    descrizione: 'Ogni notte, d\'accordo con gli altri lupi, scegli chi eliminare. Di giorno fingi di essere innocente.',
  },
  popolano: {
    id: 'popolano',
    nome: 'Popolano',
    squadra: 'villaggio',
    icona: 'persona',
    descrizione: 'Non hai poteri speciali. Di giorno ascolta, ragiona e vota per scovare i lupi.',
  },
  veggente: {
    id: 'veggente',
    nome: 'Veggente',
    squadra: 'villaggio',
    icona: 'sfera',
    descrizione: 'Ogni notte indichi un giocatore e il narratore ti dice se è un lupo.',
  },
  guardia: {
    id: 'guardia',
    nome: 'Guardia',
    squadra: 'villaggio',
    icona: 'scudo',
    descrizione: 'Ogni notte proteggi un giocatore dai lupi, anche te stesso. Non puoi proteggere la stessa persona due notti di fila.',
  },
  strega: {
    id: 'strega',
    nome: 'Strega',
    squadra: 'villaggio',
    icona: 'ampolla',
    descrizione: 'Hai due pozioni, ognuna si usa una volta sola: una salva la vittima dei lupi, l\'altra elimina chi vuoi.',
  },
  medium: {
    id: 'medium',
    nome: 'Medium',
    squadra: 'villaggio',
    icona: 'fantasma',
    descrizione: 'Ogni notte scopri se il giocatore eliminato dal voto del giorno era un lupo.',
  },
  cacciatore: {
    id: 'cacciatore',
    nome: 'Cacciatore',
    squadra: 'villaggio',
    icona: 'mirino',
    descrizione: 'Se vieni eliminato, di notte o di giorno, porti subito con te un altro giocatore a tua scelta.',
  },
  indemoniato: {
    id: 'indemoniato',
    nome: 'Indemoniato',
    squadra: 'lupi',
    icona: 'maschera2',
    descrizione:
      'Tifi per i lupi, ma non sai chi sono e loro non sanno chi sei tu. Alla veggente risulti innocente. Vinci se vincono i lupi.',
  },
  sindaco: {
    id: 'sindaco',
    nome: 'Sindaco',
    squadra: 'villaggio',
    icona: 'corona',
    descrizione: 'Stai con il villaggio. Durante una votazione puoi rivelarti: da quel momento il tuo voto vale doppio.',
  },
  gemello: {
    id: 'gemello',
    nome: 'Gemello',
    squadra: 'villaggio',
    icona: 'persone',
    descrizione: 'Siete in due e vi conoscete: di uno di voi il villaggio può fidarsi. Nessun potere, ma un alleato sicuro.',
  },
  matto: {
    id: 'matto',
    nome: 'Matto',
    squadra: 'solo',
    icona: 'risata',
    descrizione: 'Giochi da solo: vinci tu, e la partita finisce, se il villaggio ti elimina con il voto. Fatti sospettare, ma senza esagerare.',
  },
};

/** Ruoli speciali selezionabili. "gemello" aggiunge due carte. */
export const speciali: RuoloId[] = ['veggente', 'guardia', 'strega', 'medium', 'cacciatore', 'indemoniato', 'sindaco', 'gemello', 'matto'];

export const carteDi = (r: RuoloId) => (r === 'gemello' ? 2 : 1);

/** Numero di lupi consigliato per il numero di giocatori. */
export function lupiConsigliati(n: number) {
  if (n <= 6) return 1;
  if (n <= 11) return 2;
  if (n <= 15) return 3;
  return 4;
}
