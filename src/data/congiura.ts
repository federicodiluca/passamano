// "La congiura": gioco a ruoli nascosti per 5-10 giocatori. Una maggioranza leale che non si conosce,
// una minoranza di traditori che si conosce, un capo nascosto. Regole e testi scritti da zero,
// con quattro ambientazioni intercambiabili: cambiano i nomi, le regole restano le stesse.

export type AmbId = 'senato' | 'pirati' | 'astronave' | 'corte';
export type Potere = 'indaga' | 'sbircia' | 'nomina' | 'elimina';

/** Un nome con le preposizioni già pronte (l'italiano non perdona). */
export type Nome = { n: string; il: string; al: string; del: string };
const m = (n: string): Nome => {
  const vocale = /^[aeiouAEIOU]/.test(n);
  const sImpura = /^(s[^aeiou]|z|gn|ps|x)/i.test(n);
  if (vocale) return { n, il: `l'${n}`, al: `all'${n}`, del: `dell'${n}` };
  if (sImpura) return { n, il: `lo ${n}`, al: `allo ${n}`, del: `dello ${n}` };
  return { n, il: `il ${n}`, al: `al ${n}`, del: `del ${n}` };
};

export type Ambientazione = {
  id: AmbId;
  titolo: string;
  luogo: string;
  icona: string;
  colore: string;
  intro: string;
  buono: string;
  buoni: string;
  cattivo: string;
  cattivi: string;
  capo: Nome;
  presidente: Nome;
  cancelliere: Nome;
  leggeBuona: string;
  leggeCattiva: string;
  leggiBuone: string;
  leggiCattive: string;
  assemblea: string;
  caos: string;
  poteri: Record<Potere, { nome: string; testo: string }>;
  vintoBuoni: string;
  vintoCattivi: string;
};

export const AMBIENTAZIONI: Ambientazione[] = [
  {
    id: 'senato',
    titolo: 'La congiura',
    luogo: 'Senato romano',
    icona: 'alloro',
    colore: '#e0b354',
    intro:
      'Nel Senato si tramano pugnalate. I senatori leali difendono la Repubblica, i congiurati vogliono consegnarla al Tiranno, che siede tra voi.',
    buono: 'senatore leale',
    buoni: 'leali',
    cattivo: 'congiurato',
    cattivi: 'congiurati',
    capo: m('Tiranno'),
    presidente: m('Console'),
    cancelliere: m('Pretore'),
    leggeBuona: 'decreto leale',
    leggeCattiva: 'decreto dei congiurati',
    leggiBuone: 'decreti leali',
    leggiCattive: 'decreti dei congiurati',
    assemblea: 'il Senato',
    caos: 'Tumulto in piazza',
    poteri: {
      indaga: { nome: 'Interrogatorio', testo: 'scopre da che parte sta un senatore' },
      sbircia: { nome: 'Gli auspici', testo: 'guarda i prossimi tre decreti del mazzo' },
      nomina: { nome: 'Console straordinario', testo: 'sceglie chi sarà il prossimo Console' },
      elimina: { nome: "L'esilio", testo: 'manda in esilio un senatore, che esce dal gioco' },
    },
    vintoBuoni: 'La Repubblica è salva. I leali brindano nel Foro.',
    vintoCattivi: 'Il Tiranno prende Roma. I congiurati si spartiscono le ville.',
  },
  {
    id: 'pirati',
    titolo: "L'ammutinamento",
    luogo: 'Nave pirata',
    icona: 'nave',
    colore: '#4fb7c9',
    intro:
      'Sulla nave si vota tutto, anche chi comanda. I marinai fedeli vogliono arrivare al tesoro, gli ammutinati vogliono consegnare la nave al Pescecane, nascosto nella ciurma.',
    buono: 'marinaio fedele',
    buoni: 'fedeli',
    cattivo: 'ammutinato',
    cattivi: 'ammutinati',
    capo: m('Pescecane'),
    presidente: m('Capitano'),
    cancelliere: m('Quartiermastro'),
    leggeBuona: 'ordine della ciurma',
    leggeCattiva: 'ordine ammutinato',
    leggiBuone: 'ordini della ciurma',
    leggiCattive: 'ordini ammutinati',
    assemblea: 'la ciurma',
    caos: 'Rissa sul ponte',
    poteri: {
      indaga: { nome: 'Perquisizione', testo: 'fruga nella cuccetta di un marinaio e scopre da che parte sta' },
      sbircia: { nome: 'Il cannocchiale', testo: 'guarda i prossimi tre ordini del mazzo' },
      nomina: { nome: 'Passaggio di comando', testo: 'sceglie chi sarà il prossimo Capitano' },
      elimina: { nome: 'La passerella', testo: 'fa camminare un marinaio sulla passerella: esce dal gioco' },
    },
    vintoBuoni: 'Terra in vista! I fedeli si dividono il tesoro.',
    vintoCattivi: 'Il Pescecane sale al timone. I fedeli finiscono in mare.',
  },
  {
    id: 'astronave',
    titolo: 'Sabotaggio',
    luogo: 'Nave spaziale',
    icona: 'razzo',
    colore: '#9fb4ff',
    intro:
      "L'astronave è a metà viaggio e qualcuno la sta sabotando. L'equipaggio deve arrivare a casa, gli infiltrati lavorano per l'Androide, che si spaccia per umano.",
    buono: 'astronauta',
    buoni: 'astronauti',
    cattivo: 'infiltrato',
    cattivi: 'infiltrati',
    capo: m('Androide'),
    presidente: m('Comandante'),
    cancelliere: m('Pilota'),
    leggeBuona: 'protocollo sicuro',
    leggeCattiva: 'protocollo sabotato',
    leggiBuone: 'protocolli sicuri',
    leggiCattive: 'protocolli sabotati',
    assemblea: "l'equipaggio",
    caos: 'Avaria generale',
    poteri: {
      indaga: { nome: 'Scansione', testo: 'scansiona un membro e scopre da che parte sta' },
      sbircia: { nome: 'Diagnostica', testo: 'guarda i prossimi tre protocolli del mazzo' },
      nomina: { nome: 'Cambio di turno', testo: 'sceglie chi sarà il prossimo Comandante' },
      elimina: { nome: 'Camera stagna', testo: 'espelle un membro nello spazio: esce dal gioco' },
    },
    vintoBuoni: "L'astronave atterra. L'equipaggio scende sano e salvo.",
    vintoCattivi: "L'Androide prende i comandi. Rotta verso il suo pianeta.",
  },
  {
    id: 'corte',
    titolo: 'Il trono',
    luogo: 'Corte medievale',
    icona: 'corona',
    colore: '#c9a7ff',
    intro:
      "Il re è malato e la corte governa al posto suo. I cavalieri leali proteggono il regno, i cospiratori preparano il colpo di mano dell'Usurpatore, che sorride a tavola con voi.",
    buono: 'cavaliere leale',
    buoni: 'leali',
    cattivo: 'cospiratore',
    cattivi: 'cospiratori',
    capo: m('Usurpatore'),
    presidente: m('Reggente'),
    cancelliere: m('Siniscalco'),
    leggeBuona: 'editto del re',
    leggeCattiva: 'editto dei cospiratori',
    leggiBuone: 'editti del re',
    leggiCattive: 'editti dei cospiratori',
    assemblea: 'la corte',
    caos: 'Rivolta dei contadini',
    poteri: {
      indaga: { nome: 'Il confessore', testo: 'manda il confessore da un cortigiano e scopre da che parte sta' },
      sbircia: { nome: "L'astrologo", testo: 'guarda i prossimi tre editti del mazzo' },
      nomina: { nome: 'Investitura', testo: 'sceglie chi sarà il prossimo Reggente' },
      elimina: { nome: 'Le segrete', testo: 'rinchiude un cortigiano nelle segrete: esce dal gioco' },
    },
    vintoBuoni: 'Il re guarisce e trova il regno in ordine. Festa al castello.',
    vintoCattivi: "L'Usurpatore si mette la corona. I leali scappano dalla porta di servizio.",
  },
];

export const ambientazione = (id: AmbId) => AMBIENTAZIONI.find((a) => a.id === id) ?? AMBIENTAZIONI[0];

/** Quanti traditori (escluso il capo) per numero di giocatori. */
export const TRADITORI: Record<number, number> = { 5: 1, 6: 1, 7: 2, 8: 2, 9: 3, 10: 3 };

/** Poteri del presidente dopo la n-esima legge cattiva, per numero di giocatori. */
export function potereDopo(giocatori: number, cattive: number): Potere | null {
  const tabella: Record<number, Potere> =
    giocatori <= 6
      ? { 3: 'sbircia', 4: 'elimina', 5: 'elimina' }
      : giocatori <= 8
        ? { 2: 'indaga', 3: 'nomina', 4: 'elimina', 5: 'elimina' }
        : { 1: 'indaga', 2: 'indaga', 3: 'nomina', 4: 'elimina', 5: 'elimina' };
  return tabella[cattive] ?? null;
}

export const LEGGI_BUONE = 6;
export const LEGGI_CATTIVE = 11;
export const VINCE_BUONE = 5;
export const VINCE_CATTIVE = 6;
/** Dopo questa legge cattiva, se il capo viene eletto secondo, vincono i traditori. */
export const CAPO_PERICOLOSO = 3;
export const VETO_DA = 5;
export const CAOS_MAX = 3;

export type Varianti = {
  poteri: boolean;
  veto: boolean;
  votoSegreto: boolean;
  capoSa: boolean;
  rivela: boolean;
  diario: boolean;
};

export const VARIANTI_BASE: Varianti = { poteri: true, veto: true, votoSegreto: false, capoSa: false, rivela: false, diario: true };

export function descriviVarianti(a: Ambientazione): { id: keyof Varianti; nome: string; testo: string }[] {
  return [
    {
      id: 'poteri',
      nome: 'Poteri speciali',
      testo: `Alcuni ${a.leggiCattive} danno un potere ${a.presidente.al}. Spenti, la partita è più semplice.`,
    },
    {
      id: 'veto',
      nome: 'Veto',
      testo: `Dopo il quinto ${a.leggeCattiva}, ${a.cancelliere.il} può proporre di scartare entrambe le carte.`,
    },
    {
      id: 'diario',
      nome: 'Diario dei governi',
      testo: 'Il telefono ricorda chi ha governato e cosa è passato. Spento, dovete ricordarvelo voi.',
    },
    { id: 'votoSegreto', nome: 'Voto segreto', testo: 'Si vota passando il telefono invece che a mano alzata: si sa solo il risultato.' },
    {
      id: 'capoSa',
      nome: `${a.capo.n} informato`,
      testo: `${cap(a.capo.il)} conosce sempre ${gli(a.cattivi)}, anche nelle partite con più di 6 giocatori.`,
    },
    { id: 'rivela', nome: 'Ruolo rivelato', testo: 'Chi esce dal gioco mostra a tutti da che parte stava.' },
  ];
}

export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Articolo determinativo maschile plurale: "i leali", "gli infiltrati". */
export const gli = (parola: string) => (/^([aeiou]|s[^aeiou]|z|gn|ps|x)/i.test(parola) ? `gli ${parola}` : `i ${parola}`);
