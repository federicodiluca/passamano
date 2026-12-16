export type Gioco = {
  slug: string;
  nome: string;
  descrizione: string;
  icona: string;
  colore: string;
  giocatori: string;
};

export const giochi: Gioco[] = [
  {
    slug: 'impostore',
    nome: 'Impostore',
    descrizione: 'Tutti conoscono la parola segreta, tranne uno. Scovatelo prima che capisca di cosa parlate.',
    icona: 'maschera',
    colore: '#ff7a6b',
    giocatori: '3-12 giocatori',
  },
  {
    slug: 'storie-nere',
    nome: 'Storie Nere',
    descrizione: 'Un enigma, una soluzione che conosce solo il narratore e tante domande a cui si risponde sì o no.',
    icona: 'storie',
    colore: '#b993ff',
    giocatori: '2+ giocatori',
  },
  {
    slug: 'lupi',
    nome: 'Lupi',
    descrizione: 'Di notte i lupi colpiscono, di giorno il villaggio vota. Il telefono distribuisce i ruoli e guida il narratore.',
    icona: 'luna',
    colore: '#7cc6ff',
    giocatori: '5-20 giocatori',
  },
  {
    slug: 'chi-sono',
    nome: 'Chi sono?',
    descrizione: 'Un amico scrive di nascosto chi sei, tu tieni il telefono in fronte e indovini con domande sì o no.',
    icona: 'fronte',
    colore: '#ffd166',
    giocatori: '2+ giocatori',
  },
  {
    slug: 'categorie',
    nome: 'Categorie',
    descrizione: 'Nomi, cose, città: un telefono fa da arbitro, gli altri scrivono le risposte sul proprio telefono o su carta.',
    icona: 'lettera',
    colore: '#6fd6a2',
    giocatori: '2+ giocatori, un telefono a testa o carta',
  },
  {
    slug: 'onda',
    nome: 'Sulla stessa onda',
    descrizione: 'Uno vede di nascosto un punto su una scala tra due estremi e dà un indizio: gli altri devono centrarlo.',
    icona: 'onda',
    colore: '#ff9f6b',
    giocatori: '2+ giocatori, tutti insieme',
  },
];

export const inArrivo = [
  { nome: 'Parole vietate', descrizione: 'fai indovinare una parola senza dire quelle proibite' },
  { nome: 'Tre round', descrizione: 'descrivi, poi una parola sola, poi mimo' },
];
