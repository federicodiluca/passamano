// Ruoli di Lupi. Nomi generici del genere "lupi mannari", senza riferimenti a giochi commerciali.

export type RuoloId = 'lupo' | 'popolano' | 'veggente' | 'guardia' | 'strega' | 'medium' | 'cacciatore' | 'indemoniato';

export type Ruolo = {
  id: RuoloId;
  nome: string;
  squadra: 'villaggio' | 'lupi';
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
};

export const speciali: RuoloId[] = ['veggente', 'guardia', 'strega', 'medium', 'cacciatore', 'indemoniato'];

/** Numero di lupi consigliato per il numero di giocatori. */
export function lupiConsigliati(n: number) {
  if (n <= 6) return 1;
  if (n <= 11) return 2;
  if (n <= 15) return 3;
  return 4;
}
