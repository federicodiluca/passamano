import { useState } from 'preact/hooks';
import Icon from './Icon';

type Props = {
  giocatori: string[];
  onChange: (g: string[]) => void;
  minimo: number;
  massimo?: number;
};

/** Elenco dei partecipanti, condiviso tra tutti i giochi (si ricorda tra una partita e l'altra). */
export default function Giocatori({ giocatori, onChange, minimo, massimo = 20 }: Props) {
  const [nuovo, setNuovo] = useState('');

  const aggiungi = (e?: Event) => {
    e?.preventDefault();
    const nome = nuovo.trim();
    if (!nome || giocatori.length >= massimo) return;
    let finale = nome;
    let n = 2;
    while (giocatori.some((g) => g.toLowerCase() === finale.toLowerCase())) finale = `${nome} ${n++}`;
    onChange([...giocatori, finale]);
    setNuovo('');
  };

  const mancano = Math.max(0, minimo - giocatori.length);

  return (
    <div class="card">
      <div class="row" style="margin-bottom:12px">
        <h3 class="grow" style="margin:0">Giocatori</h3>
        <span class="badge"><Icon nome="persone" size={14} /> {giocatori.length}</span>
      </div>
      <form class="row" onSubmit={aggiungi} style="margin-bottom:12px">
        <input
          type="text"
          class="grow"
          placeholder="Nome"
          value={nuovo}
          maxLength={20}
          enterKeyHint="done"
          autoComplete="off"
          onInput={(e) => setNuovo((e.target as HTMLInputElement).value)}
        />
        <button type="submit" class="icon-btn" aria-label="Aggiungi giocatore" disabled={!nuovo.trim()}>
          <Icon nome="piu" />
        </button>
      </form>
      {giocatori.length > 0 && (
        <ul class="list">
          {giocatori.map((g, i) => (
            <li key={g}>
              <span class="grow">{g}</span>
              <button
                type="button"
                class="icon-btn"
                aria-label={`Togli ${g}`}
                onClick={() => onChange(giocatori.filter((_, j) => j !== i))}
              >
                <Icon nome="chiudi" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {mancano > 0 && (
        <p class="muted small" style="margin:10px 0 0">
          {mancano === 1 ? 'Serve ancora 1 giocatore.' : `Servono almeno altri ${mancano} giocatori.`}
        </p>
      )}
    </div>
  );
}
