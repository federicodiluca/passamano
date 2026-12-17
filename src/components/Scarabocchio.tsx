import { useEffect, useRef, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import { mazzi, ICONE } from '../data/mazzi';
import { mescola, usePersistito, useSchermoAcceso, suona, sbloccaAudio, vibra, formattaTempo } from '../lib/util';

type Fase = 'setup' | 'passa' | 'parola' | 'disegna' | 'esito';
const COLORI = ['#f3eee6', '#ff6b6b', '#ffd166', '#6fd6a2', '#7cc6ff', '#b993ff'];

function Lavagna({ colore, gomma, pulisci }: { colore: string; gomma: boolean; pulisci: number }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const ultimo = useRef<[number, number] | null>(null);

  useEffect(() => {
    const c = tela.current!;
    const r = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    c.width = r.width * dpr;
    c.height = r.height * dpr;
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [pulisci]);

  const punto = (e: PointerEvent): [number, number] => {
    const r = tela.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const traccia = (da: [number, number], a: [number, number]) => {
    const ctx = tela.current!.getContext('2d')!;
    ctx.globalCompositeOperation = gomma ? 'destination-out' : 'source-over';
    ctx.strokeStyle = colore;
    ctx.lineWidth = gomma ? 28 : 6;
    ctx.beginPath();
    ctx.moveTo(da[0], da[1]);
    ctx.lineTo(a[0], a[1]);
    ctx.stroke();
  };

  return (
    <canvas
      ref={tela}
      key={pulisci}
      class="lavagna"
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture(e.pointerId);
        const p = punto(e);
        ultimo.current = p;
        traccia(p, [p[0] + 0.1, p[1] + 0.1]);
      }}
      onPointerMove={(e) => {
        if (!ultimo.current) return;
        const p = punto(e);
        traccia(ultimo.current, p);
        ultimo.current = p;
      }}
      onPointerUp={() => (ultimo.current = null)}
      onPointerCancel={() => (ultimo.current = null)}
    />
  );
}

export default function Scarabocchio() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [scelti, setScelti] = usePersistito<string[]>('scarabocchio:mazzi', ['animali', 'casa', 'mestieri', 'azioni']);
  const [durata, setDurata] = usePersistito('scarabocchio:durata', 75);
  const [fase, setFase] = useState<Fase>('setup');
  const [coda, setCoda] = useState<string[]>([]);
  const [turno, setTurno] = useState(0);
  const [punti, setPunti] = useState<Record<string, number>>({});
  const [resta, setResta] = useState(0);
  const [colore, setColore] = useState(COLORI[0]);
  const [gomma, setGomma] = useState(false);
  const [pulisci, setPulisci] = useState(0);
  useSchermoAcceso(fase !== 'setup');

  const n = giocatori.length;
  const chi = giocatori[turno % Math.max(1, n)];
  const parola = coda[turno % Math.max(1, coda.length)];

  useEffect(() => {
    if (fase !== 'disegna') return;
    const t = setInterval(() => setResta((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [fase]);
  useEffect(() => {
    if (fase !== 'disegna') return;
    if (resta <= 0) {
      vibra([300, 100, 300]);
      suona([660, 520, 392], 0.22);
      setFase('esito');
    } else if (resta <= 5) suona([1200], 0.05);
  }, [resta]);

  const avvia = () => {
    const tutte = [...new Set(mazzi.filter((m) => scelti.includes(m.id)).flatMap((m) => m.parole))];
    setCoda(mescola(tutte));
    setTurno(0);
    setPunti({});
    setFase('passa');
  };

  const segna = (indovino: string | null) => {
    if (indovino) setPunti((p) => ({ ...p, [chi]: (p[chi] ?? 0) + 1, [indovino]: (p[indovino] ?? 0) + 1 }));
    setTurno(turno + 1);
    setFase('passa');
  };

  if (fase === 'passa') {
    const classifica = [...giocatori].sort((a, b) => (punti[b] ?? 0) - (punti[a] ?? 0));
    return (
      <div>
        <div class="pass" style="min-height:50dvh">
          <div class="passa-ico" aria-hidden="true">
            <Icon nome="pennello" size={56} />
          </div>
          <p style="margin:0">Disegna</p>
          <div class="nome">{chi}</div>
          <button class="btn primary block" onClick={() => setFase('parola')}>
            <Icon nome="occhio" /> Mostra la parola (solo a {chi})
          </button>
        </div>
        {Object.keys(punti).length > 0 && (
          <div class="card soft">
            <h3>
              <Icon nome="trofeo" size={20} /> Punti
            </h3>
            <ul class="list">
              {classifica.map((g) => (
                <li>
                  <span class="grow">{g}</span>
                  <strong>{punti[g] ?? 0}</strong>
                </li>
              ))}
            </ul>
          </div>
        )}
        <button class="btn ghost block" onClick={() => setFase('setup')}>
          Fine partita
        </button>
      </div>
    );
  }

  if (fase === 'parola') {
    return (
      <div class="pass">
        <p class="muted" style="margin:0">Devi disegnare</p>
        <div class="reveal-card">
          <div class="big">{parola}</div>
        </div>
        <p class="muted small">Niente lettere, numeri o parole scritte. Solo disegni.</p>
        <button
          class="btn primary block"
          onClick={() => {
            sbloccaAudio();
            setResta(durata);
            setPulisci(pulisci + 1);
            setGomma(false);
            setFase('disegna');
          }}
        >
          <Icon nome="pennello" /> Via, disegno!
        </button>
      </div>
    );
  }

  if (fase === 'disegna') {
    return (
      <div class="scarabocchio">
        <div class="row" style="margin-bottom:8px">
          <span class="grow">
            <strong>{chi}</strong> <span class="muted small">disegna</span>
          </span>
          <span class="tempo-turno" style={resta <= 5 ? 'color:var(--danger)' : ''}>
            <Icon nome="timer" size={18} /> {formattaTempo(Math.max(0, resta))}
          </span>
        </div>
        <Lavagna colore={colore} gomma={gomma} pulisci={pulisci} />
        <div class="row strumenti">
          {COLORI.map((c) => (
            <button
              class={`colore ${!gomma && colore === c ? 'on' : ''}`}
              style={`background:${c}`}
              aria-label={`Colore ${c}`}
              onClick={() => (setColore(c), setGomma(false))}
            />
          ))}
          <span class="grow" />
          <button class="icon-btn" aria-pressed={gomma} aria-label="Gomma" style={gomma ? 'background:var(--accent);color:var(--accent-ink)' : ''} onClick={() => setGomma(!gomma)}>
            <Icon nome="gomma" size={18} />
          </button>
          <button class="icon-btn" aria-label="Cancella tutto" onClick={() => setPulisci(pulisci + 1)}>
            <Icon nome="cestino" size={18} />
          </button>
        </div>
        <button class="btn primary block" onClick={() => (vibra(60), suona([784, 1046], 0.1), setFase('esito'))}>
          <Icon nome="ok" /> Qualcuno ha indovinato!
        </button>
      </div>
    );
  }

  if (fase === 'esito') {
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          <p class="muted" style="margin:0">La parola era</p>
          <div class="big">{parola}</div>
          <p style="margin:0">Chi ha indovinato?</p>
        </div>
        <div class="chips" style="margin-bottom:14px">
          {giocatori
            .filter((g) => g !== chi)
            .map((g) => (
              <button class="chip" onClick={() => segna(g)}>
                {g}
              </button>
            ))}
        </div>
        <button class="btn block" onClick={() => segna(null)}>
          Nessuno, avanti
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
          <li>A turno, uno vede la parola segreta e la disegna sul telefono, senza scrivere lettere o numeri.</li>
          <li>Gli altri guardano lo schermo e gridano le loro ipotesi.</li>
          <li>Se qualcuno indovina prima dello stop, un punto a chi ha disegnato e uno a chi ha indovinato.</li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={2} />
      <div class="card">
        <h3>Mazzi</h3>
        <div class="chips">
          {mazzi.map((m) => {
            const on = scelti.includes(m.id);
            return (
              <button class="chip" aria-pressed={on} onClick={() => setScelti(on ? scelti.filter((x) => x !== m.id) : [...scelti, m.id])}>
                <Icon nome={ICONE[m.id] ?? 'dado'} size={16} />
                {m.nome}
              </button>
            );
          })}
        </div>
        <div class="row" style="margin-top:14px">
          <span class="grow">
            <strong>Secondi per disegno</strong>
          </span>
          <div class="stepper">
            <button class="icon-btn" aria-label="Meno tempo" onClick={() => setDurata(Math.max(30, durata - 15))}>
              <Icon nome="meno" />
            </button>
            <span class="val">{durata}</span>
            <button class="icon-btn" aria-label="Più tempo" onClick={() => setDurata(Math.min(180, durata + 15))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
      </div>
      <button class="btn primary block" disabled={n < 2 || !scelti.length} onClick={avvia}>
        <Icon nome="play" /> Inizia
      </button>
    </div>
  );
}
