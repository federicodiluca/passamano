import { useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import PassaTelefono from './PassaTelefono';
import Timer from './Timer';
import { categorie } from '../data/parole';
import { ICONE } from '../data/mazzi';
import { aCaso, leggi, scrivi, usePersistito, useSchermoAcceso, mescola } from '../lib/util';

type Modalita = 'classica' | 'undercover';
type Partita = {
  parola: string;
  simile: string;
  categoria: string;
  impostori: number[];
  primo: number;
};
type Fase = 'setup' | 'carte' | 'gioco' | 'fine';

function nuovaPartita(n: number, numImpostori: number, catIds: string[]): Partita {
  const scelte = categorie.filter((c) => catIds.includes(c.id));
  const tutte = scelte.flatMap((c) => c.coppie.map((cp) => ({ cp, cat: c.nome })));
  const usate = leggi<string[]>('impostore:usate', []);
  let pool = tutte.filter((x) => !usate.includes(x.cp[0]));
  if (pool.length === 0) {
    pool = tutte;
    scrivi('impostore:usate', []);
  }
  const { cp, cat } = aCaso(pool);
  // a volte la parola "vera" è la seconda della coppia, così non è sempre la stessa
  const [parola, simile] = Math.random() < 0.5 ? cp : [cp[1], cp[0]];
  scrivi('impostore:usate', [...leggi<string[]>('impostore:usate', []), cp[0]].slice(-200));
  const impostori = mescola([...Array(n).keys()]).slice(0, numImpostori);
  return { parola, simile, categoria: cat, impostori, primo: Math.floor(Math.random() * n) };
}

export default function Impostore() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [catIds, setCatIds] = usePersistito<string[]>('impostore:categorie', categorie.map((c) => c.id));
  const [numImpostori, setNumImpostori] = usePersistito('impostore:numero', 1);
  const [modalita, setModalita] = usePersistito<Modalita>('impostore:modalita', 'classica');
  const [indizio, setIndizio] = usePersistito('impostore:indizio', true);
  const [fase, setFase] = useState<Fase>('setup');
  const [partita, setPartita] = useState<Partita | null>(null);
  useSchermoAcceso(fase !== 'setup');

  const n = giocatori.length;
  const maxImpostori = Math.max(1, Math.floor((n - 1) / 2));
  const impostoriEff = Math.min(numImpostori, maxImpostori);
  const puoIniziare = n >= 3 && catIds.length > 0;

  const avvia = () => {
    setPartita(nuovaPartita(n, impostoriEff, catIds));
    setFase('carte');
  };

  if (fase === 'carte' && partita) {
    return (
      <PassaTelefono
        giocatori={giocatori}
        testoFine="Tutti hanno la loro parola"
        onFine={() => setFase('gioco')}
        contenuto={(i) => {
          const impostore = partita.impostori.includes(i);
          if (impostore && modalita === 'classica') {
            return (
              <>
                <Icon nome="maschera" size={56} class="accent" />
                <div class="big" style="color:var(--accent)">Sei l'impostore</div>
                {indizio ? (
                  <p>
                    Categoria: <strong>{partita.categoria}</strong>
                  </p>
                ) : (
                  <p class="muted">Non conosci la parola. Ascolta e bluffa.</p>
                )}
              </>
            );
          }
          return (
            <>
              <p class="muted" style="margin:0">La parola segreta è</p>
              <div class="big">{impostore ? partita.simile : partita.parola}</div>
              {modalita === 'classica' && <p class="muted small">Categoria: {partita.categoria}</p>}
            </>
          );
        }}
      />
    );
  }

  if (fase === 'gioco' && partita) {
    return (
      <div>
        <div class="card center">
          <p class="muted" style="margin:0">Inizia</p>
          <div style="font:800 2.2rem var(--font-display);margin:4px 0 8px">{giocatori[partita.primo]}</div>
          <p style="margin:0">poi si prosegue in senso orario.</p>
        </div>
        <div class="card soft">
          <h3>Come si gioca il turno</h3>
          <ul style="margin:0;padding-left:1.2em">
            <li>A turno ognuno dice una parola legata alla parola segreta.</li>
            <li>Né troppo ovvia (l'impostore capirebbe) né troppo vaga (sembreresti tu l'impostore).</li>
            <li>Dopo uno o due giri si vota chi è l'impostore.</li>
            {modalita === 'classica' && <li>Se l'impostore viene scoperto, può ancora vincere indovinando la parola.</li>}
            {modalita === 'undercover' && <li>Attenzione: l'impostore ha una parola simile e non sa di esserlo.</li>}
          </ul>
        </div>
        <Timer secondiIniziali={120} />
        <button class="btn primary block" onClick={() => setFase('fine')}>
          <Icon nome="occhio" /> Rivela la soluzione
        </button>
      </div>
    );
  }

  if (fase === 'fine' && partita) {
    const nomi = partita.impostori.map((i) => giocatori[i]);
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          <p class="muted" style="margin:0">{nomi.length > 1 ? 'Gli impostori erano' : "L'impostore era"}</p>
          <div class="big" style="color:var(--accent)">{nomi.join(' e ')}</div>
          <p style="margin:0">
            Parola: <strong>{partita.parola}</strong>
            {modalita === 'undercover' && (
              <>
                {' '}
                · impostore: <strong>{partita.simile}</strong>
              </>
            )}
          </p>
        </div>
        <div class="stack">
          <button class="btn primary block" onClick={avvia}>
            <Icon nome="rigioca" /> Nuova parola, stessi giocatori
          </button>
          <button class="btn block" onClick={() => setFase('setup')}>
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
          <li>Il telefono passa di mano: tutti vedono la stessa parola segreta, tranne l'impostore.</li>
          <li>A turno ognuno dice una parola collegata. L'impostore deve bluffare e capire di cosa si parla.</li>
          <li>Alla fine si vota. Vincono i giocatori se scoprono l'impostore, altrimenti vince lui.</li>
          <li>
            Variante <strong>Undercover</strong>: l'impostore riceve una parola simile (es. Pizza e Piadina) e non sa di
            essere l'impostore.
          </li>
        </ul>
      </details>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />

      <div class="card">
        <h3>Modalità</h3>
        <div class="chips" style="margin-bottom:12px">
          <button class="chip" aria-pressed={modalita === 'classica'} onClick={() => setModalita('classica')}>
            <Icon nome="maschera" size={16} /> Classica
          </button>
          <button class="chip" aria-pressed={modalita === 'undercover'} onClick={() => setModalita('undercover')}>
            <Icon nome="occhioChiuso" size={16} /> Undercover
          </button>
        </div>
        {modalita === 'classica' && (
          <label class="row" style="cursor:pointer">
            <input type="checkbox" checked={indizio} onChange={() => setIndizio(!indizio)} style="width:22px;height:22px" />
            <span class="grow">L'impostore vede la categoria</span>
          </label>
        )}

        <div class="row" style="margin-top:16px">
          <span class="grow">
            <strong>Impostori</strong>
            {n >= 3 && <span class="muted small"> (massimo {maxImpostori})</span>}
          </span>
          <div class="stepper">
            <button class="icon-btn" aria-label="Meno impostori" onClick={() => setNumImpostori(Math.max(1, impostoriEff - 1))}>
              <Icon nome="meno" />
            </button>
            <span class="val">{impostoriEff}</span>
            <button class="icon-btn" aria-label="Più impostori" onClick={() => setNumImpostori(Math.min(maxImpostori, impostoriEff + 1))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="row" style="margin-bottom:10px">
          <h3 class="grow" style="margin:0">Categorie</h3>
          <button
            class="chip"
            onClick={() => setCatIds(catIds.length === categorie.length ? [] : categorie.map((c) => c.id))}
          >
            {catIds.length === categorie.length ? 'Nessuna' : 'Tutte'}
          </button>
        </div>
        <div class="chips">
          {categorie.map((c) => {
            const on = catIds.includes(c.id);
            return (
              <button
                key={c.id}
                class="chip"
                aria-pressed={on}
                onClick={() => setCatIds(on ? catIds.filter((x) => x !== c.id) : [...catIds, c.id])}
              >
                <Icon nome={ICONE[c.id] ?? 'dado'} size={16} />
                {c.nome}
              </button>
            );
          })}
        </div>
      </div>

      <button class="btn primary block" disabled={!puoIniziare} onClick={avvia}>
        <Icon nome="play" /> Distribuisci le parole
      </button>
    </div>
  );
}
