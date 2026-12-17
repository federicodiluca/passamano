import { useMemo, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import MioMazzo from './MioMazzo';
import { CartaScelta, Classifica, Regolatore, Vittoria, useMazzo, usePunti, useTogli, vincitore } from './Tavolo';
import { soggetti, azioni, complementi, testate, rubriche } from '../data/titoli';
import { carteDi } from '../lib/mazzoPersonale';
import { aCaso, mescola, suona, usePersistito, useSchermoAcceso, vibra } from '../lib/util';

const ID_S = 'titoli-soggetti';
const ID_A = 'titoli-azioni';
const ID_C = 'titoli-complementi';

type Mano = { s: string[]; a: string[]; c: string[] };
type Fase =
  | { t: 'redazione' }
  | { t: 'passa'; k: number }
  | { t: 'scrivi'; k: number; mano: Mano; ss: string | null; sa: string | null; sc: string | null }
  | { t: 'passaDirettore' }
  | { t: 'prima'; ordine: string[]; vinto: string | null };
type Giro = { n: number; testata: string; rubrica: string; redattori: string[]; titoli: Record<string, string>; fase: Fase };

const titolo = (s: string | null, a: string | null, c: string | null) => [s ?? '...', a ?? '...', c].filter(Boolean).join(' ');

function Passa({ nome, nota, onPronto }: { nome: string; nota: string; onPronto: () => void }) {
  return (
    <div class="pass">
      <div class="passa-ico" aria-hidden="true">
        <Icon nome="logo" size={56} />
      </div>
      <p style="margin:0">Passa il telefono a</p>
      <div class="nome">{nome}</div>
      <p class="muted small" style="margin:0">
        {nota}
      </p>
      <button class="btn primary block" onClick={() => (vibra(), onPronto())}>
        <Icon nome="occhio" /> Sono {nome}
      </button>
      <p class="muted small">Gli altri non guardano.</p>
    </div>
  );
}

export default function Titoli() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [obiettivo, setObiettivo] = usePersistito('titoli:obiettivo', 5);
  const { punti, aggiungi, azzera } = usePunti('titoli:punti');
  const [partita, setPartita] = usePersistito<{ nomi: string[]; giro: Giro } | null>('titoli:partita', null);
  const [inGioco, setInGioco] = useState(false);
  const [versione, setVersione] = useState(0);
  const mazzi = useMemo(() => ({ s: carteDi(ID_S, soggetti), a: carteDi(ID_A, azioni), c: carteDi(ID_C, complementi) }), [versione]);
  const ms = useMazzo(mazzi.s);
  const ma = useMazzo(mazzi.a);
  const mc = useMazzo(mazzi.c);
  const { togliCarta, avviso } = useTogli();
  useSchermoAcceso(inGioco);

  const nomi = partita?.nomi ?? [];
  const giro = inGioco ? (partita?.giro ?? null) : null;
  const setGiro = (g: Giro) => setPartita((p) => (p ? { ...p, giro: g } : p));
  const creaGiro = (n: number, elenco: string[]): Giro => {
    const i = n % elenco.length;
    return {
      n,
      testata: aCaso(testate),
      rubrica: aCaso(rubriche),
      redattori: [...elenco.slice(i + 1), ...elenco.slice(0, i)],
      titoli: {},
      fase: { t: 'redazione' },
    };
  };
  const chiVince = giro && nomi.length && giro.fase.t !== 'prima' ? vincitore(nomi, punti, obiettivo) : null;

  if (giro && chiVince) {
    return (
      <div>
        <Vittoria nome={chiVince} onRicomincia={() => (azzera(), setGiro(creaGiro(0, nomi)))} />
        <Classifica nomi={nomi} punti={punti} />
        <button class="btn ghost block" onClick={() => (azzera(), setInGioco(false))}>
          Impostazioni
        </button>
      </div>
    );
  }

  if (giro) {
    const f = giro.fase;
    const D = nomi[giro.n % nomi.length];

    if (f.t === 'redazione') {
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            Giro {giro.n + 1}
          </p>
          <div class="cartellone">
            <p class="etichetta">{giro.testata}</p>
            <p class="testo-grande">{D} dirige il giornale</p>
            <p class="muted" style="margin:10px 0 0">
              Oggi si scrive per la pagina: <strong style="color:var(--text)">{giro.rubrica}</strong>
            </p>
          </div>
          <p class="muted small center">
            Gli altri, uno alla volta e di nascosto, scrivono un titolo con le loro carte. Poi {D} legge la prima pagina e sceglie il titolo
            migliore.
          </p>
          <button class="btn primary block" onClick={() => setGiro({ ...giro, fase: { t: 'passa', k: 0 } })}>
            <Icon nome="matita" /> Si va in stampa
          </button>
          <div style="margin-top:14px">
            <Classifica nomi={nomi} punti={punti} obiettivo={obiettivo} onAzzera={azzera} />
          </div>
          <button class="btn ghost block" onClick={() => setInGioco(false)}>
            Impostazioni
          </button>
        </div>
      );
    }

    if (f.t === 'passa') {
      const R = giro.redattori[f.k];
      return (
        <Passa
          nome={R}
          nota={`Redattore ${f.k + 1} di ${giro.redattori.length}: scrivi il tuo titolo in segreto.`}
          onPronto={() =>
            setGiro({
              ...giro,
              fase: { t: 'scrivi', k: f.k, mano: { s: ms.pesca(4), a: ma.pesca(4), c: mc.pesca(3) }, ss: null, sa: null, sc: null },
            })
          }
        />
      );
    }

    if (f.t === 'scrivi') {
      const R = giro.redattori[f.k];
      const ultimo = f.k === giro.redattori.length - 1;
      const togliDa = (tipo: 's' | 'a' | 'c', testo: string) => {
        const m = tipo === 's' ? ms : tipo === 'a' ? ma : mc;
        togliCarta(tipo === 's' ? ID_S : tipo === 'a' ? ID_A : ID_C, testo);
        m.escludi(testo);
        const nuova = m.pesca(1, f.mano[tipo])[0];
        const sel = tipo === 's' ? 'ss' : tipo === 'a' ? 'sa' : 'sc';
        setGiro({
          ...giro,
          fase: {
            ...f,
            mano: { ...f.mano, [tipo]: f.mano[tipo].map((x) => (x === testo ? nuova : x)) },
            [sel]: f[sel] === testo ? null : f[sel],
          },
        });
      };
      const riga = (tipo: 's' | 'a' | 'c', etichetta: string, colore?: string) => {
        const sel = tipo === 's' ? 'ss' : tipo === 'a' ? 'sa' : 'sc';
        return (
          <>
            <p class="sezione-titolo">{etichetta}</p>
            <div class="carte-scelta due">
              {f.mano[tipo].map((x) => (
                <CartaScelta
                  testo={x}
                  colore={colore}
                  scelta={f[sel] === x}
                  onScegli={() => setGiro({ ...giro, fase: { ...f, [sel]: tipo === 'c' && f.sc === x ? null : x } })}
                  onTogli={() => togliDa(tipo, x)}
                />
              ))}
            </div>
          </>
        );
      };
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            {R} scrive per la pagina {giro.rubrica}
          </p>
          <div class="titolo-anteprima">{titolo(f.ss, f.sa, f.sc)}</div>
          {riga('s', 'Chi')}
          {riga('a', 'Cosa fa', 'var(--impostore)')}
          {riga('c', 'Dettaglio (se vuoi)', 'var(--lupi)')}
          {avviso}
          <button
            class="btn primary block"
            style="margin-top:14px"
            disabled={!f.ss || !f.sa}
            onClick={() => {
              const g = { ...giro, titoli: { ...giro.titoli, [R]: titolo(f.ss, f.sa, f.sc) } };
              setGiro(ultimo ? { ...g, fase: { t: 'passaDirettore' } } : { ...g, fase: { t: 'passa', k: f.k + 1 } });
            }}
          >
            <Icon nome="foglio" /> Manda in stampa
          </button>
        </div>
      );
    }

    if (f.t === 'passaDirettore') {
      return (
        <Passa
          nome={D}
          nota="Il giornale è pronto: leggi la prima pagina ad alta voce."
          onPronto={() => setGiro({ ...giro, fase: { t: 'prima', ordine: mescola(giro.redattori), vinto: null } })}
        />
      );
    }

    // prima pagina
    const autore = (r: string) => r;
    return (
      <div>
        <div class="prima-pagina">
          <div class="testata">{giro.testata}</div>
          <div class="sotto-testata">
            <span>{giro.rubrica}</span>
            <span>Edizione straordinaria n. {giro.n + 1}</span>
          </div>
          {f.ordine.map((r, i) => (
            <button
              class={`titolo-giornale ${i === 0 ? 'apertura' : ''} ${f.vinto === r ? 'vinto' : ''}`}
              disabled={!!f.vinto}
              onClick={() => {
                vibra([40, 30, 80]);
                suona([784, 988, 1318], 0.1);
                aggiungi(r);
                setGiro({ ...giro, fase: { ...f, vinto: r } });
              }}
            >
              {giro.titoli[r]}
              {f.vinto && <span class="firma">di {autore(r)}</span>}
            </button>
          ))}
        </div>
        {!f.vinto ? (
          <p class="muted small center">{D}, leggi i titoli ad alta voce e tocca il migliore. Gli autori si scoprono dopo.</p>
        ) : (
          <>
            <p class="center" style="margin:12px 0">
              Il titolo del giorno è di <strong>{f.vinto}</strong>: un punto.
            </p>
            <button class="btn primary block" onClick={() => setGiro(creaGiro(giro.n + 1, nomi))}>
              Prossimo giro
            </button>
          </>
        )}
      </div>
    );
  }

  const valido = giocatori.length >= 3;
  return (
    <div>
      {partita && (
        <button class="card scelta" onClick={() => setInGioco(true)} style="border-color:var(--accent)">
          <Icon nome="rigioca" size={28} />
          <span>
            <strong>Riprendi la partita</strong>
            <br />
            <span class="muted small">
              giro {partita.giro.n + 1} · {partita.nomi.join(', ')}
            </span>
          </span>
        </button>
      )}
      <details class="regole" open>
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>A ogni giro uno fa il direttore del giornale, gli altri i redattori.</li>
          <li>
            Il telefono passa da un redattore all'altro: ognuno, di nascosto, mette insieme un titolo con le sue carte. Chi, cosa fa e, se
            vuole, un dettaglio.
          </li>
          <li>Alla fine il direttore riceve la prima pagina con tutti i titoli, senza firme, e li legge ad alta voce.</li>
          <li>Il direttore sceglie il titolo migliore: un punto all'autore. Poi il direttore passa al successivo.</li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />
      <div class="card stack">
        <Regolatore etichetta="Punti per vincere" valore={obiettivo} min={1} max={15} onCambia={setObiettivo} />
      </div>
      <MioMazzo
        mazzi={[
          {
            id: ID_S,
            nome: 'Chi',
            base: soggetti,
            esempio: 'Il piccione cagone del parco',
            aiuto: 'Al singolare: Un piccione, La zia, Il gruppo di...',
          },
          {
            id: ID_A,
            nome: 'Cosa fa',
            base: azioni,
            esempio: 'centra la sposa durante il lancio del riso',
            aiuto: 'Verbo alla terza persona: conquista, scappa, vince...',
          },
          {
            id: ID_C,
            nome: 'Dettagli',
            base: complementi,
            esempio: 'davanti a tutto il bar',
            aiuto: 'Quando, dove, come: va in coda al titolo.',
          },
        ]}
      />
      <button
        class="btn primary block"
        disabled={!valido}
        onClick={() => {
          setVersione(versione + 1);
          azzera();
          setPartita({ nomi: giocatori, giro: creaGiro(0, giocatori) });
          setInGioco(true);
        }}
      >
        <Icon nome="play" /> {valido ? 'Inizia' : 'Servono almeno 3 giocatori'}
      </button>
    </div>
  );
}
