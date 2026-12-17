import { useMemo, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import MioMazzo from './MioMazzo';
import { CartaScelta, Classifica, Clessidra, Regolatore, SceltaNome, Vittoria, useMazzo, usePunti, useTogli, vincitore } from './Tavolo';
import { oggetti, caratteristiche, clienti } from '../data/venditore';
import { carteDi } from '../lib/mazzoPersonale';
import { aCaso, usePersistito, useSchermoAcceso } from '../lib/util';

const ID_O = 'venditore-oggetti';
const ID_C = 'venditore-caratteristiche';
const ID_K = 'venditore-clienti';
const MANO = 3;

type Fase =
  | { t: 'cliente' }
  | { t: 'scegli'; k: number; o: string[]; c: string[]; so: string | null; sc: string | null; cambiate: boolean }
  | { t: 'vendi'; k: number; prodotto: string }
  | { t: 'verdetto' };
type Giro = { n: number; cliente: string; venditori: string[]; prodotti: Record<string, string>; fase: Fase };

export default function Venditore() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [secondi, setSecondi] = usePersistito('venditore:secondi', 60);
  const [obiettivo, setObiettivo] = usePersistito('venditore:obiettivo', 5);
  const { punti, aggiungi, azzera } = usePunti('venditore:punti');
  const [partita, setPartita] = usePersistito<{ nomi: string[]; giro: Giro } | null>('venditore:partita', null);
  const [inGioco, setInGioco] = useState(false);
  const [versione, setVersione] = useState(0);
  const mazzi = useMemo(() => ({ o: carteDi(ID_O, oggetti), c: carteDi(ID_C, caratteristiche), k: carteDi(ID_K, clienti) }), [versione]);
  const mo = useMazzo(mazzi.o);
  const mc = useMazzo(mazzi.c);
  const mk = useMazzo(mazzi.k);
  const { togliCarta, avviso } = useTogli();
  useSchermoAcceso(inGioco);

  const nomi = partita?.nomi ?? [];
  const giro = inGioco ? (partita?.giro ?? null) : null;
  const setGiro = (g: Giro) => setPartita((p) => (p ? { ...p, giro: g } : p));
  const giudice = (n: number) => nomi[n % nomi.length];
  const creaGiro = (n: number, elenco: string[], cliente: string): Giro => {
    const i = n % elenco.length;
    return { n, cliente, venditori: [...elenco.slice(i + 1), ...elenco.slice(0, i)], prodotti: {}, fase: { t: 'cliente' } };
  };
  const nuovoGiro = (n: number) => setGiro(creaGiro(n, nomi, mk.pesca()[0]));
  const turnoDi = (g: Giro, k: number): Giro => ({
    ...g,
    fase: { t: 'scegli', k, o: mo.pesca(MANO), c: mc.pesca(MANO), so: null, sc: null, cambiate: false },
  });
  const chiVince = giro && nomi.length ? vincitore(nomi, punti, obiettivo) : null;

  if (giro && chiVince) {
    return (
      <div>
        <Vittoria nome={chiVince} onRicomincia={() => (azzera(), nuovoGiro(0))} />
        <button class="btn ghost block" style="margin-bottom:12px" onClick={() => (azzera(), setInGioco(false))}>
          Impostazioni
        </button>
        <Classifica nomi={nomi} punti={punti} />
      </div>
    );
  }

  if (giro) {
    const f = giro.fase;
    const G = giudice(giro.n);

    if (f.t === 'cliente') {
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            Giro {giro.n + 1} · il cliente è {G}
          </p>
          <div class="cartellone" key={giro.cliente}>
            <p class="etichetta">{G}, oggi sei</p>
            <p class="testo-grande">{giro.cliente}</p>
          </div>
          <p class="muted small center">Leggilo ad alta voce e calati nella parte: gli altri dovranno venderti qualcosa.</p>
          <div class="stack">
            <button class="btn primary block" onClick={() => setGiro(turnoDi(giro, 0))}>
              <Icon nome="play" /> Si aprono le vendite
            </button>
            <button class="btn ghost block" onClick={() => setGiro({ ...giro, cliente: mk.pesca(1, [giro.cliente])[0] })}>
              <Icon nome="mescola" /> Cambia cliente
            </button>
          </div>
          <div class="center">
            <button
              class="link muted small togli-carta"
              onClick={() => {
                togliCarta(ID_K, giro.cliente);
                mk.escludi(giro.cliente);
                setGiro({ ...giro, cliente: mk.pesca()[0] });
              }}
            >
              <Icon nome="cestino" size={14} /> Cliente brutto? Toglilo dal mazzo
            </button>
          </div>
          {avviso}
          <Classifica nomi={nomi} punti={punti} obiettivo={obiettivo} onAzzera={azzera} />
          <button class="btn ghost block" onClick={() => setInGioco(false)}>
            Impostazioni
          </button>
        </div>
      );
    }

    if (f.t === 'scegli') {
      const V = giro.venditori[f.k];
      const togliDa = (tipo: 'o' | 'c', testo: string) => {
        const m = tipo === 'o' ? mo : mc;
        togliCarta(tipo === 'o' ? ID_O : ID_C, testo);
        m.escludi(testo);
        const nuova = m.pesca(1, f[tipo])[0];
        setGiro({
          ...giro,
          fase: {
            ...f,
            [tipo]: f[tipo].map((x) => (x === testo ? nuova : x)),
            ...(tipo === 'o' ? { so: f.so === testo ? null : f.so } : { sc: f.sc === testo ? null : f.sc }),
          },
        });
      };
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            Venditore {f.k + 1} di {giro.venditori.length}
          </p>
          <h2 class="center" style="margin:0 0 4px">
            Tocca a {V}
          </h2>
          <p class="muted small center" style="margin-top:0">
            Cliente: <strong>{giro.cliente}</strong>
          </p>
          <p class="sezione-titolo">Un oggetto</p>
          <div class="carte-scelta">
            {f.o.map((x) => (
              <CartaScelta
                testo={x}
                scelta={f.so === x}
                onScegli={() => setGiro({ ...giro, fase: { ...f, so: x } })}
                onTogli={() => togliDa('o', x)}
              />
            ))}
          </div>
          <p class="sezione-titolo">Una caratteristica</p>
          <div class="carte-scelta">
            {f.c.map((x) => (
              <CartaScelta
                testo={x}
                scelta={f.sc === x}
                colore="var(--impostore)"
                onScegli={() => setGiro({ ...giro, fase: { ...f, sc: x } })}
                onTogli={() => togliDa('c', x)}
              />
            ))}
          </div>
          {avviso}
          <div class="cartellone" style="margin-top:14px;padding:14px">
            <p class="testo-medio">
              {f.so ?? '...'} {f.sc ?? '...'}
            </p>
          </div>
          <div class="stack" style="margin-top:12px">
            <button
              class="btn primary block"
              disabled={!f.so || !f.sc}
              onClick={() => {
                const prodotto = `${f.so} ${f.sc}`;
                setGiro({ ...giro, prodotti: { ...giro.prodotti, [V]: prodotto }, fase: { t: 'vendi', k: f.k, prodotto } });
              }}
            >
              <Icon nome="play" /> Inizia a vendere
            </button>
            {!f.cambiate && (
              <button
                class="btn ghost block"
                onClick={() =>
                  setGiro({ ...giro, fase: { ...f, o: mo.pesca(MANO), c: mc.pesca(MANO), so: null, sc: null, cambiate: true } })
                }
              >
                <Icon nome="mescola" /> Cambia tutte le carte (una volta)
              </button>
            )}
          </div>
        </div>
      );
    }

    if (f.t === 'vendi') {
      const V = giro.venditori[f.k];
      const ultimo = f.k === giro.venditori.length - 1;
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            {V} vende a {G}
          </p>
          <div class="cartellone" key={f.prodotto}>
            <p class="etichetta">In offerta speciale</p>
            <p class="testo-grande">{f.prodotto}</p>
            <p class="muted small" style="margin:10px 0 0">
              per {giro.cliente.charAt(0).toLowerCase() + giro.cliente.slice(1)}
            </p>
          </div>
          <div style="margin:14px 0">
            <Clessidra key={f.k} secondi={secondi} />
          </div>
          <p class="muted small center">Mostra il telefono e convinci {G}: a cosa serve, perché proprio a lui, quanto costa.</p>
          <button class="btn primary block" onClick={() => setGiro(ultimo ? { ...giro, fase: { t: 'verdetto' } } : turnoDi(giro, f.k + 1))}>
            {ultimo ? `Ora decide ${G}` : `Avanti: tocca a ${giro.venditori[f.k + 1]}`}
          </button>
        </div>
      );
    }

    return (
      <div>
        <p class="sezione-titolo center" style="margin-top:0">
          Giro {giro.n + 1}
        </p>
        <h2 class="center" style="margin:0 0 4px">
          {G}, cosa compri?
        </h2>
        <p class="muted small center" style="margin-top:0">
          {giro.cliente}
        </p>
        <SceltaNome
          nomi={giro.venditori}
          etichette={giro.prodotti}
          onScegli={(n) => {
            aggiungi(n);
            nuovoGiro(giro.n + 1);
          }}
        />
        <button class="btn ghost block" style="margin-top:10px" onClick={() => nuovoGiro(giro.n + 1)}>
          Non compro niente
        </button>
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
          <li>
            A ogni giro uno fa il cliente: pesca un personaggio (un vampiro che soffre il sole, una nonna che vuole diventare famosa...) e
            lo interpreta.
          </li>
          <li>
            Gli altri, a turno, scelgono un oggetto e una caratteristica tra le loro carte: nasce un prodotto assurdo, tipo un ombrello che
            russa.
          </li>
          <li>Con il telefono in mano e la clessidra che scorre, ognuno vende il suo prodotto al cliente.</li>
          <li>
            Il cliente compra il prodotto che l'ha convinto di più: un punto al venditore. Poi il cliente passa al giocatore successivo.
          </li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />
      <div class="card stack">
        <Regolatore
          etichetta="Tempo per vendere"
          valore={secondi}
          min={30}
          max={180}
          passo={15}
          formato={(v) => `${v}s`}
          onCambia={setSecondi}
        />
        <Regolatore etichetta="Punti per vincere" valore={obiettivo} min={1} max={15} onCambia={setObiettivo} />
      </div>
      <MioMazzo
        mazzi={[
          {
            id: ID_O,
            nome: 'Oggetti',
            base: oggetti,
            esempio: 'Mutanda della nonna',
            aiuto: 'Al singolare, senza articolo: Ombrello, Paio di calzini...',
          },
          {
            id: ID_C,
            nome: 'Caratteristiche',
            base: caratteristiche,
            esempio: 'che puzza di piccione',
            aiuto: 'Che vadano bene sia al maschile che al femminile: "che parla", "per gatti", "gonfiabile".',
          },
          { id: ID_K, nome: 'Clienti', base: clienti, esempio: 'Il piccione cagone del parco', max: 120 },
        ]}
      />
      <button
        class="btn primary block"
        disabled={!valido}
        onClick={() => {
          // il mazzo si rilegge adesso, con le carte appena aggiunte o tolte
          setVersione(versione + 1);
          azzera();
          setPartita({ nomi: giocatori, giro: creaGiro(0, giocatori, aCaso(carteDi(ID_K, clienti))) });
          setInGioco(true);
        }}
      >
        <Icon nome="play" /> {valido ? 'Inizia' : 'Servono almeno 3 giocatori'}
      </button>
    </div>
  );
}
