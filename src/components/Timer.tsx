import { useEffect, useState } from 'preact/hooks';
import Icon from './Icon';
import { formattaTempo, vibra, suona, sbloccaAudio } from '../lib/util';

/** Timer semplice con durata regolabile a passi di 30 secondi. */
export default function Timer({ secondiIniziali = 180 }: { secondiIniziali?: number }) {
  const [durata, setDurata] = useState(secondiIniziali);
  const [resta, setResta] = useState(secondiIniziali);
  const [va, setVa] = useState(false);

  useEffect(() => {
    if (!va) return;
    const t = setInterval(() => {
      setResta((r) => {
        if (r <= 1) {
          setVa(false);
          vibra([200, 100, 200, 100, 400]);
          suona();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [va]);

  const cambia = (delta: number) => {
    const d = Math.max(30, Math.min(900, durata + delta));
    setDurata(d);
    if (!va) setResta(d);
  };

  return (
    <div class="card soft">
      <div class="row">
        <Icon nome="timer" />
        <span class="grow" style={`font:800 2rem var(--font-display);${resta === 0 ? 'color:var(--danger)' : ''}`}>
          {resta === 0 ? 'Tempo!' : formattaTempo(resta)}
        </span>
        {!va && (
          <>
            <button class="icon-btn" aria-label="Meno 30 secondi" onClick={() => cambia(-30)}>
              <Icon nome="meno" />
            </button>
            <button class="icon-btn" aria-label="Più 30 secondi" onClick={() => cambia(30)}>
              <Icon nome="piu" />
            </button>
          </>
        )}
      </div>
      <div class="row" style="margin-top:12px">
        <button
          class="btn primary grow"
          onClick={() => {
            sbloccaAudio();
            if (resta === 0) {
              setResta(durata);
              setVa(true);
            } else setVa(!va);
          }}
        >
          {va ? 'Pausa' : resta === durata ? 'Avvia' : resta === 0 ? 'Ricomincia' : 'Riprendi'}
        </button>
        <button class="btn" onClick={() => (setVa(false), setResta(durata))}>
          Azzera
        </button>
      </div>
    </div>
  );
}
