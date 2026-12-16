import { useEffect, useRef, useState } from 'preact/hooks';
import Icon from './Icon';
import { aCaso, mescola, usePersistito, useSchermoAcceso, suona, sbloccaAudio, vibra, formattaTempo } from '../lib/util';

const CATEGORIE = [
  'Nome di persona', 'Città italiana', 'Città o nazione straniera', 'Animale', 'Frutta o verdura', 'Cibo o piatto',
  'Oggetto di casa', 'Mestiere', 'Marca', 'Sport', 'Personaggio famoso', 'Film o serie TV', 'Cantante o band',
  'Fiume, lago o mare', 'Colore', 'Parte del corpo', 'Strumento musicale', 'Pianta o fiore', 'Capo d\'abbigliamento',
  'Mezzo di trasporto', 'Cosa che si trova in cucina', 'Cosa da mettere in valigia', 'Scusa per arrivare in ritardo',
  'Parola inglese', 'Verbo', 'Aggettivo per una persona', 'Personaggio di fiaba o cartone', 'Materia scolastica',
  'Gioco o giocattolo', 'Dolce', 'Bevanda', 'Regalo di Natale brutto', 'Cosa che fa paura', 'Cosa rotonda',
  'Squadra di calcio', 'App o sito', 'Faccenda di casa', 'Meta per le vacanze', 'Cosa che si trova in spiaggia',
  'Cosa che si fa la domenica', 'Parola che fa ridere', 'Cosa che si trova in ufficio o a scuola',
];

const FACILI = 'ABCDEFGILMNOPRSTUVZ'.split('');
const DIFFICILI = 'HJKQWXY'.split('');

type Fase = 'setup' | 'giro';

export default function Categorie() {
  const [scelte, setScelte] = usePersistito<string[]>('categorie:scelte', CATEGORIE.slice(0, 8));
  const [durata, setDurata] = usePersistito('categorie:durata', 90);
  const [difficili, setDifficili] = usePersistito('categorie:difficili', false);
  const [usate, setUsate] = usePersistito<string[]>('categorie:usate', []);
  const [giocatori] = usePersistito<string[]>('giocatori', []);
  const [punti, setPunti] = usePersistito<Record<string, number>>('categorie:punti', {});
  const [fase, setFase] = useState<Fase>('setup');
  const [lettera, setLettera] = useState('');
  const [girando, setGirando] = useState(false);
  const [resta, setResta] = useState(0);
  const [va, setVa] = useState(false);
  const intervallo = useRef<number>();
  useSchermoAcceso(fase === 'giro');

  useEffect(() => {
    if (!va) return;
    const t = window.setInterval(() => setResta((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [va]);

  useEffect(() => {
    if (va && resta === 0) {
      setVa(false);
      vibra([300, 100, 300]);
      suona([660, 520, 392], 0.22);
    } else if (va && resta <= 5) {
      suona([1200], 0.06);
    }
  }, [resta]);

  const pesca = () => {
    sbloccaAudio();
    const alfabeto = difficili ? [...FACILI, ...DIFFICILI] : FACILI;
    let pool = alfabeto.filter((l) => !usate.includes(l));
    if (pool.length === 0) pool = alfabeto;
    const finale = aCaso(pool);
    setUsate(pool.length === alfabeto.length ? [finale] : [...usate, finale]);
    setFase('giro');
    setVa(false);
    setGirando(true);
    let n = 0;
    clearInterval(intervallo.current);
    intervallo.current = window.setInterval(() => {
      n++;
      setLettera(aCaso(alfabeto));
      if (n >= 14) {
        clearInterval(intervallo.current);
        setLettera(finale);
        setGirando(false);
        vibra(40);
        setResta(durata);
        setVa(true);
      }
    }, 60);
  };

  const cambiaPunti = (g: string, d: number) => setPunti({ ...punti, [g]: Math.max(0, (punti[g] ?? 0) + d) });

  const segnapunti = giocatori.length > 0 && (
    <details class="regole">
      <summary>
        <Icon nome="stella" /> Segnapunti
      </summary>
      <p class="muted small" style="margin:0 0 10px">
        Regola classica: 10 punti per una risposta che nessun altro ha scritto, 5 se è uguale a quella di qualcuno.
      </p>
      <ul class="list" style="margin-bottom:12px">
        {giocatori.map((g) => (
          <li key={g}>
            <span class="grow">{g}</span>
            <button class="icon-btn" aria-label={`Togli 5 punti a ${g}`} onClick={() => cambiaPunti(g, -5)}>
              <Icon nome="meno" size={18} />
            </button>
            <span class="val" style="min-width:3ch;text-align:center;font:800 1.15rem var(--font-display)">{punti[g] ?? 0}</span>
            <button class="icon-btn" aria-label={`Aggiungi 5 punti a ${g}`} onClick={() => cambiaPunti(g, 5)}>
              <Icon nome="piu" size={18} />
            </button>
          </li>
        ))}
      </ul>
      <button class="chip" style="margin-bottom:12px" onClick={() => confirm('Azzerare i punteggi?') && setPunti({})}>
        Azzera punteggi
      </button>
    </details>
  );

  if (fase === 'giro') {
    return (
      <div>
        <div class={`lettera ${girando ? 'gira' : ''}`} aria-live="polite">
          {lettera}
        </div>
        <div class="card center" style="padding:12px">
          <span style={`font:800 2.4rem var(--font-display);${resta === 0 && !girando ? 'color:var(--danger)' : ''}`}>
            {girando ? '...' : resta === 0 ? 'Stop!' : formattaTempo(resta)}
          </span>
          {!girando && resta > 0 && (
            <div class="row" style="justify-content:center;margin-top:6px">
              <button class="btn" onClick={() => setVa(!va)}>
                {va ? 'Pausa' : 'Riprendi'}
              </button>
              <button class="btn" onClick={() => setResta(0)}>
                Ferma
              </button>
            </div>
          )}
        </div>
        <div class="card">
          <h3>Con la lettera {girando ? '...' : lettera}</h3>
          <ol class="elenco-cat">
            {scelte.map((c) => (
              <li>{c}</li>
            ))}
          </ol>
        </div>
        {segnapunti}
        <div class="stack">
          <button class="btn primary block" onClick={pesca} disabled={girando}>
            <Icon nome="dado" /> Nuova lettera
          </button>
          <button class="btn ghost block" onClick={() => (setVa(false), setFase('setup'))}>
            Cambia categorie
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
          <li>Ognuno prende carta e penna e scrive le categorie scelte.</li>
          <li>Il telefono estrae una lettera e fa partire il tempo.</li>
          <li>Per ogni categoria si scrive una parola che inizia con quella lettera.</li>
          <li>Allo stop si leggono le risposte: 10 punti se nessun altro ha la stessa, 5 se è doppia.</li>
        </ul>
      </details>

      <div class="card">
        <div class="row" style="margin-bottom:10px">
          <h3 class="grow" style="margin:0">Categorie ({scelte.length})</h3>
          <button class="chip" onClick={() => setScelte(mescola(CATEGORIE).slice(0, 8))}>
            <Icon nome="mescola" size={14} /> A caso
          </button>
        </div>
        <div class="chips">
          {CATEGORIE.map((c) => {
            const on = scelte.includes(c);
            return (
              <button class="chip" aria-pressed={on} onClick={() => setScelte(on ? scelte.filter((x) => x !== c) : [...scelte, c])}>
                {c}
              </button>
            );
          })}
        </div>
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
            <button class="icon-btn" aria-label="Più tempo" onClick={() => setDurata(Math.min(300, durata + 15))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
        <label class="row" style="cursor:pointer;margin-top:14px">
          <input type="checkbox" checked={difficili} onChange={() => setDifficili(!difficili)} style="width:22px;height:22px" />
          <span class="grow">Anche lettere difficili (H, J, K, Q, W, X, Y)</span>
        </label>
      </div>

      {segnapunti}
      {giocatori.length === 0 && (
        <p class="muted small">Il segnapunti usa i giocatori inseriti negli altri giochi.</p>
      )}

      <button class="btn primary block" disabled={scelte.length === 0} onClick={pesca}>
        <Icon nome="dado" /> Estrai la lettera
      </button>
    </div>
  );
}
