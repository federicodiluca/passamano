import { useMemo, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import MioMazzo from './MioMazzo';
import { Classifica, Clessidra, Regolatore, SceltaNome, Vittoria, useMazzo, usePunti, useTogli, vincitore } from './Tavolo';
import { poteri, fregature, scenari } from '../data/superpoteri';
import { carteDi } from '../lib/mazzoPersonale';
import { aCaso, usePersistito, useSchermoAcceso } from '../lib/util';

const ID_P = 'superpoteri-poteri';
const ID_F = 'superpoteri-fregature';
const ID_S = 'superpoteri-scenari';

type Fase =
  | { t: 'scenario' }
  | { t: 'pesca'; k: number }
  | { t: 'eroe'; k: number; potere: string; fregatura: string; rilanciato: boolean }
  | { t: 'verdetto' };
type Giro = { n: number; scenario: string; eroi: string[]; carte: Record<string, string>; fase: Fase };

export default function Superpoteri() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [secondi, setSecondi] = usePersistito('superpoteri:secondi', 45);
  const [obiettivo, setObiettivo] = usePersistito('superpoteri:obiettivo', 5);
  const { punti, aggiungi, azzera } = usePunti('superpoteri:punti');
  const [partita, setPartita] = usePersistito<{ nomi: string[]; giro: Giro } | null>('superpoteri:partita', null);
  const [inGioco, setInGioco] = useState(false);
  const [versione, setVersione] = useState(0);
  const mazzi = useMemo(() => ({ p: carteDi(ID_P, poteri), f: carteDi(ID_F, fregature), s: carteDi(ID_S, scenari) }), [versione]);
  const mp = useMazzo(mazzi.p);
  const mf = useMazzo(mazzi.f);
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
            Giro {giro.n + 1} · giudice: {G}
          </p>
          <div class="cartellone" key={giro.scenario} style="--c:var(--text)">
            <p class="etichetta">Emergenza!</p>
            <p class="testo-grande" style="font-size:clamp(1.4rem,6.5vw,1.9rem)">
              {giro.scenario}
            </p>
          </div>
          <p class="muted small center">
            {G} legge l'emergenza ad alta voce. Gli eroi pescano un superpotere a testa e spiegano come salveranno la situazione.
          </p>
          <div class="stack">
            <button class="btn primary block" onClick={() => setGiro({ ...giro, fase: { t: 'pesca', k: 0 } })}>
              <Icon nome="play" /> Chiamate gli eroi
            </button>
            <button class="btn ghost block" onClick={() => setGiro({ ...giro, scenario: ms.pesca(1, [giro.scenario])[0] })}>
              <Icon nome="mescola" /> Cambia emergenza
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
              <Icon nome="cestino" size={14} /> Emergenza brutta? Toglila dal mazzo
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
            Eroe {f.k + 1} di {giro.eroi.length}
          </p>
          <div class="passa-ico" aria-hidden="true">
            <Icon nome="scintilla" size={56} />
          </div>
          <div class="nome">{E}</div>
          <p class="muted small" style="margin:0">
            {giro.scenario}
          </p>
          <button
            class="btn primary block"
            onClick={() =>
              setGiro({ ...giro, fase: { t: 'eroe', k: f.k, potere: mp.pesca()[0], fregatura: mf.pesca()[0], rilanciato: false } })
            }
          >
            <Icon nome="scintilla" /> Pesca il superpotere
          </button>
        </div>
      );
    }

    if (f.t === 'eroe') {
      const E = giro.eroi[f.k];
      const ultimo = f.k === giro.eroi.length - 1;
      const testo = `${f.potere}, ${f.fregatura}.`;
      const cambia = (tipo: 'potere' | 'fregatura', toglila: boolean) => {
        const id = tipo === 'potere' ? ID_P : ID_F;
        const m = tipo === 'potere' ? mp : mf;
        if (toglila) (togliCarta(id, f[tipo]), m.escludi(f[tipo]));
        setGiro({ ...giro, fase: { ...f, [tipo]: m.pesca(1, [f[tipo]])[0] } });
      };
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            Il superpotere di {E}
          </p>
          <div class="cartellone" key={testo}>
            <p class="testo-grande" style="font-size:clamp(1.5rem,7vw,2rem)">
              {f.potere},
            </p>
            <p class="testo-medio" style="margin-top:8px;color:var(--impostore)">
              {f.fregatura}.
            </p>
          </div>
          <div class="row" style="justify-content:space-between;margin-top:6px">
            <button class="link muted small" onClick={() => cambia('potere', true)}>
              <Icon nome="cestino" size={13} /> togli il potere
            </button>
            <button class="link muted small" onClick={() => cambia('fregatura', true)}>
              <Icon nome="cestino" size={13} /> togli la fregatura
            </button>
          </div>
          {avviso}
          <div style="margin:12px 0">
            <Clessidra key={testo} secondi={secondi} />
          </div>
          <p class="muted small center">
            {E}, spiega a {G} come salvi la situazione: {giro.scenario.charAt(0).toLowerCase() + giro.scenario.slice(1)}.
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
                onClick={() =>
                  setGiro({
                    ...giro,
                    fase: { ...f, potere: mp.pesca(1, [f.potere])[0], fregatura: mf.pesca(1, [f.fregatura])[0], rilanciato: true },
                  })
                }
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
          {G}, chi ti ha salvato?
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
          Nessuno, siamo spacciati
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
            A ogni giro c'è un giudice e un'emergenza da risolvere: un meteorite, la nonna che ha bruciato il ragù, un drago nel parcheggio.
          </li>
          <li>Gli altri, uno alla volta, pescano un superpotere con la sua fregatura: puoi volare, ma solo all'indietro.</li>
          <li>Con la clessidra che scorre, ognuno spiega come salverà la situazione con il suo potere inutile.</li>
          <li>Il giudice sceglie l'eroe migliore: un punto. Poi il giudice passa al successivo.</li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />
      <div class="card stack">
        <Regolatore
          etichetta="Tempo per spiegare"
          valore={secondi}
          min={20}
          max={120}
          passo={5}
          formato={(v) => `${v}s`}
          onCambia={setSecondi}
        />
        <Regolatore etichetta="Punti per vincere" valore={obiettivo} min={1} max={15} onCambia={setObiettivo} />
      </div>
      <MioMazzo
        mazzi={[
          { id: ID_P, nome: 'Poteri', base: poteri, esempio: 'Puoi comandare i piccioni', aiuto: 'Meglio se inizia con "Puoi" o "Hai".' },
          {
            id: ID_F,
            nome: 'Fregature',
            base: fregature,
            esempio: 'ma solo se ti caga in testa un piccione',
            aiuto: 'Inizia con "ma": va attaccata al potere.',
          },
          { id: ID_S, nome: 'Emergenze', base: scenari, esempio: 'Il piccione cagone ha preso di mira la sposa', max: 140 },
        ]}
      />
      <button
        class="btn primary block"
        disabled={!valido}
        onClick={() => {
          setVersione(versione + 1);
          azzera();
          setPartita({ nomi: giocatori, giro: creaGiro(0, giocatori, aCaso(carteDi(ID_S, scenari))) });
          setInGioco(true);
        }}
      >
        <Icon nome="play" /> {valido ? 'Inizia' : 'Servono almeno 3 giocatori'}
      </button>
    </div>
  );
}
