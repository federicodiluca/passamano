// Temi e livelli di Storie Nere: nome, icona e colore per filtri, elenco e schede.

export const TEMI = {
  classiche: { nome: 'Classiche', icona: 'lampadina', colore: '#f2b544' },
  gialli: { nome: 'Gialli', icona: 'impronta', colore: '#ff9f6b' },
  nere: { nome: 'Nere', icona: 'teschio', colore: '#ff6b8a' },
  medievale: { nome: 'Medievali', icona: 'castello', colore: '#c9a7ff' },
  storia: { nome: 'Storia vera', icona: 'clessidra', colore: '#7cc6ff' },
  curiosita: { nome: 'Curiosità e usanze', icona: 'scintilla', colore: '#ffb3d1' },
  animali: { nome: 'Animali', icona: 'zampa', colore: '#a5e07a' },
  scienza: { nome: 'Scienza e natura', icona: 'atomo', colore: '#6fd6a2' },
  assurde: { nome: 'Assurde', icona: 'risata', colore: '#ffd166' },
} as const;

export type TemaId = keyof typeof TEMI;
export const ID_TEMI = Object.keys(TEMI) as TemaId[];

export const LIVELLI: Record<number, { nome: string; colore: string }> = {
  1: { nome: 'Facile', colore: '#6fd6a2' },
  2: { nome: 'Media', colore: '#f2b544' },
  3: { nome: 'Difficile', colore: '#ff6b6b' },
};
