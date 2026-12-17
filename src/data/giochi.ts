export type Gioco = {
  slug: string;
  nome: string;
  descrizione: string;
  icona: string;
  colore: string;
  giocatori: string;
  gruppo: 'segreti' | 'enigmi' | 'squadre' | 'insieme' | 'ridere' | 'telefoni';
};

export const GRUPPI = [
  { id: 'segreti', nome: 'Ruoli e parole segrete', nota: 'il telefono passa di mano', icona: 'occhioChiuso' },
  { id: 'enigmi', nome: 'Enigmi', nota: 'uno legge, gli altri indagano', icona: 'domanda' },
  { id: 'squadre', nome: 'A squadre', nota: 'a tempo, uno contro l\'altro', icona: 'squadre' },
  { id: 'insieme', nome: 'Tutti insieme', nota: 'si gioca in gruppo', icona: 'persone' },
  { id: 'ridere', nome: 'Carte da ridere', nota: 'un giudice a turno, vince chi fa più ridere', icona: 'risata' },
  { id: 'telefoni', nome: 'Con più telefoni', nota: 'ognuno usa il suo, collegati da un codice', icona: 'collegamento' },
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
    slug: 'congiura',
    nome: 'La congiura',
    descrizione: 'Leali contro traditori, con un capo nascosto. Si propongono governi, si vota e si approvano leggi in segreto: chi mente meglio vince.',
    icona: 'pugnale',
    colore: '#e0b354',
    giocatori: '5-10 giocatori',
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
    gruppo: 'telefoni',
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
  {
    slug: 'bomba',
    nome: 'La bomba',
    descrizione: 'Una sillaba, una parola, passa il telefono: la bomba ticchetta ed esplode quando vuole lei.',
    icona: 'bomba',
    colore: '#ff8f5a',
    giocatori: '2+ giocatori',
    gruppo: 'insieme',
  },
  {
    slug: 'spia',
    nome: 'La spia',
    descrizione: 'Tutti sanno dove siete tranne la spia. Domande a turno: lei deve capire il luogo, voi scoprire lei.',
    icona: 'spia',
    colore: '#9fb4ff',
    giocatori: '3-12 giocatori',
    gruppo: 'segreti',
  },
  {
    slug: 'occhiolino',
    nome: 'Occhiolino assassino',
    descrizione: "Il telefono sceglie l'assassino, poi si posa: lui uccide con un occhiolino, voi dovete beccarlo.",
    icona: 'occhiolino',
    colore: '#ff6b8a',
    giocatori: '5+ giocatori',
    gruppo: 'segreti',
  },
  {
    slug: 'piu-probabile',
    nome: 'Chi è più probabile che',
    descrizione: 'Una domanda, al tre tutti indicano qualcuno. Con modalità piccante per le serate giuste.',
    icona: 'indicare',
    colore: '#ffd166',
    giocatori: '3+ giocatori',
    gruppo: 'insieme',
  },
  {
    slug: 'scarabocchio',
    nome: 'Scarabocchio',
    descrizione: 'Disegna sul telefono la parola segreta prima che scada il tempo: gli altri devono indovinarla.',
    icona: 'pennello',
    colore: '#6fd6a2',
    giocatori: '2+ giocatori',
    gruppo: 'insieme',
  },
  {
    slug: 'completa-la-frase',
    nome: 'Completa la frase',
    descrizione: 'Ognuno ha la sua mano di carte sul telefono: riempi il buco nella frase con la risposta più assurda e fai ridere il giudice.',
    icona: 'ventaglio',
    colore: '#f3eee6',
    giocatori: '3-12 giocatori, un telefono a testa',
    gruppo: 'ridere',
  },
];

giochi.push({
  slug: 'venditore',
  nome: 'Il venditore',
  descrizione: 'Un oggetto più una caratteristica fanno un prodotto assurdo: hai un minuto per venderlo a un cliente impossibile.',
  icona: 'valigetta',
  colore: '#ff9f6b',
  giocatori: '3+ giocatori',
  gruppo: 'ridere',
});

giochi.push(
  {
    slug: 'superpoteri',
    nome: 'Superpoteri inutili',
    descrizione: "Puoi volare, ma solo all'indietro: pesca un superpotere rovinato da una fregatura e salva la situazione meglio degli altri.",
    icona: 'scintilla',
    colore: '#9fb4ff',
    giocatori: '3+ giocatori',
    gruppo: 'ridere',
  },
  {
    slug: 'scuse',
    nome: 'Scuse pessime',
    descrizione: 'Hai combinato un guaio e devi giustificarti, ma nella scusa devono esserci un piccione e tua nonna.',
    icona: 'risata',
    colore: '#ff6b8a',
    giocatori: '3+ giocatori',
    gruppo: 'ridere',
  },
  {
    slug: 'titoli',
    nome: 'Titoli di giornale',
    descrizione: 'Ognuno compone di nascosto un titolo assurdo con le sue carte, il direttore legge la prima pagina e sceglie il migliore.',
    icona: 'foglio',
    colore: '#f3eee6',
    giocatori: '3+ giocatori',
    gruppo: 'ridere',
  },
  {
    slug: 'parolone',
    nome: 'Parolone',
    descrizione: 'Una parola italiana rarissima, la sua definizione vera e tante inventate: convinci gli altri che la tua è quella giusta.',
    icona: 'libro',
    colore: '#b993ff',
    giocatori: '3+ giocatori',
    gruppo: 'ridere',
  },
);

export const inArrivo = [
];
