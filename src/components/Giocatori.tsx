import { useState } from 'preact/hooks';
import Icon from './Icon';
import { usePersistito } from '../lib/util';

type Props = {
  giocatori: string[];
  onChange: (g: string[]) => void;
  minimo: number;
  massimo?: number;
};

/** Elenco dei partecipanti, condiviso tra tutti i giochi (si ricorda tra una partita e l'altra). */
export default function Giocatori({ giocatori, onChange, minimo, massimo = 20 }: Props) {
  const [nuovo, setNuovo] = useState('');
  const [gruppi, setGruppi] = usePersistito<Record<string, string[]>>('gruppi', {});
  const [gestisci, setGestisci] = useState(false);
  const nomiGruppi = Object.keys(gruppi);
  const salvaGruppo = () => {
    const nome = prompt('Nome del gruppo (es. Amici, Famiglia, 3A)')?.trim();
    if (nome) setGruppi({ ...gruppi, [nome]: giocatori });
  };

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
        <ul class="list lista-giocatori">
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
      {(nomiGruppi.length > 0 || giocatori.length > 1) && (
        <div class="gruppi">
          <p class="sezione-titolo" style="margin:14px 0 8px">Gruppi salvati</p>
          <div class="chips">
            {nomiGruppi.map((g) => (
              <button
                class="chip"
                onClick={() =>
                  gestisci
                    ? confirm(`Eliminare il gruppo "${g}"?`) &&
                      setGruppi(Object.fromEntries(Object.entries(gruppi).filter(([k]) => k !== g)))
                    : onChange(gruppi[g].slice(0, massimo))
                }
              >
                <Icon nome={gestisci ? 'cestino' : 'persone'} size={14} /> {g} ({gruppi[g].length})
              </button>
            ))}
            {giocatori.length > 1 && !gestisci && (
              <button class="chip" onClick={salvaGruppo}>
                <Icon nome="piu" size={14} /> Salva questi
              </button>
            )}
            {nomiGruppi.length > 0 && (
              <button class="chip" onClick={() => setGestisci(!gestisci)}>
                {gestisci ? 'Fatto' : 'Modifica'}
              </button>
            )}
            {giocatori.length > 0 && !gestisci && (
              <button class="chip" onClick={() => confirm('Togliere tutti i giocatori dall\'elenco?') && onChange([])}>
                <Icon nome="cestino" size={14} /> Svuota
              </button>
            )}
          </div>
        </div>
      )}
      {mancano > 0 && (
        <p class="muted small" style="margin:10px 0 0">
          {mancano === 1 ? 'Serve ancora 1 giocatore.' : `Servono almeno altri ${mancano} giocatori.`}
        </p>
      )}
    </div>
  );
}
