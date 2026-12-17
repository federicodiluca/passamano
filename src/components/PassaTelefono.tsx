import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Icon from './Icon';
import { vibra } from '../lib/util';

type Props = {
  giocatori: string[];
  /** Cosa vede il giocatore i-esimo */
  contenuto: (i: number) => ComponentChildren;
  onFine: () => void;
  testoFine?: string;
};

/**
 * Il cuore di Passamano: mostra a turno una carta a ogni giocatore.
 * Tra un giocatore e l'altro c'è sempre una schermata neutra, così chi riceve il telefono
 * non vede la carta di chi l'aveva prima.
 */
export default function PassaTelefono({ giocatori, contenuto, onFine, testoFine = 'Tutti hanno visto la carta' }: Props) {
  const [indice, setIndice] = useState(0);
  const [visibile, setVisibile] = useState(false);
  const [chiude, setChiude] = useState(false);

  if (indice >= giocatori.length) {
    return (
      <div class="pass">
        <Icon nome="ok" size={48} class="muted" />
        <h2>{testoFine}</h2>
        <button class="btn primary block" onClick={onFine}>
          Avanti
        </button>
      </div>
    );
  }

  const nome = giocatori[indice];

  if (!visibile) {
    return (
      <div class="pass">
        <p class="muted" style="margin:0">
          Giocatore {indice + 1} di {giocatori.length}
        </p>
        <div class="passa-ico" aria-hidden="true">
          <Icon nome="logo" size={56} />
        </div>
        <p style="margin:0">Passa il telefono a</p>
        <div class="nome">{nome}</div>
        <button
          class="btn primary block"
          onClick={() => {
            vibra();
            setVisibile(true);
          }}
        >
          <Icon nome="occhio" /> Sono {nome}, mostra
        </button>
        <p class="muted small">Gli altri non devono guardare lo schermo.</p>
      </div>
    );
  }

  return (
    <div class="pass">
      <p class="muted" style="margin:0">{nome}, questa è la tua carta</p>
      <div class={`reveal-card ${chiude ? 'via' : ''}`}>{contenuto(indice)}</div>
      <button
        class="btn block"
        onClick={() => {
          if (chiude) return;
          setChiude(true);
          setTimeout(() => {
            setChiude(false);
            setVisibile(false);
            setIndice(indice + 1);
          }, 220);
        }}
      >
        <Icon nome="occhioChiuso" /> Ho visto, nascondi
      </button>
    </div>
  );
}
