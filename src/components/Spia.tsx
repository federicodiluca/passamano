import { useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import PassaTelefono from './PassaTelefono';
import Timer from './Timer';
import { luoghi, type Luogo } from '../data/luoghi';
import { aCaso, mescola, usePersistito, useSchermoAcceso, leggi, scrivi } from '../lib/util';

type Fase = 'setup' | 'carte' | 'gioco' | 'fine';
type Partita = { luogo: Luogo; ruoli: string[]; spie: number[]; primo: number };

export default function Spia() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [minuti, setMinuti] = usePersistito('spia:minuti', 8);
  const [numSpie, setNumSpie] = usePersistito('spia:spie', 1);
  const [fase, setFase] = useState<Fase>('setup');
  const [partita, setPartita] = useState<Partita | null>(null);
  useSchermoAcceso(fase !== 'setup');

  const n = giocatori.length;
  const spieEff = n >= 7 ? Math.min(2, numSpie) : 1;

  const avvia = () => {
    const usati = leggi<string[]>('spia:usati', []);
    let pool = luoghi.filter((l) => !usati.includes(l.nome));
    if (!pool.length) {
      pool = luoghi;
      scrivi('spia:usati', []);
    }
    const luogo = aCaso(pool);
    scrivi('spia:usati', [...leggi<string[]>('spia:usati', []), luogo.nome]);
    const ruoli = mescola([...luogo.ruoli, ...luogo.ruoli]).slice(0, n);
    const spie = mescola([...Array(n).keys()]).slice(0, spieEff);
    setPartita({ luogo, ruoli, spie, primo: Math.floor(Math.random() * n) });
    setFase('carte');
  };

  if (fase === 'carte' && partita) {
    return (
      <PassaTelefono
        giocatori={giocatori}
        testoFine="Tutti sanno dove siete. Quasi tutti."
        onFine={() => setFase('gioco')}
        contenuto={(i) =>
          partita.spie.includes(i) ? (
            <>
              <Icon nome="spia" size={56} />
              <div class="big" style="color:var(--danger)">Sei la spia</div>
              <p class="muted" style="margin:0">Non sai dove siete. Ascolta le domande e scoprilo senza farti beccare.</p>
            </>
          ) : (
            <>
              <p class="muted" style="margin:0">Siete in</p>
              <div class="big">{partita.luogo.nome}</div>
              <p style="margin:0">
                Il tuo ruolo: <strong>{partita.ruoli[i]}</strong>
              </p>
            </>
          )
        }
      />
    );
  }

  if (fase === 'gioco' && partita) {
    return (
      <div>
        <div class="card center">
          <p class="muted" style="margin:0">Fa la prima domanda</p>
          <div style="font:800 2rem var(--font-display);margin:4px 0">{giocatori[partita.primo]}</div>
          <p class="small muted" style="margin:0">Chi risponde fa la domanda successiva a qualcun altro.</p>
        </div>
        <Timer secondiIniziali={minuti * 60} />
        <details class="regole">
          <summary>
            <Icon nome="pin" /> Tutti i luoghi possibili
          </summary>
          <div class="chips" style="margin-bottom:12px">
            {luoghi.map((l) => (
              <span class="chip" style="cursor:default">
                {l.nome}
              </span>
            ))}
          </div>
        </details>
        <button class="btn primary block" onClick={() => setFase('fine')}>
          <Icon nome="occhio" /> Rivela
        </button>
      </div>
    );
  }

  if (fase === 'fine' && partita) {
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          <Icon nome="spia" size={48} />
          <p class="muted" style="margin:6px 0 0">{partita.spie.length > 1 ? 'Le spie erano' : 'La spia era'}</p>
          <div class="big" style="color:var(--danger)">{partita.spie.map((i) => giocatori[i]).join(' e ')}</div>
          <p style="margin:0">
            Eravate in: <strong>{partita.luogo.nome}</strong>
          </p>
        </div>
        <div class="stack">
          <button class="btn primary block" onClick={avvia}>
            <Icon nome="rigioca" /> Nuova partita
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
            Cambia impostazioni
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <details class="regole">
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>Tutti ricevono lo stesso luogo e un ruolo, tranne la spia, che non sa dove siete.</li>
          <li>A turno ci si fa domande sul luogo, senza essere troppo espliciti: la spia ascolta e cerca di capire.</li>
          <li>In qualsiasi momento si può accusare qualcuno e votare. Se la spia viene scoperta, vince il gruppo.</li>
          <li>La spia può fermare il gioco e dire il luogo: se indovina, vince lei.</li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />
      <div class="card stack">
        <div class="row">
          <span class="grow">
            <strong>Minuti</strong>
          </span>
          <div class="stepper">
            <button class="icon-btn" aria-label="Meno minuti" onClick={() => setMinuti(Math.max(3, minuti - 1))}>
              <Icon nome="meno" />
            </button>
            <span class="val">{minuti}</span>
            <button class="icon-btn" aria-label="Più minuti" onClick={() => setMinuti(Math.min(15, minuti + 1))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
        <div class="row">
          <span class="grow">
            <strong>Spie</strong> <span class="muted small">(2 solo da 7 giocatori)</span>
          </span>
          <div class="chips">
            {[1, 2].map((k) => (
              <button class="chip" aria-pressed={spieEff === k} disabled={k === 2 && n < 7} onClick={() => setNumSpie(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>
      </div>
      <button class="btn primary block" disabled={n < 3} onClick={avvia}>
        <Icon nome="play" /> Distribuisci le carte
      </button>
    </div>
  );
}
