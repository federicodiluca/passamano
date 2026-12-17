import { useState } from 'preact/hooks';
import Icon from './Icon';
import MioMazzo, { TogliCarta } from './MioMazzo';
import { domande, piccanti } from '../data/probabile';
import { carteDi } from '../lib/mazzoPersonale';

const pulisci = (t: string) =>
  t
    .trim()
    .replace(/^chi (è|e') pi(ù|u') probabile che\s*/i, '')
    .replace(/^\.+\s*/, '')
    .replace(/[?.\s]+$/, '')
    .replace(/^./, (c) => c.toLowerCase());
import { mescola, usePersistito, useSchermoAcceso, suona, sbloccaAudio, vibra } from '../lib/util';

export default function Probabile() {
  const [piccante, setPiccante] = usePersistito('probabile:piccante', false);
  const [solo, setSolo] = usePersistito('probabile:solopiccanti', false);
  const [mazzo, setMazzo] = useState<string[]>([]);
  const [indice, setIndice] = useState(0);
  const [conto, setConto] = useState<number | null>(null);
  const [spinte, setSpinte] = useState<Set<string>>(new Set());
  useSchermoAcceso(mazzo.length > 0);

  const avvia = () => {
    sbloccaAudio();
    const normali = carteDi('probabile', domande);
    const spinte = carteDi('probabile-piccanti', piccanti);
    const base = piccante ? (solo ? spinte : [...normali, ...spinte]) : normali;
    setSpinte(new Set(spinte));
    setMazzo(mescola(base));
    setIndice(0);
  };

  const treDueUno = () => {
    sbloccaAudio();
    setConto(3);
    [2, 1, 0].forEach((v, k) =>
      setTimeout(
        () => {
          setConto(v);
          if (v === 0) {
            suona([880, 1175], 0.12);
            vibra([80, 40, 80]);
          } else suona([660], 0.08);
        },
        (k + 1) * 700,
      ),
    );
    setTimeout(() => setConto(null), 3600);
  };

  if (mazzo.length) {
    const d = mazzo[indice % mazzo.length];
    const isPiccante = spinte.has(d);
    return (
      <div class="probabile">
        <p class="sezione-titolo center" style="margin-top:0">
          {indice + 1} · {isPiccante ? 'piccante' : 'normale'}
        </p>
        <div key={indice} class="reveal-card" style={isPiccante ? 'border-color:var(--danger)' : ''}>
          <p class="muted" style="margin:0">
            Chi è più probabile che...
          </p>
          <div class="big domanda-probabile">{d}?</div>
        </div>
        <div class="conto-tre">{conto === null ? '' : conto === 0 ? 'Indicate!' : conto}</div>
        <div class="stack">
          <button class="btn primary block" disabled={conto !== null} onClick={treDueUno}>
            <Icon nome="indicare" /> Al tre, tutti indicano qualcuno
          </button>
          <button class="btn block" onClick={() => setIndice(indice + 1)}>
            Prossima domanda
          </button>
          <button class="btn ghost block" onClick={() => setMazzo([])}>
            Impostazioni
          </button>
        </div>
        <TogliCarta
          id={isPiccante ? 'probabile-piccanti' : 'probabile'}
          testo={d}
          etichetta="Domanda brutta? Toglila"
          onTolta={() => setIndice(indice + 1)}
        />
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
          <li>Il telefono fa una domanda: "Chi è più probabile che...".</li>
          <li>Al tre, tutti indicano contemporaneamente la persona che secondo loro è la risposta giusta.</li>
          <li>Chi riceve più dita deve spiegarsi (o bere, o fare penitenza: decidete voi).</li>
        </ul>
      </details>
      <div class="card stack">
        <label class="row" style="cursor:pointer">
          <input type="checkbox" checked={piccante} onChange={() => setPiccante(!piccante)} style="width:22px;height:22px" />
          <span class="grow">
            <strong>Piccante 18+</strong>
            <br />
            <span class="muted small">Domande spinte, solo tra amici e adulti.</span>
          </span>
        </label>
        {piccante && (
          <label class="row" style="cursor:pointer">
            <input type="checkbox" checked={solo} onChange={() => setSolo(!solo)} style="width:22px;height:22px" />
            <span class="grow">Solo domande piccanti</span>
          </label>
        )}
      </div>
      <MioMazzo
        titolo="Le vostre domande"
        mazzi={[
          {
            id: 'probabile',
            nome: 'Normali',
            base: domande,
            esempio: 'venga cagato da un piccione',
            aiuto: 'Scrivi solo la fine: "Chi è più probabile che" lo mette il gioco.',
            pulisci,
          },
          {
            id: 'probabile-piccanti',
            nome: 'Piccanti',
            base: piccanti,
            esempio: 'mandi un vocale imbarazzante al capo',
            aiuto: 'Escono solo con il piccante acceso.',
            pulisci,
          },
        ]}
      />
      <button class="btn primary block" onClick={avvia}>
        <Icon nome="play" /> Inizia
      </button>
    </div>
  );
}
