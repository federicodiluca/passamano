import { useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import PassaTelefono from './PassaTelefono';
import { categorie } from '../data/parole';
import { ICONE } from '../data/mazzi';
import { aCaso, leggi, scrivi, usePersistito, useSchermoAcceso, mescola } from '../lib/util';

type Partita = {
  parola: string;
  simile: string;
  categoria: string;
  impostori: number[];
  undercover: number[];
  primo: number;
};
type Fase = 'setup' | 'scrivi' | 'carte' | 'gioco' | 'fine';
type Fonte = 'mazzo' | 'nostre';

function nuovaPartita(n: number, numImpostori: number, numUndercover: number, catIds: string[]): Partita {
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
  const ordine = mescola([...Array(n).keys()]);
  return {
    parola,
    simile,
    categoria: cat,
    impostori: ordine.slice(0, numImpostori),
    undercover: ordine.slice(numImpostori, numImpostori + numUndercover),
    primo: Math.floor(Math.random() * n),
  };
}

/** Parola scritta da un giocatore: chi scrive non può essere l'impostore. */
function partitaNostra(
  n: number,
  numImpostori: number,
  numUndercover: number,
  scrittore: number,
  parola: string,
  simile: string,
  indizio: string,
): Partita {
  const ordine = mescola([...Array(n).keys()].filter((i) => i !== scrittore));
  return {
    parola,
    simile,
    categoria: indizio,
    impostori: ordine.slice(0, numImpostori),
    undercover: ordine.slice(numImpostori, numImpostori + numUndercover),
    primo: Math.floor(Math.random() * n),
  };
}

export default function Impostore() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [catIds, setCatIds] = usePersistito<string[]>(
    'impostore:categorie',
    categorie.map((c) => c.id),
  );
  const [numImpostori, setNumImpostori] = usePersistito('impostore:numero', 1);
  const [numUndercover, setNumUndercover] = usePersistito('impostore:undercover', 0);
  const [indizio, setIndizio] = usePersistito('impostore:indizio', true);
  const [nemiciIniziano, setNemiciIniziano] = usePersistito('impostore:nemiciIniziano', true);
  const [diciRuolo, setDiciRuolo] = usePersistito('impostore:diciRuolo', false);
  const [votati, setVotati] = useState<number[]>([]);
  const [fonte, setFonte] = usePersistito<Fonte>('impostore:fonte', 'mazzo');
  const [fase, setFase] = useState<Fase>('setup');
  const [mano, setMano] = useState(0);
  const [bozza, setBozza] = useState({ parola: '', simile: '', indizio: '' });
  const [partita, setPartita] = useState<Partita | null>(null);
  useSchermoAcceso(fase !== 'setup');

  const n = giocatori.length;
  // tra impostori e undercover devono restare sempre più giocatori normali che "nemici"
  const maxNemici = Math.max(1, Math.floor((n - 1) / 2));
  const undercoverEff = Math.min(numUndercover, maxNemici);
  const impostoriEff = Math.max(undercoverEff ? 0 : 1, Math.min(numImpostori, maxNemici - undercoverEff));
  const puoIniziare = n >= 3 && (fonte === 'nostre' || catIds.length > 0);
  const scrittore = n ? mano % n : 0;

  /** Se impostori e undercover non possono iniziare, il primo si sceglie tra gli altri. */
  const conPrimo = (p: Partita): Partita => {
    if (nemiciIniziano) return p;
    const nemici = [...p.impostori, ...(p.undercover ?? [])];
    const ok = [...Array(n).keys()].filter((i) => !nemici.includes(i));
    return ok.length ? { ...p, primo: aCaso(ok) } : p;
  };

  const avvia = () => {
    setVotati([]);
    if (fonte === 'nostre') {
      setBozza({ parola: '', simile: '', indizio: '' });
      setFase('scrivi');
      return;
    }
    setPartita(conPrimo(nuovaPartita(n, impostoriEff, undercoverEff, catIds)));
    setFase('carte');
  };

  if (fase === 'scrivi') {
    const okUndercover = !undercoverEff || bozza.simile.trim();
    const campo = (k: 'parola' | 'simile' | 'indizio', etichetta: string, ph: string) => (
      <div style="margin-bottom:12px">
        <label style="font-weight:700;display:block;margin-bottom:6px">{etichetta}</label>
        <input
          type="text"
          maxLength={40}
          autoComplete="off"
          placeholder={ph}
          value={bozza[k]}
          onInput={(e) => setBozza({ ...bozza, [k]: (e.target as HTMLInputElement).value })}
        />
      </div>
    );
    return (
      <div>
        <div class="pass" style="min-height:auto;padding:14px 0">
          <p class="muted" style="margin:0">
            Gli altri non guardano. Passa il telefono a
          </p>
          <div class="nome">{giocatori[scrittore]}</div>
          <p class="muted small" style="margin:0">
            Scrivi la parola segreta. Giocherai anche tu, ma non potrai essere l'impostore.
          </p>
        </div>
        <div class="card">
          {campo('parola', 'Parola segreta', 'Es. Carbonara')}
          {undercoverEff > 0 && campo('simile', "Parola simile per l'undercover", 'Es. Amatriciana')}
          {impostoriEff > 0 && indizio && campo('indizio', "Indizio per l'impostore (facoltativo)", 'Es. Cibo')}
        </div>
        <div class="stack">
          <button
            class="btn primary block"
            disabled={!bozza.parola.trim() || !okUndercover}
            onClick={() => {
              setPartita(
                conPrimo(
                  partitaNostra(n, impostoriEff, undercoverEff, scrittore, bozza.parola.trim(), bozza.simile.trim(), bozza.indizio.trim()),
                ),
              );
              setMano(mano + 1);
              setFase('carte');
            }}
          >
            <Icon nome="occhioChiuso" /> Fatto, distribuisci
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
            <Icon nome="indietro" /> Indietro
          </button>
        </div>
      </div>
    );
  }

  if (fase === 'carte' && partita) {
    return (
      <PassaTelefono
        giocatori={giocatori}
        testoFine="Tutti hanno la loro parola"
        onFine={() => setFase('gioco')}
        contenuto={(i) => {
          const impostore = partita.impostori.includes(i);
          const undercover = (partita.undercover ?? []).includes(i);
          if (impostore) {
            return (
              <>
                <Icon nome="maschera" size={56} class="accent" />
                <div class="big" style="color:var(--accent)">
                  Sei l'impostore
                </div>
                {indizio && partita.categoria ? (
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
              {undercover && diciRuolo && (
                <>
                  <Icon nome="occhioChiuso" size={48} />
                  <div class="big" style="color:var(--impostore)">
                    Sei undercover
                  </div>
                  <p class="muted small" style="margin:0">
                    La tua parola è simile a quella degli altri: confonditi.
                  </p>
                </>
              )}
              <p class="muted" style="margin:0">
                {undercover && diciRuolo ? 'La tua parola è' : 'La parola segreta è'}
              </p>
              <div class="big">{undercover ? partita.simile : partita.parola}</div>
              {partita.impostori.length > 0 && indizio && partita.categoria && <p class="muted small">Categoria: {partita.categoria}</p>}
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
          <p class="muted" style="margin:0">
            Inizia
          </p>
          <div style="font:800 2.2rem var(--font-display);margin:4px 0 8px">{giocatori[partita.primo]}</div>
          <p style="margin:0">poi si prosegue in senso orario.</p>
        </div>
        <div class="card soft">
          <h3>Come si gioca il turno</h3>
          <ul style="margin:0;padding-left:1.2em">
            <li>A turno ognuno dice una parola legata alla parola segreta.</li>
            <li>Né troppo ovvia (l'impostore capirebbe) né troppo vaga (sembreresti tu l'impostore).</li>
            <li>Dopo uno o due giri si vota chi è l'impostore.</li>
            {partita.impostori.length > 0 && <li>Se l'impostore viene scoperto, può ancora vincere indovinando la parola.</li>}
            {(partita.undercover ?? []).length > 0 && (
              <li>Attenzione: c'è anche chi ha una parola simile e non sa di essere l'undercover.</li>
            )}
          </ul>
        </div>
        {(() => {
          const und = partita.undercover ?? [];
          const nemici = [...partita.impostori, ...und];
          const trovati = votati.filter((i) => nemici.includes(i)).length;
          const finiti = trovati === nemici.length;
          const ruolo = (i: number) => (partita.impostori.includes(i) ? 'impostore' : und.includes(i) ? 'undercover' : 'innocente');
          return (
            <div class="card">
              <h3 style="margin-top:0">Votazione</h3>
              <p class="muted small" style="margin-top:0">
                Votate a voce, poi toccate il nome di chi è stato scelto: si scopre solo il suo ruolo.
              </p>
              {votati.length > 0 && (
                <ul class="lista-carte" style="margin-bottom:10px">
                  {votati.map((i) => (
                    <li>
                      <span class="grow">{giocatori[i]}</span>
                      <strong
                        style={`color:var(${ruolo(i) === 'innocente' ? '--muted' : ruolo(i) === 'impostore' ? '--accent' : '--impostore'})`}
                      >
                        {ruolo(i) === 'innocente' ? 'innocente' : ruolo(i) === 'impostore' ? "era l'impostore" : 'era undercover'}
                      </strong>
                    </li>
                  ))}
                </ul>
              )}
              {!finiti ? (
                <>
                  <div class="chips">
                    {giocatori.map((g, i) =>
                      votati.includes(i) ? null : (
                        <button class="chip" onClick={() => setVotati([...votati, i])}>
                          {g}
                        </button>
                      ),
                    )}
                  </div>
                  <p class="muted small" style="margin:10px 0 0">
                    Ne restano da scoprire: {nemici.length - trovati}
                  </p>
                </>
              ) : (
                <p style="margin:0">
                  <strong>Tutti scoperti!</strong> Gli innocenti hanno vinto.
                </p>
              )}
            </div>
          );
        })()}
        <button class="btn primary block" onClick={() => setFase('fine')}>
          <Icon nome="occhio" /> Rivela tutta la soluzione
        </button>
      </div>
    );
  }

  if (fase === 'fine' && partita) {
    const imp = partita.impostori.map((i) => giocatori[i]);
    const und = (partita.undercover ?? []).map((i) => giocatori[i]);
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          {imp.length > 0 && (
            <>
              <p class="muted" style="margin:0">
                {imp.length > 1 ? 'Gli impostori erano' : "L'impostore era"}
              </p>
              <div class="big" style="color:var(--accent)">
                {imp.join(' e ')}
              </div>
            </>
          )}
          {und.length > 0 && (
            <>
              <p class="muted" style="margin:0">
                {und.length > 1 ? 'Gli undercover erano' : "L'undercover era"}
              </p>
              <div class="big" style="color:var(--impostore)">
                {und.join(' e ')}
              </div>
            </>
          )}
          <p style="margin:0">
            Parola: <strong>{partita.parola}</strong>
            {und.length > 0 && (
              <>
                {' '}
                · undercover: <strong>{partita.simile}</strong>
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
            Si possono aggiungere degli <strong>undercover</strong>: ricevono una parola simile (es. Pizza e Piadina) e non sanno di essere
            diversi. Impostori e undercover si possono mischiare.
          </li>
        </ul>
      </details>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />

      <div class="card">
        <h3>Chi c'è contro di voi</h3>
        <div class="row" style="margin-top:12px">
          <span class="grow">
            <strong>Impostori</strong>
            <br />
            <span class="muted small">non conoscono la parola e lo sanno</span>
          </span>
          <div class="stepper">
            <button
              class="icon-btn"
              aria-label="Meno: Impostori"
              onClick={() => setNumImpostori(Math.max(undercoverEff ? 0 : 1, impostoriEff - 1))}
            >
              <Icon nome="meno" />
            </button>
            <span class="val">{impostoriEff}</span>
            <button
              class="icon-btn"
              aria-label="Più: Impostori"
              disabled={impostoriEff + undercoverEff >= maxNemici}
              onClick={() => setNumImpostori(impostoriEff + 1)}
            >
              <Icon nome="piu" />
            </button>
          </div>
        </div>
        <div class="row" style="margin-top:12px">
          <span class="grow">
            <strong>Undercover</strong>
            <br />
            <span class="muted small">hanno una parola simile e non sanno di esserlo</span>
          </span>
          <div class="stepper">
            <button
              class="icon-btn"
              aria-label="Meno: Undercover"
              onClick={() => setNumUndercover(Math.max(impostoriEff ? 0 : 1, undercoverEff - 1))}
            >
              <Icon nome="meno" />
            </button>
            <span class="val">{undercoverEff}</span>
            <button
              class="icon-btn"
              aria-label="Più: Undercover"
              disabled={impostoriEff + undercoverEff >= maxNemici}
              onClick={() => setNumUndercover(undercoverEff + 1)}
            >
              <Icon nome="piu" />
            </button>
          </div>
        </div>
        {impostoriEff > 0 && (
          <label class="row" style="cursor:pointer;margin-top:12px">
            <input type="checkbox" checked={indizio} onChange={() => setIndizio(!indizio)} style="width:22px;height:22px" />
            <span class="grow">Gli impostori vedono la categoria</span>
          </label>
        )}
        <label class="row" style="cursor:pointer;margin-top:12px">
          <input type="checkbox" checked={diciRuolo} onChange={() => setDiciRuolo(!diciRuolo)} style="width:22px;height:22px" />
          <span class="grow">
            Dire agli undercover che sono undercover
            <br />
            <span class="muted small">L'impostore lo sa sempre, perché non ha la parola.</span>
          </span>
        </label>
        <label class="row" style="cursor:pointer;margin-top:12px">
          <input
            type="checkbox"
            checked={nemiciIniziano}
            onChange={() => setNemiciIniziano(!nemiciIniziano)}
            style="width:22px;height:22px"
          />
          <span class="grow">Anche impostori e undercover possono iniziare il giro</span>
        </label>
        {n >= 3 && (
          <p class="muted small" style="margin:10px 0 0">
            Con {n} giocatori, al massimo {maxNemici} in tutto.
          </p>
        )}
      </div>

      <div class="card">
        <h3>Parole</h3>
        <div class="chips">
          <button class="chip" aria-pressed={fonte === 'mazzo'} onClick={() => setFonte('mazzo')}>
            <Icon nome="dado" size={16} /> Dal mazzo
          </button>
          <button class="chip" aria-pressed={fonte === 'nostre'} onClick={() => setFonte('nostre')}>
            <Icon nome="matita" size={16} /> Le scriviamo noi
          </button>
        </div>
        {fonte === 'nostre' && (
          <p class="muted small" style="margin:10px 0 0">
            A ogni partita un giocatore diverso scrive la parola segreta{undercoverEff > 0 ? ' e quella simile' : ''}. Chi scrive gioca, ma
            non può essere né impostore né undercover.
          </p>
        )}
      </div>

      {fonte === 'mazzo' && (
        <div class="card">
          <div class="row" style="margin-bottom:10px">
            <h3 class="grow" style="margin:0">
              Categorie
            </h3>
            <button class="chip" onClick={() => setCatIds(catIds.length === categorie.length ? [] : categorie.map((c) => c.id))}>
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
      )}

      <button class="btn primary block" disabled={!puoIniziare} onClick={avvia}>
        <Icon nome="play" /> Distribuisci le parole
      </button>
    </div>
  );
}
