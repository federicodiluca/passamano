import { useEffect, useRef, useState } from 'preact/hooks';
import Icon from './Icon';
import { mazzi } from '../data/mazzi';
import { mescola, usePersistito, useSchermoAcceso, suona, sbloccaAudio, vibra, leggi, scrivi } from '../lib/util';

type Fase = 'setup' | 'pronto' | 'conto' | 'gioco' | 'riepilogo';
type Esito = { parola: string; ok: boolean };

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
  const [scelti, setScelti] = usePersistito<string[]>('chisono:mazzi', ['personaggi', 'animali', 'mestieri']);
  const [durata, setDurata] = usePersistito('chisono:durata', 60);
  const [giocatori] = usePersistito<string[]>('giocatori', []);
  const [punti, setPunti] = useState<Record<string, number>>({});
  const [turno, setTurno] = useState(0);
  const [fase, setFase] = useState<Fase>('setup');
  const [coda, setCoda] = useState<string[]>([]);
  const [esiti, setEsiti] = useState<Esito[]>([]);
  const [resta, setResta] = useState(0);
  const [conto, setConto] = useState(3);
  const [lampo, setLampo] = useState<'ok' | 'passo' | null>(null);
  const bloccato = useRef(false);
  useSchermoAcceso(fase !== 'setup');

  const chi = giocatori.length ? giocatori[turno % giocatori.length] : null;
  const parola = coda[0];

  // conto alla rovescia prima di iniziare
  useEffect(() => {
    if (fase !== 'conto') return;
    if (conto === 0) {
      setFase('gioco');
      setResta(durata);
      suona([988], 0.2);
      return;
    }
    suona([660], 0.1);
    const t = setTimeout(() => setConto(conto - 1), 800);
    return () => clearTimeout(t);
  }, [fase, conto]);

  // tempo del turno
  useEffect(() => {
    if (fase !== 'gioco') return;
    const t = setInterval(() => setResta((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [fase]);

  useEffect(() => {
    if (fase !== 'gioco') return;
    if (resta <= 0) {
      setFase('riepilogo');
      vibra([300, 100, 300]);
      suona([660, 520, 392], 0.22);
      schermoIntero(false);
      if (chi) setPunti((p) => ({ ...p, [chi]: (p[chi] ?? 0) + esiti.filter((e) => e.ok).length }));
    } else if (resta <= 5) suona([1200], 0.05);
  }, [resta]);

  const preparaCoda = () => {
    const tutte = [...new Set(mazzi.filter((m) => scelti.includes(m.id)).flatMap((m) => m.parole))];
    const usate = leggi<string[]>('chisono:usate', []);
    let nuove = tutte.filter((p) => !usate.includes(p));
    if (nuove.length < 30) {
      nuove = tutte;
      scrivi('chisono:usate', []);
    }
    return mescola(nuove);
  };

  const inizia = () => {
    sbloccaAudio();
    setCoda(preparaCoda());
    setEsiti([]);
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

  if (fase === 'conto' || fase === 'gioco') {
    return (
      <div class={`fronte ${lampo ?? ''}`}>
        {fase === 'conto' ? (
          <div class="fronte-centro">
            <p class="fronte-nota">Telefono in fronte, schermo verso gli altri</p>
            <div class="fronte-parola">{conto}</div>
          </div>
        ) : (
          <>
            <div class="fronte-tempo">{resta}</div>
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
        )}
      </div>
    );
  }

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
        {giocatori.length > 0 && (
          <div class="card soft">
            <h3>Classifica</h3>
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
          <button
            class="btn primary block"
            onClick={() => {
              setTurno(turno + 1);
              setFase('pronto');
            }}
          >
            <Icon nome="play" /> {giocatori.length ? `Tocca a ${giocatori[(turno + 1) % giocatori.length]}` : 'Altro turno'}
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
            Cambia impostazioni
          </button>
        </div>
      </div>
    );
  }

  if (fase === 'pronto') {
    return (
      <div class="pass">
        {chi && <p style="margin:0">Tocca a</p>}
        {chi && <div class="nome">{chi}</div>}
        <ol class="small" style="text-align:left;margin:0;padding-left:1.2em;color:var(--muted)">
          <li>Gira il telefono in orizzontale.</li>
          <li>Appoggialo sulla fronte con lo schermo verso gli altri.</li>
          <li>Gli altri ti danno indizi senza dire la parola.</li>
          <li>Tocca a destra se indovini, a sinistra per passare.</li>
        </ol>
        <button class="btn primary block" onClick={inizia}>
          <Icon nome="play" /> Via
        </button>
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
          <li>Chi indovina tiene il telefono sulla fronte, con lo schermo verso gli altri.</li>
          <li>Gli altri danno indizi (o mimano, col mazzo delle azioni) senza dire la parola.</li>
          <li>Tocca la metà destra dello schermo quando indovini, la sinistra per passare.</li>
          <li>Allo scadere del tempo il telefono passa al giocatore successivo.</li>
        </ul>
      </details>

      <div class="card">
        <h3>Mazzi</h3>
        <div class="chips">
          {mazzi.map((m) => {
            const on = scelti.includes(m.id);
            return (
              <button class="chip" aria-pressed={on} onClick={() => setScelti(on ? scelti.filter((x) => x !== m.id) : [...scelti, m.id])}>
                {m.nome}
              </button>
            );
          })}
        </div>
      </div>

      <div class="card">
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
        <p class="muted small" style="margin:12px 0 0">
          {giocatori.length
            ? `Turni a rotazione tra ${giocatori.length} giocatori, con classifica.`
            : 'Se inserisci i giocatori in un altro gioco, qui ci sono turni a rotazione e classifica.'}
        </p>
      </div>

      <button class="btn primary block" disabled={scelti.length === 0} onClick={() => (setTurno(0), setPunti({}), setFase('pronto'))}>
        <Icon nome="play" /> Inizia
      </button>
    </div>
  );
}
