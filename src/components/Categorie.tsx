import { useEffect, useRef, useState } from 'preact/hooks';
import qrcode from 'qrcode-generator';
import Icon from './Icon';
import Giocatori from './Giocatori';
import {
  CATEGORIE, FACILI, DIFFICILI, categorieDaSeme, codifica, decodifica, leggibile, letteraDelGiro, nuovoSeme,
  type Impostazioni,
} from '../lib/partitaCategorie';
import { aCaso, usePersistito, useSchermoAcceso, suona, sbloccaAudio, vibra, formattaTempo } from '../lib/util';

type Vista = 'inizio' | 'arbitro-setup' | 'arbitro' | 'unisciti' | 'foglio';
type PartitaArbitro = { codice: string; giro: number; punti: Record<number, Record<string, number>> };
type Foglio = { codice: string; giro: number; risposte: Record<number, string[]>; voti: Record<number, number[]>; corretti: number[] };

const normalizza = (s: string) => s.trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();

/** Timer condiviso da arbitro e foglio. */
function useTimer(durata: number) {
  const [resta, setResta] = useState(durata);
  const [va, setVa] = useState(false);
  useEffect(() => {
    if (!va) return;
    const t = setInterval(() => setResta((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [va]);
  useEffect(() => {
    if (!va) return;
    if (resta === 0) {
      setVa(false);
      vibra([300, 100, 300]);
      suona([660, 520, 392], 0.22);
    } else if (resta <= 5) suona([1200], 0.06);
  }, [resta]);
  const avvia = () => {
    sbloccaAudio();
    setResta(durata);
    setVa(true);
  };
  return { resta, va, setVa, avvia, ferma: () => setResta(0), azzera: () => (setVa(false), setResta(durata)) };
}

function Lettera({ lettera, gira }: { lettera: string; gira: boolean }) {
  return (
    <div key={gira ? 'gira' : lettera} class={`lettera ${gira ? 'gira' : 'atterra'}`} aria-live="polite">
      {lettera}
    </div>
  );
}

function Qr({ testo }: { testo: string }) {
  const qr = qrcode(0, 'M');
  qr.addData(testo);
  qr.make();
  return <div class="qr" dangerouslySetInnerHTML={{ __html: qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) }} />;
}

// ======================= ARBITRO =======================

function Arbitro({ imp, partita, setPartita, giocatori, onEsci }: {
  imp: Impostazioni;
  partita: PartitaArbitro;
  setPartita: (p: PartitaArbitro) => void;
  giocatori: string[];
  onEsci: () => void;
}) {
  const timer = useTimer(imp.durata);
  const [mostra, setMostra] = useState<string | null>(null);
  const [qr, setQr] = useState(false);
  const intervallo = useRef<number>();
  const giro = partita.giro;
  const lettera = giro >= 0 ? letteraDelGiro(imp, giro) : '';
  const link = typeof location !== 'undefined' ? `${location.origin}/nomi-cose-citta?p=${partita.codice}` : '';

  const estrai = () => {
    sbloccaAudio();
    const g = giro + 1;
    const finale = letteraDelGiro(imp, g);
    const alfabeto = imp.difficili ? [...FACILI, ...DIFFICILI] : FACILI;
    let n = 0;
    timer.azzera();
    clearInterval(intervallo.current);
    intervallo.current = window.setInterval(() => {
      n++;
      setMostra(aCaso(alfabeto));
      if (n >= 14) {
        clearInterval(intervallo.current);
        setMostra(null);
        setPartita({ ...partita, giro: g });
        vibra(40);
        timer.avvia();
      }
    }, 60);
  };

  const puntiGiro = partita.punti[giro] ?? {};
  const setPunti = (g: string, v: number) =>
    setPartita({ ...partita, punti: { ...partita.punti, [giro]: { ...puntiGiro, [g]: Math.max(0, v) } } });
  const totale = (g: string) => Object.values(partita.punti).reduce((s, r) => s + (r[g] ?? 0), 0);
  const classifica = [...giocatori].sort((a, b) => totale(b) - totale(a));

  const condividi = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Nomi, cose, città su Passamano', text: `Codice partita ${leggibile(partita.codice)}`, url: link });
      else {
        await navigator.clipboard.writeText(link);
        alert('Link copiato');
      }
    } catch {}
  };

  return (
    <div>
      <div class="card codice-partita">
        <div class="row">
          <span class="grow">
            <span class="sezione-titolo" style="margin:0">Codice partita</span>
            <br />
            <strong class="codice">{leggibile(partita.codice)}</strong>
          </span>
          <button class="icon-btn" aria-label="Mostra il QR code" onClick={() => setQr(!qr)}>
            <Icon nome="qr" />
          </button>
          <button class="icon-btn" aria-label="Condividi il link" onClick={condividi}>
            <Icon nome="condividi" />
          </button>
        </div>
        {qr && (
          <div class="center" style="margin-top:12px">
            <Qr testo={link} />
            <p class="muted small" style="margin:6px 0 0">Inquadralo con la fotocamera per aprire il foglio risposte.</p>
          </div>
        )}
        <p class="muted small" style="margin:10px 0 0">
          Gli altri aprono Passamano, Nomi cose città, "Ho un codice" e scrivono questo codice: avranno le stesse categorie e le
          stesse lettere.
        </p>
      </div>

      {giro < 0 && !mostra ? (
        <button class="btn primary block" onClick={estrai}>
          <Icon nome="dado" /> Estrai la prima lettera
        </button>
      ) : (
        <>
          <p class="sezione-titolo center" style="margin-top:4px">Giro {mostra ? giro + 2 : giro + 1}</p>
          <Lettera lettera={mostra ?? lettera} gira={!!mostra} />
          <div class="card center" style="padding:12px">
            <span style={`font:800 2.4rem var(--font-display);${timer.resta === 0 && !mostra ? 'color:var(--danger)' : ''}`}>
              {mostra ? '...' : timer.resta === 0 ? 'Stop!' : formattaTempo(timer.resta)}
            </span>
            {!mostra && timer.resta > 0 && (
              <div class="row" style="justify-content:center;margin-top:6px">
                <button class="btn" onClick={() => (timer.va ? timer.setVa(false) : timer.setVa(true))}>
                  {timer.va ? 'Pausa' : 'Riprendi'}
                </button>
                <button class="btn" onClick={timer.ferma}>
                  Ferma
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <details class="regole">
        <summary>
          <Icon nome="foglio" /> Categorie di questa partita ({imp.categorie.length})
        </summary>
        <ol class="elenco-cat" style="margin-bottom:12px">
          {imp.categorie.map((i) => (
            <li>{CATEGORIE[i]}</li>
          ))}
        </ol>
      </details>

      {giro >= 0 && giocatori.length > 0 && (
        <div class="card">
          <h3>Punti del giro {giro + 1}</h3>
          <p class="muted small" style="margin:0 0 10px">Ognuno ti dice il suo totale, calcolato sul proprio foglio.</p>
          <ul class="list">
            {giocatori.map((g) => (
              <li key={g}>
                <span class="grow">{g}</span>
                <button class="icon-btn" aria-label={`Togli 5 punti a ${g}`} onClick={() => setPunti(g, (puntiGiro[g] ?? 0) - 5)}>
                  <Icon nome="meno" size={18} />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  class="punti-input"
                  aria-label={`Punti di ${g}`}
                  value={puntiGiro[g] ?? 0}
                  onInput={(e) => setPunti(g, parseInt((e.target as HTMLInputElement).value || '0', 10) || 0)}
                />
                <button class="icon-btn" aria-label={`Aggiungi 5 punti a ${g}`} onClick={() => setPunti(g, (puntiGiro[g] ?? 0) + 5)}>
                  <Icon nome="piu" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {giro >= 0 && giocatori.length > 0 && (
        <div class="card soft">
          <h3>
            <Icon nome="trofeo" size={20} /> Classifica dopo {giro + 1} {giro === 0 ? 'giro' : 'giri'}
          </h3>
          <ul class="list">
            {classifica.map((g, i) => (
              <li>
                <span class="badge">{i + 1}</span>
                <span class="grow">{g}</span>
                <strong>{totale(g)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div class="stack">
        {giro >= 0 && (
          <button class="btn primary block" onClick={estrai} disabled={!!mostra}>
            <Icon nome="dado" /> Giro successivo
          </button>
        )}
        <button class="btn ghost block" onClick={() => confirm('Chiudere questa partita? I punteggi verranno cancellati.') && onEsci()}>
          Chiudi la partita
        </button>
      </div>
    </div>
  );
}

// ======================= FOGLIO RISPOSTE =======================

function FoglioRisposte({ imp, foglio, setFoglio, onEsci }: {
  imp: Impostazioni;
  foglio: Foglio;
  setFoglio: (f: Foglio) => void;
  onEsci: () => void;
}) {
  const timer = useTimer(imp.durata);
  const giro = foglio.giro;
  const lettera = letteraDelGiro(imp, giro);
  const risposte = foglio.risposte[giro] ?? imp.categorie.map(() => '');
  const corretto = foglio.corretti.includes(giro);
  const valida = (r: string) => r.trim().length > 1 && normalizza(r).startsWith(lettera);
  const voti = foglio.voti[giro] ?? risposte.map((r) => (valida(r) ? 10 : 0));
  const totaleGiro = voti.reduce((a, b) => a + b, 0);
  const totale = Object.entries(foglio.voti).reduce(
    (s, [g, v]) => s + (foglio.corretti.includes(Number(g)) ? v.reduce((a, b) => a + b, 0) : 0),
    0,
  );

  const scrivi = (i: number, v: string) => {
    const r = [...risposte];
    r[i] = v;
    setFoglio({ ...foglio, risposte: { ...foglio.risposte, [giro]: r } });
  };
  const vota = (i: number, v: number) => {
    const nv = [...voti];
    nv[i] = v;
    setFoglio({ ...foglio, voti: { ...foglio.voti, [giro]: nv } });
  };
  const vaiAGiro = (g: number) => {
    timer.azzera();
    setFoglio({ ...foglio, giro: Math.max(0, g) });
  };

  return (
    <div>
      <div class="row" style="margin-bottom:6px">
        <span class="badge">
          <Icon nome="collegamento" size={14} /> {leggibile(foglio.codice)}
        </span>
        <span class="grow" />
        <span class="badge">
          <Icon nome="trofeo" size={14} /> {totale} punti
        </span>
      </div>

      <div class="row giro-nav">
        <button class="icon-btn" aria-label="Giro precedente" disabled={giro === 0} onClick={() => vaiAGiro(giro - 1)}>
          <Icon nome="indietro" />
        </button>
        <div class="grow center">
          <span class="sezione-titolo">Giro {giro + 1}</span>
          <div class="lettera piccola">{lettera}</div>
        </div>
        <button class="icon-btn" aria-label="Giro successivo" onClick={() => vaiAGiro(giro + 1)}>
          <Icon nome="indietro" class="ruota" />
        </button>
      </div>
      <p class="muted small center" style="margin:0 0 10px">Vai al giro che annuncia l'arbitro: la lettera è la stessa.</p>

      <div class="card soft row" style="padding:10px 14px">
        <Icon nome="timer" />
        <span class="grow" style={`font:800 1.5rem var(--font-display);${timer.resta === 0 ? 'color:var(--danger)' : ''}`}>
          {timer.resta === 0 ? 'Stop!' : formattaTempo(timer.resta)}
        </span>
        {!timer.va ? (
          <button class="btn primary" onClick={timer.avvia}>
            Via!
          </button>
        ) : (
          <button class="btn" onClick={timer.ferma}>
            Stop
          </button>
        )}
      </div>

      <div class="card">
        {imp.categorie.map((c, i) => {
          const r = risposte[i] ?? '';
          const sbagliata = r.trim() && !normalizza(r).startsWith(lettera);
          return (
            <div class="risposta">
              <label for={`r${i}`}>{CATEGORIE[c]}</label>
              <input
                id={`r${i}`}
                type="text"
                autoComplete="off"
                autoCapitalize="sentences"
                placeholder={`${lettera}...`}
                value={r}
                readOnly={corretto}
                style={sbagliata ? 'border-color:var(--danger)' : ''}
                onInput={(e) => scrivi(i, (e.target as HTMLInputElement).value)}
              />
              {corretto && (
                <div class="chips voti">
                  {[0, 5, 10].map((v) => (
                    <button class="chip" aria-pressed={voti[i] === v} onClick={() => vota(i, v)}>
                      {v}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!corretto ? (
        <button
          class="btn primary block"
          onClick={() =>
            setFoglio({ ...foglio, voti: { ...foglio.voti, [giro]: voti }, corretti: [...foglio.corretti, giro] })
          }
        >
          <Icon nome="ok" /> Ho finito: correggi
        </button>
      ) : (
        <div class="card center" style="border-color:var(--accent)">
          <p class="muted small" style="margin:0">
            10 punti se nessuno ha la tua stessa risposta, 5 se è doppia, 0 se è vuota o non vale.
          </p>
          <div style="font:800 2.4rem var(--font-display);margin:6px 0">{totaleGiro} punti</div>
          <p class="small" style="margin:0">Comunicali all'arbitro.</p>
          <button class="chip" style="margin-top:10px" onClick={() => setFoglio({ ...foglio, corretti: foglio.corretti.filter((g) => g !== giro) })}>
            <Icon nome="matita" size={14} /> Modifica le risposte
          </button>
        </div>
      )}

      <div class="stack" style="margin-top:14px">
        {corretto && (
          <button class="btn block" onClick={() => vaiAGiro(giro + 1)}>
            Giro successivo
          </button>
        )}
        <button class="btn ghost block" onClick={() => confirm('Uscire dalla partita? Le tue risposte verranno cancellate.') && onEsci()}>
          Esci dalla partita
        </button>
      </div>
    </div>
  );
}

// ======================= PAGINA =======================

export default function Categorie() {
  const [vista, setVista] = useState<Vista>('inizio');
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [durata, setDurata] = usePersistito('categorie:durata', 90);
  const [difficili, setDifficili] = usePersistito('categorie:difficili', false);
  const [aMano, setAMano] = usePersistito('categorie:amano', false);
  const [scelte, setScelte] = usePersistito<number[]>('categorie:selezione', [0, 1, 2, 3, 4, 5, 6, 7]);
  const [seme, setSeme] = useState('');
  const [partita, setPartita] = usePersistito<PartitaArbitro | null>('categorie:partita', null);
  const [foglio, setFoglio] = usePersistito<Foglio | null>('categorie:foglio', null);
  const [codiceInput, setCodiceInput] = useState('');
  const [errore, setErrore] = useState('');
  useSchermoAcceso(vista === 'arbitro' || vista === 'foglio');

  useEffect(() => {
    setSeme(nuovoSeme());
    const p = new URLSearchParams(location.search).get('p');
    if (p && decodifica(p)) {
      const codice = p.toUpperCase().replace(/[^A-Z0-9]/g, '');
      setFoglio((f) => (f && f.codice === codice ? f : { codice, giro: 0, risposte: {}, voti: {}, corretti: [] }));
      setVista('foglio');
      history.replaceState(null, '', '/nomi-cose-citta');
    }
  }, []);

  const impArbitro = partita ? decodifica(partita.codice) : null;
  const impFoglio = foglio ? decodifica(foglio.codice) : null;

  if (vista === 'arbitro' && partita && impArbitro) {
    return <Arbitro imp={impArbitro} partita={partita} setPartita={setPartita} giocatori={giocatori} onEsci={() => (setPartita(null), setVista('inizio'))} />;
  }
  if (vista === 'foglio' && foglio && impFoglio) {
    return <FoglioRisposte imp={impFoglio} foglio={foglio} setFoglio={setFoglio} onEsci={() => (setFoglio(null), setVista('inizio'))} />;
  }

  if (vista === 'unisciti') {
    const entra = () => {
      const imp = decodifica(codiceInput);
      if (!imp) return setErrore('Codice non valido: controlla le lettere (sono 5 oppure 14).');
      const codice = codiceInput.toUpperCase().replace(/[^A-Z0-9]/g, '');
      setFoglio(foglio && foglio.codice === codice ? foglio : { codice, giro: 0, risposte: {}, voti: {}, corretti: [] });
      setVista('foglio');
    };
    return (
      <div>
        <div class="card">
          <h3>Codice della partita</h3>
          <p class="muted small">Lo trovi sul telefono dell'arbitro. Oppure inquadra il suo QR code con la fotocamera.</p>
          <input
            type="text"
            class="codice"
            placeholder="ABCD7"
            autoCapitalize="characters"
            autoComplete="off"
            value={codiceInput}
            onInput={(e) => (setCodiceInput((e.target as HTMLInputElement).value), setErrore(''))}
          />
          {errore && <p class="small" style="color:var(--danger);margin:8px 0 0">{errore}</p>}
        </div>
        <div class="stack">
          <button class="btn primary block" disabled={!codiceInput.trim()} onClick={entra}>
            <Icon nome="foglio" /> Apri il mio foglio
          </button>
          <button class="btn ghost block" onClick={() => setVista('inizio')}>
            <Icon nome="indietro" /> Indietro
          </button>
        </div>
      </div>
    );
  }

  if (vista === 'arbitro-setup') {
    const categorie = aMano ? scelte : seme ? categorieDaSeme(seme) : [];
    const crea = () => {
      const imp: Impostazioni = { seme, categorie, durata, difficili, aMano };
      setPartita({ codice: codifica(imp), giro: -1, punti: {} });
      setVista('arbitro');
    };
    return (
      <div>
        <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={0} />
        <p class="muted small" style="margin:-6px 0 14px">Servono solo per il segnapunti. Puoi giocare anche senza.</p>

        <div class="card">
          <div class="row" style="margin-bottom:10px">
            <h3 class="grow" style="margin:0">Categorie ({categorie.length})</h3>
          </div>
          <div class="chips" style="margin-bottom:12px">
            <button class="chip" aria-pressed={!aMano} onClick={() => setAMano(false)}>
              <Icon nome="dado" size={14} /> 8 a caso
            </button>
            <button class="chip" aria-pressed={aMano} onClick={() => setAMano(true)}>
              <Icon nome="matita" size={14} /> Le scelgo io
            </button>
          </div>
          {!aMano ? (
            <>
              <ol class="elenco-cat">
                {categorie.map((i) => (
                  <li>{CATEGORIE[i]}</li>
                ))}
              </ol>
              <button class="chip" style="margin-top:12px" onClick={() => setSeme(nuovoSeme())}>
                <Icon nome="mescola" size={14} /> Altre categorie
              </button>
              <p class="muted small" style="margin:10px 0 0">Con le categorie a caso il codice è di sole 5 lettere.</p>
            </>
          ) : (
            <div class="chips">
              {CATEGORIE.map((c, i) => {
                const on = scelte.includes(i);
                return (
                  <button class="chip" aria-pressed={on} onClick={() => setScelte(on ? scelte.filter((x) => x !== i) : [...scelte, i].sort((a, b) => a - b))}>
                    {c}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div class="card">
          <div class="row">
            <span class="grow">
              <strong>Tempo per giro</strong>
            </span>
            <div class="stepper">
              <button class="icon-btn" aria-label="Meno tempo" onClick={() => setDurata(Math.max(30, durata - 15))}>
                <Icon nome="meno" />
              </button>
              <span class="val" style="min-width:4ch">{formattaTempo(durata)}</span>
              <button class="icon-btn" aria-label="Più tempo" onClick={() => setDurata(Math.min(255, durata + 15))}>
                <Icon nome="piu" />
              </button>
            </div>
          </div>
          <label class="row" style="cursor:pointer;margin-top:14px">
            <input type="checkbox" checked={difficili} onChange={() => setDifficili(!difficili)} style="width:22px;height:22px" />
            <span class="grow">Anche lettere difficili (H, J, K, Q, W, X, Y)</span>
          </label>
        </div>

        <div class="stack">
          <button class="btn primary block" disabled={!categorie.length || !seme} onClick={crea}>
            <Icon nome="play" /> Crea la partita
          </button>
          <button class="btn ghost block" onClick={() => setVista('inizio')}>
            <Icon nome="indietro" /> Indietro
          </button>
        </div>
      </div>
    );
  }

  // inizio
  return (
    <div>
      <details class="regole">
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>Un telefono fa da <strong>arbitro</strong>: estrae la lettera, tiene il tempo e segna i punti.</li>
          <li>
            Gli altri aprono il <strong>foglio risposte</strong> sul proprio telefono con il codice della partita (o usano
            carta e penna).
          </li>
          <li>Per ogni categoria si scrive una parola che inizia con la lettera del giro.</li>
          <li>Allo stop si leggono le risposte: 10 punti se nessun altro ha la stessa, 5 se è doppia, 0 se manca.</li>
        </ul>
      </details>

      {partita && (
        <button class="card scelta" onClick={() => setVista('arbitro')} style="border-color:var(--accent)">
          <Icon nome="rigioca" size={28} />
          <span>
            <strong>Riprendi la partita da arbitro</strong>
            <br />
            <span class="muted small">
              Codice {leggibile(partita.codice)} · giro {partita.giro + 1}
            </span>
          </span>
        </button>
      )}
      {foglio && (
        <button class="card scelta" onClick={() => setVista('foglio')} style="border-color:var(--accent)">
          <Icon nome="rigioca" size={28} />
          <span>
            <strong>Riprendi il tuo foglio</strong>
            <br />
            <span class="muted small">
              Codice {leggibile(foglio.codice)} · giro {foglio.giro + 1}
            </span>
          </span>
        </button>
      )}

      <button class="card scelta" onClick={() => setVista('arbitro-setup')}>
        <span class="tema-ico" style="background:color-mix(in srgb, var(--accent) 20%, transparent);color:var(--accent);width:52px;height:52px">
          <Icon nome="timer" size={26} />
        </span>
        <span>
          <strong>Faccio l'arbitro</strong>
          <br />
          <span class="muted small">Crei la partita: lettera, tempo, giocatori e punteggi.</span>
        </span>
      </button>
      <button class="card scelta" onClick={() => setVista('unisciti')}>
        <span class="tema-ico" style="background:color-mix(in srgb, var(--lupi) 20%, transparent);color:var(--lupi);width:52px;height:52px">
          <Icon nome="foglio" size={26} />
        </span>
        <span>
          <strong>Ho un codice</strong>
          <br />
          <span class="muted small">Scrivi le tue risposte su questo telefono e calcola i tuoi punti.</span>
        </span>
      </button>
    </div>
  );
}
