import { useRef, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import { scale } from '../data/scale';
import { usePersistito, useSchermoAcceso, vibra, suona, sbloccaAudio, mescola, leggi, scrivi } from '../lib/util';

type Fase = 'setup' | 'passa' | 'segreto' | 'gruppo' | 'rivela' | 'fine';
type Giro = { scala: [string, string]; bersaglio: number; risposta: number; punti: number; chi: string | null };

const CX = 150;
const CY = 150;
const R = 130;

/** Valore 0-100 -> punto sul semicerchio (0 a sinistra, 100 a destra). */
function punto(v: number, r = R) {
  const t = Math.PI - (v / 100) * Math.PI;
  return [CX + r * Math.cos(t), CY - r * Math.sin(t)];
}

function spicchio(da: number, a: number, r = R) {
  const v1 = Math.max(0, da);
  const v2 = Math.min(100, a);
  if (v2 <= v1) return '';
  const [x1, y1] = punto(v1, r);
  const [x2, y2] = punto(v2, r);
  return `M${CX} ${CY} L${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2} Z`;
}

export function puntiPer(distanza: number) {
  if (distanza <= 4) return 4;
  if (distanza <= 12) return 3;
  if (distanza <= 20) return 2;
  return 0;
}

function Quadrante({ bersaglio, lancetta, onMuovi }: { bersaglio?: number; lancetta?: number; onMuovi?: (v: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const trascina = useRef(false);
  const muovi = (e: PointerEvent) => {
    if (!onMuovi || !svg.current) return;
    const box = svg.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 300;
    const y = ((e.clientY - box.top) / box.height) * 170;
    let t = Math.atan2(CY - y, x - CX);
    if (t < 0) t = x < CX ? Math.PI : 0;
    onMuovi(Math.round((1 - t / Math.PI) * 100));
  };
  return (
    <svg
      ref={svg}
      class="quadrante"
      viewBox="0 0 300 170"
      onPointerDown={(e) => {
        trascina.current = true;
        (e.target as Element).setPointerCapture?.(e.pointerId);
        muovi(e);
      }}
      onPointerMove={(e) => trascina.current && muovi(e)}
      onPointerUp={() => (trascina.current = false)}
      style={onMuovi ? 'touch-action:none;cursor:pointer' : ''}
    >
      <path d={spicchio(0, 100)} fill="var(--card-2)" stroke="var(--line)" stroke-width="2" />
      {bersaglio !== undefined && (
        <g>
          <path d={spicchio(bersaglio - 20, bersaglio + 20)} fill="#ffd166" opacity=".55" />
          <path d={spicchio(bersaglio - 12, bersaglio + 12)} fill="#ff9f6b" opacity=".85" />
          <path d={spicchio(bersaglio - 4, bersaglio + 4)} fill="#ff6b8a" />
          {[[-16, '2'], [-8, '3'], [0, '4'], [8, '3'], [16, '2']].map(([d, t]) => {
            const v = bersaglio + (d as number);
            if (v < 1 || v > 99) return null;
            const [x, y] = punto(v, R - 16);
            return (
              <text x={x} y={y} text-anchor="middle" dominant-baseline="middle" font-size="12" font-weight="800" fill="#2a1d05">
                {t}
              </text>
            );
          })}
        </g>
      )}
      <path d={spicchio(0, 100, 26)} fill="var(--bg-2)" />
      {lancetta !== undefined && (
        <g>
          <line x1={CX} y1={CY} x2={punto(lancetta, R + 6)[0]} y2={punto(lancetta, R + 6)[1]} stroke="var(--text)" stroke-width="5" stroke-linecap="round" />
          <circle cx={CX} cy={CY} r="12" fill="var(--text)" />
        </g>
      )}
    </svg>
  );
}

export default function Onda() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [numGiri, setNumGiri] = usePersistito('onda:giri', 8);
  const [fase, setFase] = useState<Fase>('setup');
  const [giri, setGiri] = useState<Giro[]>([]);
  const [mazzo, setMazzo] = useState<[string, string][]>([]);
  const [bersaglio, setBersaglio] = useState(50);
  const [lancetta, setLancetta] = useState(50);
  useSchermoAcceso(fase !== 'setup');

  const n = giocatori.length;
  const indice = giri.length;
  const chi = n ? giocatori[indice % n] : null;
  const scala = mazzo[indice % Math.max(1, mazzo.length)];
  const totale = giri.reduce((s, g) => s + g.punti, 0);

  const inizia = () => {
    sbloccaAudio();
    const usate = leggi<string[]>('onda:usate', []);
    let pool = scale.filter((s) => !usate.includes(s.join('|')));
    if (pool.length < numGiri) {
      pool = scale;
      scrivi('onda:usate', []);
    }
    setMazzo(mescola(pool).slice(0, numGiri));
    setGiri([]);
    preparaGiro();
  };

  const preparaGiro = () => {
    setBersaglio(5 + Math.floor(Math.random() * 91));
    setLancetta(50);
    setFase('passa');
  };

  const conferma = () => {
    const p = puntiPer(Math.abs(bersaglio - lancetta));
    setGiri([...giri, { scala, bersaglio, risposta: lancetta, punti: p, chi }]);
    scrivi('onda:usate', [...leggi<string[]>('onda:usate', []), scala.join('|')].slice(-200));
    vibra(p >= 3 ? [60, 40, 120] : 40);
    suona(p === 4 ? [784, 988, 1318] : p > 0 ? [660, 880] : [330], 0.14);
    setFase('rivela');
  };

  const Estremi = ({ s = scala }: { s?: [string, string] }) => (
    <div class="estremi">
      <span>
        <Icon nome="indietro" size={16} /> {s[0]}
      </span>
      <span>
        {s[1]} <Icon nome="indietro" size={16} class="ruota" />
      </span>
    </div>
  );

  if (fase === 'passa') {
    return (
      <div class="pass">
        <p class="muted" style="margin:0">
          Giro {indice + 1} di {mazzo.length} · gli altri non guardano
        </p>
        <p style="margin:0">Passa il telefono a</p>
        <div class="nome">{chi ?? 'chi dà l\'indizio'}</div>
        <button class="btn primary block" onClick={() => setFase('segreto')}>
          <Icon nome="occhio" /> Mostra il bersaglio
        </button>
      </div>
    );
  }

  if (fase === 'segreto') {
    return (
      <div>
        <p class="sezione-titolo center" style="margin-top:0">Solo per {chi ?? 'te'}</p>
        <Quadrante bersaglio={bersaglio} />
        <Estremi />
        <div class="card soft small" style="margin-top:12px">
          Pensa a una parola, una cosa o una persona che secondo te sta <strong>esattamente lì</strong>, tra "
          {scala[0]}" e "{scala[1]}". Dilla ad alta voce, una sola volta, senza spiegarla.
        </div>
        <button class="btn primary block" onClick={() => setFase('gruppo')}>
          <Icon nome="occhioChiuso" /> Nascondi e passa al gruppo
        </button>
      </div>
    );
  }

  if (fase === 'gruppo') {
    return (
      <div>
        <p class="sezione-titolo center" style="margin-top:0">Dove sta l'indizio di {chi ?? 'chi ha parlato'}?</p>
        <Quadrante lancetta={lancetta} onMuovi={setLancetta} />
        <Estremi />
        <p class="muted small center">Trascina la lancetta. Discutete pure: chi ha dato l'indizio però sta zitto.</p>
        <button class="btn primary block" onClick={conferma}>
          <Icon nome="ok" /> Siamo d'accordo, scopri
        </button>
      </div>
    );
  }

  if (fase === 'rivela') {
    const g = giri[giri.length - 1];
    const ultimo = giri.length >= mazzo.length;
    return (
      <div>
        <Quadrante bersaglio={g.bersaglio} lancetta={g.risposta} />
        <Estremi s={g.scala} />
        <div class="reveal-card" style="margin:14px 0">
          <div class="big">{g.punti === 4 ? 'Centro!' : g.punti ? `${g.punti} punti` : 'Fuori'}</div>
          <p class="muted" style="margin:0">
            Totale {totale} su {giri.length * 4}
          </p>
        </div>
        <button
          class="btn primary block"
          onClick={() => (ultimo ? setFase('fine') : preparaGiro())}
        >
          {ultimo ? 'Vedi il risultato' : `Giro ${giri.length + 1}`}
        </button>
      </div>
    );
  }

  if (fase === 'fine') {
    const max = giri.length * 4;
    const quota = totale / Math.max(1, max);
    const giudizio =
      quota >= 0.75 ? 'Telepatici' : quota >= 0.55 ? 'Sulla stessa onda' : quota >= 0.35 ? 'Quasi sintonizzati' : 'Radio fuori frequenza';
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          <Icon nome="trofeo" size={48} />
          <div class="big">{totale} punti</div>
          <p style="margin:0">
            su {max}: <strong>{giudizio}</strong>
          </p>
        </div>
        <div class="card">
          <ul class="list">
            {giri.map((g) => (
              <li>
                <span class="grow small">
                  {g.scala[0]} / {g.scala[1]}
                  {g.chi && <span class="muted"> · {g.chi}</span>}
                </span>
                <strong>{g.punti}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div class="stack">
          <button class="btn primary block" onClick={inizia}>
            <Icon nome="rigioca" /> Nuova partita
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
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
          <li>Si gioca tutti insieme, nella stessa squadra.</li>
          <li>A turno uno di voi vede di nascosto dove sta il bersaglio su una scala, per esempio tra "Freddo" e "Caldo".</li>
          <li>Dice un solo indizio che secondo lui sta in quel punto: per esempio "il tè della nonna".</li>
          <li>Gli altri spostano la lancetta dove pensano che sia. Più ci si avvicina al centro, più punti: 4, 3 o 2.</li>
        </ul>
      </details>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={2} />
      <p class="muted small" style="margin:-6px 0 14px">Servono per far girare il turno di chi dà l'indizio.</p>

      <div class="card">
        <div class="row">
          <span class="grow">
            <strong>Giri</strong>
          </span>
          <div class="stepper">
            <button class="icon-btn" aria-label="Meno giri" onClick={() => setNumGiri(Math.max(3, numGiri - 1))}>
              <Icon nome="meno" />
            </button>
            <span class="val">{numGiri}</span>
            <button class="icon-btn" aria-label="Più giri" onClick={() => setNumGiri(Math.min(20, numGiri + 1))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
      </div>

      <button class="btn primary block" disabled={n < 2} onClick={inizia}>
        <Icon nome="play" /> Inizia
      </button>
    </div>
  );
}
