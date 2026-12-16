import { useEffect, useRef, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import { mazzi } from '../data/mazzi';
import { aCaso, mescola, usePersistito, useSchermoAcceso, suona, sbloccaAudio, vibra, leggi, scrivi, formattaTempo } from '../lib/util';

type Modalita = 'scritta' | 'mazzo';
type Fase = 'setup' | 'scrivi' | 'pronto' | 'conto' | 'gioco' | 'esito' | 'riepilogo';
type Esito = { parola: string; ok: boolean };
type Round = { chi: string; scrittore: string; parola: string; ok: boolean; secondi: number; domande: number };

const ICONE_MAZZI: Record<string, string> = {
  personaggi: 'corona', storici: 'clessidra', azioni: 'maschera2', cibo: 'forchetta', animali: 'zampa', luoghi: 'pin',
  casa: 'casa', mestieri: 'valigetta', sport: 'palla', trasporti: 'bus', natura: 'foglia', feste: 'regalo',
};

async function schermoIntero(on: boolean) {
  try {
    if (on) {
      await document.documentElement.requestFullscreen?.();
      await (screen.orientation as any)?.lock?.('landscape');
    } else if (document.fullscreenElement) {
      (screen.orientation as any)?.unlock?.();
      await document.exitFullscreen();
    }
  } catch {
    /* non supportato (es. iPhone): si gioca lo stesso */
  }
}

export default function ChiSono() {
  const [modalita, setModalita] = usePersistito<Modalita>('chisono:modalita', 'scritta');
  const [scelti, setScelti] = usePersistito<string[]>('chisono:mazzi', ['personaggi', 'storici', 'animali']);
  const [durata, setDurata] = usePersistito('chisono:durata', 60);
  const [limite, setLimite] = usePersistito('chisono:limite', 0); // minuti, 0 = senza limite (modalità scritta)
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [punti, setPunti] = useState<Record<string, number>>({});
  const [rounds, setRounds] = useState<Round[]>([]);
  const [turno, setTurno] = useState(0);
  const [fase, setFase] = useState<Fase>('setup');
  const [coda, setCoda] = useState<string[]>([]);
  const [esiti, setEsiti] = useState<Esito[]>([]);
  const [resta, setResta] = useState(0);
  const [trascorsi, setTrascorsi] = useState(0);
  const [domande, setDomande] = useState(0);
  const [scritta, setScritta] = useState('');
  const [conto, setConto] = useState(3);
  const [lampo, setLampo] = useState<'ok' | 'passo' | null>(null);
  const bloccato = useRef(false);
  useSchermoAcceso(fase !== 'setup');

  const n = giocatori.length;
  const chi = n ? giocatori[turno % n] : null;
  const scrittore = n > 1 ? giocatori[(turno + 1) % n] : null;
  const parola = modalita === 'scritta' ? scritta.trim() : coda[0];
  const paroleMazzi = () => [...new Set(mazzi.filter((m) => scelti.includes(m.id)).flatMap((m) => m.parole))];

  // conto alla rovescia prima di iniziare
  useEffect(() => {
    if (fase !== 'conto') return;
    if (conto === 0) {
      setFase('gioco');
      setResta(modalita === 'mazzo' ? durata : limite * 60);
      setTrascorsi(0);
      suona([988], 0.2);
      return;
    }
    suona([660], 0.1);
    const t = setTimeout(() => setConto(conto - 1), 800);
    return () => clearTimeout(t);
  }, [fase, conto]);

  // orologio del turno
  useEffect(() => {
    if (fase !== 'gioco') return;
    const t = setInterval(() => {
      setTrascorsi((x) => x + 1);
      setResta((r) => r - 1);
    }, 1000);
    return () => clearInterval(t);
  }, [fase]);

  useEffect(() => {
    if (fase !== 'gioco') return;
    const aTempo = modalita === 'mazzo' || limite > 0;
    if (!aTempo) return;
    if (resta <= 0) {
      if (modalita === 'mazzo') chiudiMazzo();
      else chiudiScritta(false);
    } else if (resta <= 5) suona([1200], 0.05);
  }, [resta]);

  const fineSuoni = () => {
    vibra([300, 100, 300]);
    suona([660, 520, 392], 0.22);
    schermoIntero(false);
  };

  const chiudiMazzo = () => {
    fineSuoni();
    setFase('riepilogo');
    if (chi) setPunti((p) => ({ ...p, [chi]: (p[chi] ?? 0) + esiti.filter((e) => e.ok).length }));
  };

  const chiudiScritta = (ok: boolean) => {
    if (ok) {
      vibra([60, 40, 120]);
      suona([784, 988, 1318], 0.14);
      schermoIntero(false);
    } else fineSuoni();
    setRounds((r) => [...r, { chi: chi ?? '', scrittore: scrittore ?? '', parola, ok, secondi: trascorsi, domande }]);
    setFase('esito');
  };

  const preparaCoda = () => {
    const tutte = paroleMazzi();
    const usate = leggi<string[]>('chisono:usate', []);
    let nuove = tutte.filter((p) => !usate.includes(p));
    if (nuove.length < 30) {
      nuove = tutte;
      scrivi('chisono:usate', []);
    }
    return mescola(nuove);
  };

  const partenza = () => {
    sbloccaAudio();
    if (modalita === 'mazzo') {
      setCoda(preparaCoda());
      setEsiti([]);
    }
    setDomande(0);
    setConto(3);
    schermoIntero(true);
    setFase('conto');
  };

  const rispondi = (ok: boolean) => {
    if (bloccato.current || !parola) return;
    bloccato.current = true;
    setEsiti((e) => [...e, { parola, ok }]);
    scrivi('chisono:usate', [...leggi<string[]>('chisono:usate', []), parola].slice(-400));
    setLampo(ok ? 'ok' : 'passo');
    vibra(ok ? 60 : [30, 40, 30]);
    suona(ok ? [784, 1046] : [330], 0.1);
    setTimeout(() => {
      setLampo(null);
      setCoda((c) => (c.length > 1 ? c.slice(1) : preparaCoda()));
      bloccato.current = false;
    }, 650);
  };

  const prossimo = () => {
    setTurno(turno + 1);
    setScritta('');
    setFase(modalita === 'scritta' ? 'scrivi' : 'pronto');
  };

  // ---------- schermo in fronte ----------
  if (fase === 'conto' || fase === 'gioco') {
    const orologio =
      modalita === 'mazzo' || limite > 0 ? formattaTempo(Math.max(0, resta)) : formattaTempo(trascorsi);
    return (
      <div class={`fronte ${lampo ?? ''}`}>
        {fase === 'conto' ? (
          <div class="fronte-centro">
            <p class="fronte-nota">Telefono in fronte, schermo verso gli altri</p>
            <div class="fronte-parola">{conto}</div>
          </div>
        ) : modalita === 'mazzo' ? (
          <>
            <div class="fronte-tempo">{orologio}</div>
            <div class="fronte-centro">
              <div class="fronte-parola">{lampo === 'ok' ? 'Indovinato!' : lampo === 'passo' ? 'Passo' : parola}</div>
            </div>
            <button class="fronte-zona sinistra" onClick={() => rispondi(false)} aria-label="Passo">
              <span>Passo</span>
            </button>
            <button class="fronte-zona destra" onClick={() => rispondi(true)} aria-label="Indovinato">
              <span>Indovinato</span>
            </button>
          </>
        ) : (
          <>
            <div class="fronte-tempo">{orologio}</div>
            <button class="fronte-centro fronte-tocco" onClick={() => (setDomande(domande + 1), vibra(15))}>
              <div class="fronte-parola">{parola}</div>
              <div class="fronte-domande">
                <Icon nome="domanda" size={18} /> {domande} {domande === 1 ? 'domanda' : 'domande'} · tocca il nome per contarne una
              </div>
            </button>
            <button class="fronte-angolo sinistra" onClick={() => chiudiScritta(false)}>
              <Icon nome="bandiera" size={18} /> Mi arrendo
            </button>
            <button class="fronte-angolo destra ok" onClick={() => chiudiScritta(true)}>
              <Icon nome="ok" size={18} /> Indovinato!
            </button>
          </>
        )}
      </div>
    );
  }

  const classificaScritta = () => {
    const tab: Record<string, { ok: number; secondi: number; domande: number }> = {};
    giocatori.forEach((g) => (tab[g] = { ok: 0, secondi: 0, domande: 0 }));
    rounds.forEach((r) => {
      const t = (tab[r.chi] ??= { ok: 0, secondi: 0, domande: 0 });
      if (r.ok) {
        t.ok++;
        t.secondi += r.secondi;
        t.domande += r.domande;
      }
    });
    return Object.entries(tab).sort((a, b) => b[1].ok - a[1].ok || a[1].domande - b[1].domande || a[1].secondi - b[1].secondi);
  };

  // ---------- esito (modalità scritta) ----------
  if (fase === 'esito') {
    const r = rounds[rounds.length - 1];
    return (
      <div>
        <div class="reveal-card" style={`margin-bottom:14px;border-color:${r.ok ? 'var(--ok)' : 'var(--line)'}`}>
          <Icon nome={r.ok ? 'trofeo' : 'bandiera'} size={48} />
          <p class="muted" style="margin:6px 0 0">
            {r.chi} {r.ok ? 'ha indovinato' : 'si è arreso'}: era
          </p>
          <div class="big">{r.parola}</div>
          <p class="muted" style="margin:0">
            {formattaTempo(r.secondi)} · {r.domande} {r.domande === 1 ? 'domanda' : 'domande'} · scritto da {r.scrittore}
          </p>
        </div>
        {rounds.length > 0 && (
          <div class="card soft">
            <h3>
              <Icon nome="trofeo" size={20} /> Classifica
            </h3>
            <p class="muted small" style="margin:0 0 8px">Conta chi ha indovinato di più, poi chi ha fatto meno domande.</p>
            <ul class="list">
              {classificaScritta().map(([g, t], i) => (
                <li>
                  <span class="badge">{i + 1}</span>
                  <span class="grow">{g}</span>
                  <span class="muted small">
                    {t.ok} {t.ok === 1 ? 'indovinato' : 'indovinati'}
                    {t.ok > 0 && ` · ${t.domande} dom.`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div class="stack">
          <button class="btn primary block" onClick={prossimo}>
            <Icon nome="play" /> Tocca a {giocatori[(turno + 1) % n]}
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
            Cambia impostazioni
          </button>
        </div>
      </div>
    );
  }

  // ---------- riepilogo (modalità mazzo) ----------
  if (fase === 'riepilogo') {
    const giuste = esiti.filter((e) => e.ok).length;
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          {chi && <p class="muted" style="margin:0">{chi}</p>}
          <div class="big">
            {giuste} {giuste === 1 ? 'indovinata' : 'indovinate'}
          </div>
          <p class="muted" style="margin:0">su {esiti.length} parole</p>
        </div>
        <div class="card">
          <ul class="list">
            {esiti.map((e) => (
              <li style={e.ok ? '' : 'opacity:.55'}>
                <span class="grow">{e.parola}</span>
                <Icon nome={e.ok ? 'ok' : 'chiudi'} size={18} />
              </li>
            ))}
          </ul>
        </div>
        {n > 0 && (
          <div class="card soft">
            <h3>
              <Icon nome="trofeo" size={20} /> Classifica
            </h3>
            <ul class="list">
              {[...giocatori]
                .sort((a, b) => (punti[b] ?? 0) - (punti[a] ?? 0))
                .map((g) => (
                  <li>
                    <span class="grow">{g}</span>
                    <strong>{punti[g] ?? 0}</strong>
                  </li>
                ))}
            </ul>
          </div>
        )}
        <div class="stack">
          <button class="btn primary block" onClick={prossimo}>
            <Icon nome="play" /> {n ? `Tocca a ${giocatori[(turno + 1) % n]}` : 'Altro turno'}
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
            Cambia impostazioni
          </button>
        </div>
      </div>
    );
  }

  // ---------- un amico scrive il nome ----------
  if (fase === 'scrivi') {
    return (
      <div class="pass">
        <p class="muted" style="margin:0">
          {chi} non deve guardare. Passa il telefono a
        </p>
        <div class="nome">{scrittore}</div>
        <div class="card" style="text-align:left;margin:0">
          <label for="parola-segreta" style="font-weight:700">
            Chi o cosa sarà {chi}?
          </label>
          <input
            id="parola-segreta"
            type="text"
            style="margin-top:10px"
            placeholder="Un personaggio, un animale, un oggetto..."
            value={scritta}
            maxLength={40}
            autoComplete="off"
            onInput={(e) => setScritta((e.target as HTMLInputElement).value)}
          />
          <button class="chip" style="margin-top:10px" onClick={() => setScritta(aCaso(paroleMazzi().length ? paroleMazzi() : ['Napoleone']))}>
            <Icon nome="dado" size={14} /> Suggeriscimi qualcosa
          </button>
        </div>
        <button class="btn primary block" disabled={!scritta.trim()} onClick={() => setFase('pronto')}>
          <Icon nome="ok" /> Fatto, nascondi
        </button>
      </div>
    );
  }

  if (fase === 'pronto') {
    return (
      <div class="pass">
        {chi && <p style="margin:0">{modalita === 'scritta' ? 'Ora passa il telefono a' : 'Tocca a'}</p>}
        {chi && <div class="nome">{chi}</div>}
        <ol class="small" style="text-align:left;margin:0;padding-left:1.2em;color:var(--muted)">
          <li>Gira il telefono in orizzontale, senza guardare lo schermo.</li>
          <li>Appoggialo sulla fronte con lo schermo verso gli altri.</li>
          {modalita === 'scritta' ? (
            <>
              <li>Fai domande a cui gli altri rispondono solo sì o no.</li>
              <li>Quando indovini tocca "Indovinato!" in basso a destra.</li>
            </>
          ) : (
            <>
              <li>Gli altri ti danno indizi senza dire la parola.</li>
              <li>Tocca a destra se indovini, a sinistra per passare.</li>
            </>
          )}
        </ol>
        <button class="btn primary block" onClick={partenza}>
          <Icon nome="play" /> Via
        </button>
      </div>
    );
  }

  // ---------- impostazioni ----------
  const minimo = modalita === 'scritta' ? 2 : 0;
  return (
    <div>
      <details class="regole">
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>
            <strong>Scritto da un amico</strong>: a turno qualcuno scrive di nascosto un personaggio o una cosa. Chi tiene il
            telefono in fronte fa domande sì/no finché non indovina. Vince chi indovina con meno domande.
          </li>
          <li>
            <strong>Mazzo a tempo</strong>: il telefono pesca le parole. Gli altri danno indizi o mimano; tocca a destra se
            indovini, a sinistra per passare. Più parole indovini prima dello stop, meglio è.
          </li>
        </ul>
      </details>

      <div class="card">
        <h3>Modalità</h3>
        <div class="chips">
          <button class="chip" aria-pressed={modalita === 'scritta'} onClick={() => setModalita('scritta')}>
            <Icon nome="matita" size={16} /> Scritto da un amico
          </button>
          <button class="chip" aria-pressed={modalita === 'mazzo'} onClick={() => setModalita('mazzo')}>
            <Icon nome="timer" size={16} /> Mazzo a tempo
          </button>
        </div>
      </div>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={minimo} />

      <div class="card">
        <h3>{modalita === 'scritta' ? 'Mazzi per i suggerimenti' : 'Mazzi'}</h3>
        <div class="chips">
          {mazzi.map((m) => {
            const on = scelti.includes(m.id);
            return (
              <button class="chip" aria-pressed={on} onClick={() => setScelti(on ? scelti.filter((x) => x !== m.id) : [...scelti, m.id])}>
                <Icon nome={ICONE_MAZZI[m.id] ?? 'dado'} size={16} />
                {m.nome}
              </button>
            );
          })}
        </div>
      </div>

      <div class="card">
        {modalita === 'mazzo' ? (
          <div class="row">
            <span class="grow">
              <strong>Tempo per turno</strong>
            </span>
            <div class="stepper">
              <button class="icon-btn" aria-label="Meno tempo" onClick={() => setDurata(Math.max(30, durata - 15))}>
                <Icon nome="meno" />
              </button>
              <span class="val" style="min-width:3ch">{durata}s</span>
              <button class="icon-btn" aria-label="Più tempo" onClick={() => setDurata(Math.min(180, durata + 15))}>
                <Icon nome="piu" />
              </button>
            </div>
          </div>
        ) : (
          <div class="row">
            <span class="grow">
              <strong>Tempo massimo</strong>
            </span>
            <div class="stepper">
              <button class="icon-btn" aria-label="Meno tempo" onClick={() => setLimite(Math.max(0, limite - 1))}>
                <Icon nome="meno" />
              </button>
              <span class="val" style="min-width:5ch;font-size:1.05rem">{limite ? `${limite} min` : 'libero'}</span>
              <button class="icon-btn" aria-label="Più tempo" onClick={() => setLimite(Math.min(10, limite + 1))}>
                <Icon nome="piu" />
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        class="btn primary block"
        disabled={n < minimo || (modalita === 'mazzo' && scelti.length === 0)}
        onClick={() => {
          setTurno(0);
          setPunti({});
          setRounds([]);
          setScritta('');
          setFase(modalita === 'scritta' ? 'scrivi' : 'pronto');
        }}
      >
        <Icon nome="play" /> Inizia
      </button>
    </div>
  );
}
