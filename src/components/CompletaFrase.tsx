import { useEffect, useState } from 'preact/hooks';
import qrcode from 'qrcode-generator';
import Icon from './Icon';
import {
  BIANCA, cartaDi, codificaCarte, decodificaCarte, fraseDelGiro, giudiceDel, leggibileCarte, nuovoSeme,
  type ImpCarte, type Mazzo,
} from '../lib/partitaCarte';
import { usePersistito, useSchermoAcceso, vibra, suona } from '../lib/util';

const MANO = 7;
type Stato = {
  codice: string;
  io: number; // da 0
  giro: number;
  mano: number[]; // indici j delle carte pescate
  prossima: number; // prossimo j da pescare
  punti: number;
  giocata: { j: number; testo: string } | null;
};
type Vista = 'inizio' | 'crea' | 'unisciti' | 'scegli' | 'partita';

function Frase({ testo, carta }: { testo: string; carta?: string }) {
  const [prima, dopo = ''] = testo.split('___');
  return (
    <p class="frase-carta">
      {prima}
      <span class="buco">{carta ?? '______'}</span>
      {dopo}
    </p>
  );
}

export default function CompletaFrase() {
  const [vista, setVista] = useState<Vista>('inizio');
  const [stato, setStato] = usePersistito<Stato | null>('carte:partita', null);
  const [numGiocatori, setNumGiocatori] = usePersistito('carte:giocatori', 5);
  const [mazzo, setMazzo] = usePersistito<Mazzo>('carte:mazzo', 'normale');
  const [codiceIn, setCodiceIn] = useState('');
  const [errore, setErrore] = useState('');
  const [scelta, setScelta] = useState<number | null>(null);
  const [bianca, setBianca] = useState('');
  const [qr, setQr] = useState(false);
  useSchermoAcceso(vista === 'partita');

  useEffect(() => {
    const p = new URLSearchParams(location.search).get('p');
    if (p && decodificaCarte(p)) {
      setCodiceIn(p);
      setVista('scegli');
      history.replaceState(null, '', '/completa-la-frase');
    }
  }, []);

  const imp = stato ? decodificaCarte(stato.codice) : null;

  const entra = (codice: string, io: number) => {
    const c = codice.toUpperCase().replace(/[^A-Z0-9]/g, '');
    setStato({ codice: c, io, giro: 0, mano: [...Array(MANO).keys()], prossima: MANO, punti: 0, giocata: null });
    setVista('partita');
  };

  // ---------- partita ----------
  if (vista === 'partita' && stato && imp) {
    const frase = fraseDelGiro(imp, stato.giro);
    const giudice = giudiceDel(imp, stato.giro);
    const sonoGiudice = giudice === stato.io;
    const link = `${location.origin}/completa-la-frase?p=${stato.codice}`;
    const avanti = (vinto: boolean) => {
      if (vinto) (vibra([60, 40, 120]), suona([784, 988, 1318], 0.12));
      setStato({ ...stato, giro: stato.giro + 1, giocata: null, punti: stato.punti + (vinto ? 1 : 0) });
      setScelta(null);
      setBianca('');
    };
    const gioca = (j: number, testo: string) => {
      setStato({ ...stato, mano: stato.mano.map((x) => (x === j ? stato.prossima : x)), prossima: stato.prossima + 1, giocata: { j, testo } });
      setScelta(null);
      setBianca('');
    };

    return (
      <div>
        <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
          <button class="badge" style="cursor:pointer" onClick={() => setQr(!qr)}>
            <Icon nome="qr" size={14} /> {leggibileCarte(stato.codice)}
          </button>
          <span class="badge">
            <Icon nome="persona" size={14} /> Giocatore {stato.io + 1}
          </span>
          <span class="grow" />
          <span class="badge">
            <Icon nome="trofeo" size={14} /> {stato.punti}
          </span>
        </div>
        {qr && (
          <div class="card center">
            <div class="qr" dangerouslySetInnerHTML={{ __html: (() => { const q = qrcode(0, 'M'); q.addData(link); q.make(); return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); })() }} />
            <p class="muted small" style="margin:6px 0 0">Per far entrare qualcuno: inquadra il QR, poi sceglie un numero libero.</p>
          </div>
        )}

        <p class="sezione-titolo">Giro {stato.giro + 1} · giudice: giocatore {giudice + 1}</p>
        <div class="carta-nera" key={stato.giro}>
          {imp.mazzo === 'didascalie' ? (
            <>
              <p class="muted small" style="margin:0 0 8px">
                Il giudice mostra una foto dal suo telefono. Se non ne ha una adatta, immaginate questa scena:
              </p>
              <p class="frase-carta" style="margin-bottom:10px">{frase}</p>
              {(stato.giocata || scelta !== null) && (
                <p class="frase-carta">
                  <span class="buco">{stato.giocata ? stato.giocata.testo : cartaDi(imp, stato.io, scelta!) || bianca || '______'}</span>
                </p>
              )}
            </>
          ) : (
            <Frase testo={frase} carta={stato.giocata ? stato.giocata.testo : scelta !== null ? cartaDi(imp, stato.io, scelta) || bianca || undefined : undefined} />
          )}
        </div>

        {sonoGiudice ? (
          <div class="card" style="margin-top:14px;border-color:var(--accent)">
            <h3>
              <Icon nome="corona" size={20} /> Questo giro fai il giudice
            </h3>
            <p class="muted small">
              {imp.mazzo === 'didascalie'
                ? 'Mostra a tutti una foto dalla tua galleria (o leggi la scena). Gli altri ti mostrano la didascalia che hanno scelto: scegli quella che fa più ridere.'
                : 'Leggi la frase ad alta voce. Gli altri ti mostrano la carta che hanno scelto: leggile tutte con la frase e scegli la più divertente.'}{' '}
              Chi vince si segna il punto sul suo telefono.
            </p>
            <button class="btn primary block" onClick={() => avanti(false)}>
              Giro successivo
            </button>
          </div>
        ) : stato.giocata ? (
          <div class="card center" style="margin-top:14px">
            <p class="muted" style="margin-top:0">Mostra il telefono al giudice. Hai vinto il giro?</p>
            <div class="row">
              <button class="btn primary grow" onClick={() => avanti(true)}>
                <Icon nome="trofeo" /> Sì, +1
              </button>
              <button class="btn grow" onClick={() => avanti(false)}>
                No, avanti
              </button>
            </div>
          </div>
        ) : (
          <>
            <p class="sezione-titolo">La tua mano · scegli una carta</p>
            <div class="mano">
              {stato.mano.map((j) => {
                const testo = cartaDi(imp, stato.io, j);
                return (
                  <button class={`carta-bianca ${scelta === j ? 'selezionata' : ''} ${testo === BIANCA ? 'vuota' : ''}`} onClick={() => setScelta(j)}>
                    {testo === BIANCA ? (
                      <>
                        <Icon nome="matita" size={18} /> Carta bianca: scrivi tu
                      </>
                    ) : (
                      testo
                    )}
                  </button>
                );
              })}
            </div>
            {scelta !== null && cartaDi(imp, stato.io, scelta) === BIANCA && (
              <input type="text" maxLength={60} placeholder="Scrivi la tua risposta" value={bianca} style="margin-top:10px" onInput={(e) => setBianca((e.target as HTMLInputElement).value)} />
            )}
            <button
              class="btn primary block"
              style="margin-top:12px"
              disabled={scelta === null || (cartaDi(imp, stato.io, scelta) === BIANCA && !bianca.trim())}
              onClick={() => scelta !== null && gioca(scelta, cartaDi(imp, stato.io, scelta) || bianca.trim())}
            >
              <Icon nome="play" /> Gioca questa carta
            </button>
          </>
        )}
        <button class="btn ghost block" style="margin-top:10px" onClick={() => confirm('Uscire dalla partita? Perderai la tua mano e i punti.') && (setStato(null), setVista('inizio'))}>
          Esci dalla partita
        </button>
      </div>
    );
  }

  // ---------- scelta del numero ----------
  if (vista === 'scegli') {
    const i = decodificaCarte(codiceIn);
    if (!i) return null;
    return (
      <div>
        <div class="card center">
          <p class="muted" style="margin:0">Codice partita</p>
          <strong class="codice">{leggibileCarte(codiceIn.toUpperCase().replace(/[^A-Z0-9]/g, ''))}</strong>
          <p class="small muted">
            {i.giocatori} giocatori · mazzo {i.mazzo}
          </p>
        </div>
        <div class="card">
          <h3>Che numero sei?</h3>
          <p class="muted small">Mettetevi d'accordo: ognuno prende un numero diverso. Il giudice gira in quest'ordine.</p>
          <div class="chips">
            {[...Array(i.giocatori).keys()].map((k) => (
              <button class="chip numero" onClick={() => entra(codiceIn, k)}>
                {k + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (vista === 'crea') {
    const crea = () => {
      const codice = codificaCarte({ seme: nuovoSeme(), giocatori: numGiocatori, mazzo });
      setCodiceIn(codice);
      setVista('scegli');
    };
    return (
      <div>
        <div class="card stack">
          <div class="row">
            <span class="grow">
              <strong>Giocatori</strong>
              <br />
              <span class="muted small">ognuno con il suo telefono</span>
            </span>
            <div class="stepper">
              <button class="icon-btn" aria-label="Meno giocatori" onClick={() => setNumGiocatori(Math.max(3, numGiocatori - 1))}>
                <Icon nome="meno" />
              </button>
              <span class="val">{numGiocatori}</span>
              <button class="icon-btn" aria-label="Più giocatori" onClick={() => setNumGiocatori(Math.min(12, numGiocatori + 1))}>
                <Icon nome="piu" />
              </button>
            </div>
          </div>
          <div>
            <strong>Mazzo</strong>
            <div class="chips" style="margin-top:8px">
              {(
                [
                  ['normale', 'Per tutti'],
                  ['misto', 'Misto'],
                  ['piccante', 'Piccante 18+'],
                  ['didascalie', 'Didascalie (con le vostre foto)'],
                ] as const
              ).map(([id, nome]) => (
                <button class="chip" aria-pressed={mazzo === id} onClick={() => setMazzo(id)}>
                  {nome}
                </button>
              ))}
            </div>
            {(mazzo === 'misto' || mazzo === 'piccante') && <p class="muted small" style="margin:8px 0 0">Volgare e irriverente: solo tra amici adulti.</p>}
            {mazzo === 'didascalie' && <p class="muted small" style="margin:8px 0 0">A ogni giro il giudice mostra una foto dalla sua galleria e gli altri giocano la didascalia più azzeccata, come nei meme.</p>}
          </div>
        </div>
        <div class="stack">
          <button class="btn primary block" onClick={crea}>
            <Icon nome="play" /> Crea la partita
          </button>
          <button class="btn ghost block" onClick={() => setVista('inizio')}>
            <Icon nome="indietro" /> Indietro
          </button>
        </div>
      </div>
    );
  }

  if (vista === 'unisciti') {
    return (
      <div>
        <div class="card">
          <h3>Codice della partita</h3>
          <p class="muted small">Lo trovi sul telefono di chi ha creato la partita (o inquadra il suo QR).</p>
          <input type="text" class="codice" placeholder="ABC-DEF" autoCapitalize="characters" autoComplete="off" value={codiceIn} onInput={(e) => (setCodiceIn((e.target as HTMLInputElement).value), setErrore(''))} />
          {errore && <p class="small" style="color:var(--danger);margin:8px 0 0">{errore}</p>}
        </div>
        <div class="stack">
          <button class="btn primary block" disabled={!codiceIn.trim()} onClick={() => (decodificaCarte(codiceIn) ? setVista('scegli') : setErrore('Codice non valido: sono 6 caratteri.'))}>
            Entra
          </button>
          <button class="btn ghost block" onClick={() => setVista('inizio')}>
            <Icon nome="indietro" /> Indietro
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <details class="regole" open>
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>Ognuno gioca con il suo telefono: uno crea la partita, gli altri entrano con il codice o il QR e scelgono un numero.</li>
          <li>A ogni giro c'è un giudice. Tutti vedono la stessa frase con un buco da riempire.</li>
          <li>Gli altri scelgono la carta più divertente dalla propria mano e mostrano il telefono al giudice.</li>
          <li>Il giudice sceglie la migliore: chi vince si segna un punto. Poi il giudice passa al numero successivo.</li>
          <li>Le carte bianche si scrivono come si vuole.</li>
        </ul>
      </details>
      {stato && (
        <button class="card scelta" onClick={() => setVista('partita')} style="border-color:var(--accent)">
          <Icon nome="rigioca" size={28} />
          <span>
            <strong>Riprendi la partita</strong>
            <br />
            <span class="muted small">
              {leggibileCarte(stato.codice)} · giocatore {stato.io + 1} · {stato.punti} punti
            </span>
          </span>
        </button>
      )}
      <button class="card scelta" onClick={() => setVista('crea')}>
        <span class="tema-ico" style="background:color-mix(in srgb, var(--accent) 20%, transparent);color:var(--accent);width:52px;height:52px">
          <Icon nome="ventaglio" size={26} />
        </span>
        <span>
          <strong>Crea una partita</strong>
          <br />
          <span class="muted small">Scegli quanti siete e il mazzo.</span>
        </span>
      </button>
      <button class="card scelta" onClick={() => setVista('unisciti')}>
        <span class="tema-ico" style="background:color-mix(in srgb, var(--lupi) 20%, transparent);color:var(--lupi);width:52px;height:52px">
          <Icon nome="collegamento" size={26} />
        </span>
        <span>
          <strong>Ho un codice</strong>
          <br />
          <span class="muted small">Entra nella partita di un amico.</span>
        </span>
      </button>
    </div>
  );
}
