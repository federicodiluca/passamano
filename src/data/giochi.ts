export type Gioco = {
  slug: string;
  nome: string;
  descrizione: string;
  icona: string;
  colore: string;
  giocatori: string;
  gruppo: 'segreti' | 'enigmi' | 'squadre' | 'insieme';
};

export const GRUPPI = [
  { id: 'segreti', nome: 'Ruoli e parole segrete', nota: 'il telefono passa di mano', icona: 'occhioChiuso' },
  { id: 'enigmi', nome: 'Enigmi', nota: 'uno legge, gli altri indagano', icona: 'domanda' },
  { id: 'squadre', nome: 'A squadre', nota: 'a tempo, uno contro l\'altro', icona: 'squadre' },
  { id: 'insieme', nome: 'Tutti insieme', nota: 'si gioca in gruppo', icona: 'persone' },
] as const;

export const giochi: Gioco[] = [
  {
    slug: 'impostore',
    nome: 'Impostore',
    descrizione: 'Tutti conoscono la parola segreta, tranne uno. Scovatelo prima che capisca di cosa parlate.',
    icona: 'maschera',
    colore: '#ff7a6b',
    giocatori: '3-12 giocatori',
    gruppo: 'segreti',
  },
  {
    slug: 'cosa-e-successo',
    nome: "Cos'è successo?",
    descrizione: 'Un enigma, una soluzione che conosce solo il narratore e tante domande a cui si risponde sì o no.',
    icona: 'storie',
    colore: '#b993ff',
    giocatori: '2+ giocatori',
    gruppo: 'enigmi',
  },
  {
    slug: 'lupi',
    nome: 'Lupi',
    descrizione: 'Di notte i lupi colpiscono, di giorno il villaggio vota. Il telefono distribuisce i ruoli e guida il narratore.',
    icona: 'luna',
    colore: '#7cc6ff',
    giocatori: '5-20 giocatori',
    gruppo: 'segreti',
  },
  {
    slug: 'chi-sono',
    nome: 'Chi sono?',
    descrizione: 'Un amico scrive di nascosto chi sei, tu tieni il telefono in fronte e indovini con domande sì o no.',
    icona: 'fronte',
    colore: '#ffd166',
    giocatori: '2+ giocatori',
    gruppo: 'segreti',
  },
  {
    slug: 'nomi-cose-citta',
    nome: 'Nomi, cose, città',
    descrizione: 'Nomi, cose, città: un telefono fa da arbitro, gli altri scrivono le risposte sul proprio telefono o su carta.',
    icona: 'lettera',
    colore: '#6fd6a2',
    giocatori: '2+ giocatori, un telefono a testa o carta',
    gruppo: 'insieme',
  },
  {
    slug: 'onda',
    nome: 'Sulla stessa onda',
    descrizione: 'Uno vede di nascosto un punto su una scala tra due estremi e dà un indizio: gli altri devono centrarlo.',
    icona: 'onda',
    colore: '#ff9f6b',
    giocatori: '2+ giocatori, tutti insieme',
    gruppo: 'insieme',
  },
  {
    slug: 'acqua-in-bocca',
    nome: 'Acqua in bocca',
    descrizione: 'Fai indovinare una parola alla tua squadra senza dire le cinque parole proibite. Un avversario controlla.',
    icona: 'vietato',
    colore: '#ff6b8a',
    giocatori: '4+ giocatori, a squadre',
    gruppo: 'squadre',
  },
  {
    slug: 'tre-round',
    nome: 'Tre round',
    descrizione: 'Ognuno scrive qualche nome, poi si fa indovinare: prima descrivendo, poi con una parola sola, poi a gesti.',
    icona: 'carte',
    colore: '#c9a7ff',
    giocatori: '4+ giocatori, a squadre',
    gruppo: 'squadre',
  },
];

export const inArrivo = [
];
