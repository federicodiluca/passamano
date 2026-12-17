import { useEffect, useRef, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import { sillabe, lettere, categorie } from '../data/bomba';
import { aCaso, usePersistito, useSchermoAcceso, suona, sbloccaAudio, vibra, esplosione } from '../lib/util';

type Modalita = 'sillaba' | 'lettera' | 'categoria';
type Fase = 'setup' | 'pronto' | 'miccia' | 'boom';

const MICCE = {
  corta: { nome: 'Corta', min: 15, max: 40 },
  media: { nome: 'Media', min: 30, max: 75 },
  lunga: { nome: 'Lunga', min: 60, max: 120 },
};

const SPIEGA: Record<Modalita, (s: string) => string> = {
  sillaba: (s) => `Una parola che contiene «${s}»`,
  lettera: (s) => `Una parola che inizia con «${s}»`,
  categoria: (s) => `Qualcosa della categoria «${s}»`,
};

export default function Bomba() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [modalita, setModalita] = usePersistito<Modalita>('bomba:modalita', 'sillaba');
  const [miccia, setMiccia] = usePersistito<keyof typeof MICCE>('bomba:miccia', 'media');
  const [esplosioni, setEsplosioni] = useState<Record<string, number>>({});
  const [fase, setFase] = useState<Fase>('setup');
  const [spunto, setSpunto] = useState('');
  const [battito, setBattito] = useState(false);
  const fine = useRef(0);
  const inizio = useRef(0);
  const timer = useRef<number>();
  useSchermoAcceso(fase !== 'setup');

  const nuovoSpunto = () => setSpunto(aCaso(modalita === 'sillaba' ? sillabe : modalita === 'lettera' ? lettere : categorie));

  // ticchettio che accelera man mano che la miccia brucia
  useEffect(() => {
    if (fase !== 'miccia') return;
    const tic = () => {
      const ora = Date.now();
      if (ora >= fine.current) {
        esplosione();
        vibra([400, 80, 300]);
        setFase('boom');
        return;
      }
      const frazione = (ora - inizio.current) / (fine.current - inizio.current);
      suona([frazione > 0.75 ? 1400 : 1000], 0.03);
      setBattito((b) => !b);
      timer.current = window.setTimeout(tic, Math.max(110, 650 * (1 - frazione * 0.85)));
    };
    tic();
    return () => clearTimeout(timer.current);
  }, [fase]);

  const accendi = () => {
    sbloccaAudio();
    const m = MICCE[miccia];
    const durata = (m.min + Math.random() * (m.max - m.min)) * 1000;
    inizio.current = Date.now();
    fine.current = inizio.current + durata;
    if (!spunto) nuovoSpunto();
    setFase('miccia');
  };

  if (fase === 'miccia') {
    return (
      <div class="bomba-gioco">
        <p class="sezione-titolo center">{SPIEGA[modalita]('').split('«')[0]}</p>
        <div class="spunto-bomba">{spunto}</div>
        <div class={`bomba-ico ${battito ? 'batte' : ''}`}>
          <Icon nome="bomba" size={120} />
        </div>
        <p class="muted center">Di' la tua parola e passa il telefono a destra!</p>
        <button class="btn block" onClick={nuovoSpunto}>
          <Icon nome="mescola" /> Cambia spunto (la miccia continua)
        </button>
      </div>
    );
  }

  if (fase === 'boom') {
    const ordine = [...giocatori].sort((a, b) => (esplosioni[a] ?? 0) - (esplosioni[b] ?? 0));
    return (
      <div>
        <div class="boom">
          <Icon nome="scintilla" size={72} />
          <div class="big">BOOM!</div>
          <p style="margin:0">Chi aveva la bomba in mano?</p>
        </div>
        {giocatori.length > 0 && (
          <div class="chips" style="margin:14px 0">
            {giocatori.map((g) => (
              <button
                class="chip"
                onClick={() => {
                  setEsplosioni({ ...esplosioni, [g]: (esplosioni[g] ?? 0) + 1 });
                  setSpunto('');
                  setFase('pronto');
                }}
              >
                {g}
              </button>
            ))}
          </div>
        )}
        {Object.keys(esplosioni).length > 0 && (
          <div class="card soft">
            <h3>
              <Icon nome="bomba" size={20} /> Esplosioni
            </h3>
            <ul class="list">
              {ordine.map((g) => (
                <li>
                  <span class="grow">{g}</span>
                  <strong>{esplosioni[g] ?? 0}</strong>
                </li>
              ))}
            </ul>
          </div>
        )}
        <button class="btn primary block" onClick={() => (setSpunto(''), setFase('pronto'))}>
          <Icon nome="rigioca" /> Nuovo giro
        </button>
      </div>
    );
  }

  if (fase === 'pronto') {
    return (
      <div class="pass">
        <Icon nome="bomba" size={72} class="accent" />
        <h2>Pronti?</h2>
        <p class="muted">Quando la miccia parte, il primo dice una parola e passa il telefono. Nessuno sa quando esplode.</p>
        <button class="btn primary block" onClick={accendi}>
          <Icon nome="scintilla" /> Accendi la miccia
        </button>
        <button class="btn ghost block" onClick={() => setFase('setup')}>
          Cambia impostazioni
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
          <li>Accendete la miccia: il telefono mostra uno spunto, per esempio una sillaba.</li>
          <li>Chi ha il telefono dice una parola valida e lo passa subito al vicino.</li>
          <li>Non si possono ripetere parole già dette. Se esita, gli altri possono contestare.</li>
          <li>La bomba esplode dopo un tempo a caso: chi la tiene in mano prende un'esplosione. Vince chi ne ha meno.</li>
        </ul>
      </details>

      <div class="card">
        <h3>Spunti</h3>
        <div class="chips">
          {(
            [
              ['sillaba', 'Sillaba'],
              ['lettera', 'Lettera iniziale'],
              ['categoria', 'Categoria'],
            ] as const
          ).map(([id, nome]) => (
            <button class="chip" aria-pressed={modalita === id} onClick={() => setModalita(id)}>
              {nome}
            </button>
          ))}
        </div>
        <p class="sezione-titolo">Miccia</p>
        <div class="chips">
          {(Object.keys(MICCE) as (keyof typeof MICCE)[]).map((k) => (
            <button class="chip" aria-pressed={miccia === k} onClick={() => setMiccia(k)}>
              {MICCE[k].nome} ({MICCE[k].min}-{MICCE[k].max}s)
            </button>
          ))}
        </div>
      </div>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={0} />
      <p class="muted small" style="margin:-6px 0 14px">Facoltativi: servono solo per contare le esplosioni.</p>

      <button class="btn primary block" onClick={() => (setEsplosioni({}), setFase('pronto'))}>
        <Icon nome="play" /> Gioca
      </button>
    </div>
  );
}
