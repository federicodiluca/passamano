import { useMemo, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import MioMazzo from './MioMazzo';
import { CartaScelta, Classifica, Clessidra, Regolatore, SceltaNome, Vittoria, useMazzo, usePunti, useTogli, vincitore } from './Tavolo';
import { situazioni, elementi } from '../data/scuse';
import { carteDi } from '../lib/mazzoPersonale';
import { aCaso, usePersistito, useSchermoAcceso } from '../lib/util';

const ID_E = 'scuse-elementi';
const ID_S = 'scuse-situazioni';

type Fase =
  { t: 'scenario' } | { t: 'pesca'; k: number } | { t: 'eroe'; k: number; elementi: string[]; rilanciato: boolean } | { t: 'verdetto' };
type Giro = { n: number; scenario: string; eroi: string[]; carte: Record<string, string>; fase: Fase };

const elenco = (x: string[]) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} e ${x[x.length - 1]}`);

export default function Scuse() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [secondi, setSecondi] = usePersistito('scuse:secondi', 40);
  const [obiettivo, setObiettivo] = usePersistito('scuse:obiettivo', 5);
  const [quanti, setQuanti] = usePersistito('scuse:elementi', 2);
  const { punti, aggiungi, azzera } = usePunti('scuse:punti');
  const [partita, setPartita] = usePersistito<{ nomi: string[]; giro: Giro } | null>('scuse:partita', null);
  const [inGioco, setInGioco] = useState(false);
  const [versione, setVersione] = useState(0);
  const mazzi = useMemo(() => ({ e: carteDi(ID_E, elementi), s: carteDi(ID_S, situazioni) }), [versione]);
  const me = useMazzo(mazzi.e);
  const ms = useMazzo(mazzi.s);
  const { togliCarta, avviso } = useTogli();
  useSchermoAcceso(inGioco);

  const nomi = partita?.nomi ?? [];
  const giro = inGioco ? (partita?.giro ?? null) : null;
  const setGiro = (g: Giro) => setPartita((p) => (p ? { ...p, giro: g } : p));
  const creaGiro = (n: number, elenco: string[], scenario: string): Giro => {
    const i = n % elenco.length;
    return { n, scenario, eroi: [...elenco.slice(i + 1), ...elenco.slice(0, i)], carte: {}, fase: { t: 'scenario' } };
  };
  const nuovoGiro = (n: number) => setGiro(creaGiro(n, nomi, ms.pesca()[0]));
  const chiVince = giro && nomi.length ? vincitore(nomi, punti, obiettivo) : null;

  if (giro && chiVince) {
    return (
      <div>
        <Vittoria nome={chiVince} onRicomincia={() => (azzera(), nuovoGiro(0))} />
        <Classifica nomi={nomi} punti={punti} />
        <button class="btn ghost block" onClick={() => (azzera(), setInGioco(false))}>
          Impostazioni
        </button>
      </div>
    );
  }

  if (giro) {
    const f = giro.fase;
    const G = nomi[giro.n % nomi.length];

    if (f.t === 'scenario') {
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            Giro {giro.n + 1} · si offende {G}
          </p>
          <div class="cartellone" key={giro.scenario} style="--c:var(--text)">
            <p class="etichetta">Il fattaccio</p>
            <p class="testo-grande" style="font-size:clamp(1.4rem,6.5vw,1.9rem)">
              {giro.scenario}
            </p>
          </div>
          <p class="muted small center">
            {G} legge ad alta voce e fa l'offeso. Tutti gli altri hanno combinato lo stesso guaio e devono giustificarsi, con dentro le
            parole che pescano.
          </p>
          <div class="stack">
            <button class="btn primary block" onClick={() => setGiro({ ...giro, fase: { t: 'pesca', k: 0 } })}>
              <Icon nome="play" /> Via con le scuse
            </button>
            <button class="btn ghost block" onClick={() => setGiro({ ...giro, scenario: ms.pesca(1, [giro.scenario])[0] })}>
              <Icon nome="mescola" /> Cambia fattaccio
            </button>
          </div>
          <div class="center">
            <button
              class="link muted small togli-carta"
              onClick={() => {
                togliCarta(ID_S, giro.scenario);
                ms.escludi(giro.scenario);
                setGiro({ ...giro, scenario: ms.pesca()[0] });
              }}
            >
              <Icon nome="cestino" size={14} /> Non fa ridere? Toglilo dal mazzo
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

    if (f.t === 'pesca') {
      const E = giro.eroi[f.k];
      return (
        <div class="pass">
          <p class="muted" style="margin:0">
            Scusa {f.k + 1} di {giro.eroi.length}
          </p>
          <div class="passa-ico" aria-hidden="true">
            <Icon nome="risata" size={56} />
          </div>
          <div class="nome">{E}</div>
          <p class="muted small" style="margin:0">
            {giro.scenario}
          </p>
          <button
            class="btn primary block"
            onClick={() => setGiro({ ...giro, fase: { t: 'eroe', k: f.k, elementi: me.pesca(quanti), rilanciato: false } })}
          >
            <Icon nome="carte" /> Pesca {quanti === 1 ? 'la parola' : `le ${quanti} parole`}
          </button>
        </div>
      );
    }

    if (f.t === 'eroe') {
      const E = giro.eroi[f.k];
      const ultimo = f.k === giro.eroi.length - 1;
      const testo = elenco(f.elementi);
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            La scusa di {E} deve contenere
          </p>
          <div class="carte-scelta" style={`grid-template-columns:repeat(${f.elementi.length}, minmax(0,1fr))`}>
            {f.elementi.map((x) => (
              <CartaScelta
                testo={x}
                scelta={false}
                onScegli={() => {}}
                onTogli={() => {
                  togliCarta(ID_E, x);
                  me.escludi(x);
                  setGiro({ ...giro, fase: { ...f, elementi: f.elementi.map((y) => (y === x ? me.pesca(1, f.elementi)[0] : y)) } });
                }}
              />
            ))}
          </div>
          {avviso}
          <div style="margin:12px 0">
            <Clessidra key={`${f.k}-${testo}`} secondi={secondi} />
          </div>
          <p class="muted small center">
            {E}, giustificati con {G}: {giro.scenario.charAt(0).toLowerCase() + giro.scenario.slice(1)}. Nella scusa devono esserci {testo}.
          </p>
          <div class="stack">
            <button
              class="btn primary block"
              onClick={() => {
                const g = { ...giro, carte: { ...giro.carte, [E]: testo } };
                setGiro(ultimo ? { ...g, fase: { t: 'verdetto' } } : { ...g, fase: { t: 'pesca', k: f.k + 1 } });
              }}
            >
              {ultimo ? `Ora decide ${G}` : `Avanti: tocca a ${giro.eroi[f.k + 1]}`}
            </button>
            {!f.rilanciato && (
              <button
                class="btn ghost block"
                onClick={() => setGiro({ ...giro, fase: { ...f, elementi: me.pesca(quanti, f.elementi), rilanciato: true } })}
              >
                <Icon nome="mescola" /> Ripesca (una volta)
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div>
        <p class="sezione-titolo center" style="margin-top:0">
          Giro {giro.n + 1}
        </p>
        <h2 class="center" style="margin:0 0 4px">
          {G}, quale scusa ti ha convinto?
        </h2>
        <p class="muted small center" style="margin-top:0">
          {giro.scenario}
        </p>
        <SceltaNome
          nomi={giro.eroi}
          etichette={giro.carte}
          onScegli={(n) => {
            aggiungi(n);
            nuovoGiro(giro.n + 1);
          }}
        />
        <button class="btn ghost block" style="margin-top:10px" onClick={() => nuovoGiro(giro.n + 1)}>
          Nessuna, siete tutti bugiardi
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
          <li>A ogni giro uno fa l'offeso e legge il fattaccio: sei arrivato con due ore di ritardo al tuo matrimonio.</li>
          <li>Tutti gli altri l'hanno combinato e devono giustificarsi, uno alla volta, prima che scada la clessidra.</li>
          <li>
            Il bello: ognuno pesca delle parole che devono comparire per forza nella sua scusa (un piccione, tua nonna, la Guardia
            Costiera...).
          </li>
          <li>L'offeso sceglie la scusa più convincente, o più assurda: un punto. Poi tocca al successivo fare l'offeso.</li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />
      <div class="card stack">
        <Regolatore
          etichetta="Tempo per la scusa"
          valore={secondi}
          min={20}
          max={120}
          passo={5}
          formato={(v) => `${v}s`}
          onCambia={setSecondi}
        />
        <Regolatore etichetta="Parole obbligatorie" nota="quante ne pesca ognuno" valore={quanti} min={1} max={3} onCambia={setQuanti} />
        <Regolatore etichetta="Punti per vincere" valore={obiettivo} min={1} max={15} onCambia={setObiettivo} />
      </div>
      <MioMazzo
        mazzi={[
          {
            id: ID_E,
            nome: 'Parole',
            base: elementi,
            esempio: 'il piccione cagone',
            aiuto: "Con l'articolo: un piccione, tua nonna, la sagra.",
          },
          { id: ID_S, nome: 'Fattacci', base: situazioni, esempio: 'Hai portato il piccione cagone al matrimonio', max: 140 },
        ]}
      />
      <button
        class="btn primary block"
        disabled={!valido}
        onClick={() => {
          setVersione(versione + 1);
          azzera();
          setPartita({ nomi: giocatori, giro: creaGiro(0, giocatori, aCaso(carteDi(ID_S, situazioni))) });
          setInGioco(true);
        }}
      >
        <Icon nome="play" /> {valido ? 'Inizia' : 'Servono almeno 3 giocatori'}
      </button>
    </div>
  );
}
