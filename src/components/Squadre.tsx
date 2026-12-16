import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Icon from './Icon';
import { mescola, suona, vibra, formattaTempo, sbloccaAudio } from '../lib/util';

export const SQUADRE = [
  { nome: 'Rossi', colore: '#ff6b6b' },
  { nome: 'Blu', colore: '#7cc6ff' },
  { nome: 'Verdi', colore: '#6fd6a2' },
];

/** Divide i giocatori in k squadre a caso, il più possibile pari. */
export function formaSquadre(giocatori: string[], k: number): string[][] {
  const s: string[][] = Array.from({ length: k }, () => []);
  mescola(giocatori).forEach((g, i) => s[i % k].push(g));
  return s;
}

/** Chi gioca al turno t: le squadre si alternano e dentro ogni squadra si gira. */
export function turnoDi(squadre: string[][], t: number) {
  const k = squadre.length;
  if (!k) return { squadra: 0, giocatore: '' };
  const s = t % k;
  const membri = squadre[s];
  return { squadra: s, giocatore: membri.length ? membri[Math.floor(t / k) % membri.length] : '' };
}

export function NomeSquadra({ i }: { i: number }) {
  return (
    <span class="nome-squadra" style={`--c:${SQUADRE[i].colore}`}>
      {SQUADRE[i].nome}
    </span>
  );
}

/** Scelta del numero di squadre e composizione (rimescolabile). */
export function ComponiSquadre({ giocatori, squadre, setSquadre }: {
  giocatori: string[];
  squadre: string[][];
  setSquadre: (s: string[][]) => void;
}) {
  const k = squadre.length || 2;
  const coerenti =
    squadre.flat().length === giocatori.length && giocatori.every((g) => squadre.flat().includes(g));
  useEffect(() => {
    if (!coerenti && giocatori.length >= 2) setSquadre(formaSquadre(giocatori, Math.min(k, Math.floor(giocatori.length / 2) || 2)));
  }, [giocatori.join('|')]);

  if (giocatori.length < 4) return <p class="muted small">Servono almeno 4 giocatori per fare due squadre.</p>;

  return (
    <div class="card">
      <div class="row" style="margin-bottom:10px">
        <h3 class="grow" style="margin:0">Squadre</h3>
        {[2, 3].map((n) => (
          <button class="chip" aria-pressed={k === n} disabled={giocatori.length < n * 2} onClick={() => setSquadre(formaSquadre(giocatori, n))}>
            {n}
          </button>
        ))}
      </div>
      <div class="squadre">
        {squadre.map((membri, i) => (
          <div class="squadra" style={`--c:${SQUADRE[i].colore}`}>
            <strong>{SQUADRE[i].nome}</strong>
            <span class="small">{membri.join(', ')}</span>
          </div>
        ))}
      </div>
      <button class="chip" style="margin-top:10px" onClick={() => setSquadre(formaSquadre(giocatori, k))}>
        <Icon nome="mescola" size={14} /> Rimescola
      </button>
    </div>
  );
}

export type Azione = { id: string; etichetta: string; icona: string; stile?: string };

/**
 * Turno a tempo con una carta alla volta e i pulsanti delle azioni (indovinata, passo...).
 * Il genitore decide cosa fare a ogni azione e quando il mazzo è finito.
 */
export function TurnoATempo({ durata, carta, azioni, onAzione, onFine, intestazione, finito }: {
  durata: number;
  carta: ComponentChildren;
  azioni: Azione[];
  onAzione: (id: string) => void;
  onFine: () => void;
  intestazione?: ComponentChildren;
  finito?: boolean;
}) {
  const [resta, setResta] = useState(durata);
  const [lampo, setLampo] = useState('');
  useEffect(() => {
    sbloccaAudio();
    const t = setInterval(() => setResta((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (resta <= 0) {
      vibra([300, 100, 300]);
      suona([660, 520, 392], 0.22);
      onFine();
    } else if (resta <= 5) suona([1200], 0.05);
  }, [resta]);
  useEffect(() => {
    if (finito) onFine();
  }, [finito]);

  return (
    <div class={`turno ${lampo}`}>
      <div class="row" style="margin-bottom:10px">
        <span class="grow">{intestazione}</span>
        <span class="tempo-turno" style={resta <= 5 ? 'color:var(--danger)' : ''}>
          <Icon nome="timer" size={18} /> {formattaTempo(Math.max(0, resta))}
        </span>
      </div>
      <div class="carta-turno">{carta}</div>
      <div class="azioni-turno" style={`grid-template-columns:repeat(${azioni.length},1fr)`}>
        {azioni.map((a) => (
          <button
            class="btn"
            style={a.stile}
            onClick={() => {
              setLampo('lampo-' + a.id);
              setTimeout(() => setLampo(''), 250);
              onAzione(a.id);
            }}
          >
            <Icon nome={a.icona} /> {a.etichetta}
          </button>
        ))}
      </div>
    </div>
  );
}
