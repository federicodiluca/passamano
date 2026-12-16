import { useState } from 'preact/hooks';
import Icon from './Icon';
import { aCaso, usePersistito, useSchermoAcceso } from '../lib/util';

export type Storia = {
  id: string;
  titolo: string;
  difficolta: number;
  tema: string;
  enigma: string;
  soluzione: string;
  indizi: string[];
  nota?: string;
};

const LIVELLI: Record<number, string> = { 1: 'Facile', 2: 'Media', 3: 'Difficile' };
const TEMI: Record<string, string> = { classiche: 'Classiche', medievale: 'Medievali', nere: 'Nere' };

function Difficolta({ livello }: { livello: number }) {
  return (
    <span class="badge" title={LIVELLI[livello]}>
      <span class="tacche" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <i class={i <= livello ? 'on' : ''} />
        ))}
      </span>
      {LIVELLI[livello]}
    </span>
  );
}

export default function StorieNere({ storie }: { storie: Storia[] }) {
  const [livelli, setLivelli] = usePersistito<number[]>('storie:livelli', [1, 2, 3]);
  const [tema, setTema] = usePersistito<string>('storie:tema', 'tutti');
  const [giocate, setGiocate] = usePersistito<string[]>('storie:giocate', []);
  const [aperta, setAperta] = useState<Storia | null>(null);
  const [soluzione, setSoluzione] = useState(false);
  const [indiziVisti, setIndiziVisti] = useState(0);
  useSchermoAcceso(aperta !== null);

  const filtrate = storie.filter((s) => livelli.includes(s.difficolta) && (tema === 'tutti' || s.tema === tema));

  const apri = (s: Storia) => {
    setAperta(s);
    setSoluzione(false);
    setIndiziVisti(0);
    window.scrollTo(0, 0);
  };

  const aCasoNuova = () => {
    const nuove = filtrate.filter((s) => !giocate.includes(s.id) && s.id !== aperta?.id);
    const pool = nuove.length ? nuove : filtrate.filter((s) => s.id !== aperta?.id);
    if (pool.length) apri(aCaso(pool));
  };

  const mostraSoluzione = () => {
    setSoluzione(true);
    if (aperta && !giocate.includes(aperta.id)) setGiocate([...giocate, aperta.id]);
  };

  if (aperta) {
    return (
      <div>
        <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
          <Difficolta livello={aperta.difficolta} />
          <span class="badge">{TEMI[aperta.tema] ?? aperta.tema}</span>
        </div>
        <h1>{aperta.titolo}</h1>

        <div class="card enigma">
          <p class="sezione-titolo" style="margin-top:0">Leggi ad alta voce</p>
          <p class="testo-enigma">{aperta.enigma}</p>
        </div>

        <div class="card soft small">
          <strong>Il narratore risponde solo:</strong> sì, no, oppure "non importa".
        </div>

        {aperta.indizi.length > 0 && (
          <div class="card">
            <h3>Indizi</h3>
            {aperta.indizi.slice(0, indiziVisti).map((ind, i) => (
              <p class="indizio">
                <Icon nome="lampadina" size={20} /> <span>{ind}</span>
              </p>
            ))}
            {indiziVisti < aperta.indizi.length ? (
              <button class="btn block" onClick={() => setIndiziVisti(indiziVisti + 1)}>
                Mostra indizio {indiziVisti + 1} di {aperta.indizi.length}
              </button>
            ) : (
              <p class="muted small" style="margin:0">Indizi finiti.</p>
            )}
          </div>
        )}

        {!soluzione ? (
          <button class="btn primary block" onClick={mostraSoluzione}>
            <Icon nome="occhio" /> Soluzione (solo per il narratore)
          </button>
        ) : (
          <div class="card soluzione">
            <div class="row" style="margin-bottom:8px">
              <h3 class="grow" style="margin:0">Soluzione</h3>
              <button class="icon-btn" aria-label="Nascondi soluzione" onClick={() => setSoluzione(false)}>
                <Icon nome="occhioChiuso" />
              </button>
            </div>
            <p>{aperta.soluzione}</p>
            {aperta.nota && <p class="muted small" style="margin:0">{aperta.nota}</p>}
          </div>
        )}

        <div class="stack" style="margin-top:14px">
          <button class="btn block" onClick={aCasoNuova}>
            <Icon nome="dado" /> Un'altra a caso
          </button>
          <button class="btn ghost block" onClick={() => setAperta(null)}>
            <Icon nome="indietro" /> Tutte le storie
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
          <li>Il narratore sceglie una storia e legge ad alta voce solo l'enigma.</li>
          <li>Poi guarda la soluzione di nascosto: gli altri non devono vederla.</li>
          <li>I giocatori fanno domande a cui si risponde solo sì, no o "non importa".</li>
          <li>Vince chi ricostruisce la storia. Se il gruppo si blocca, il narratore può dare un indizio.</li>
        </ul>
      </details>

      <div class="card">
        <p class="sezione-titolo" style="margin-top:0">Difficoltà</p>
        <div class="chips" style="margin-bottom:14px">
          {[1, 2, 3].map((l) => {
            const on = livelli.includes(l);
            return (
              <button
                class="chip"
                aria-pressed={on}
                onClick={() => setLivelli(on ? livelli.filter((x) => x !== l) : [...livelli, l].sort())}
              >
                {LIVELLI[l]}
              </button>
            );
          })}
        </div>
        <p class="sezione-titolo">Tema</p>
        <div class="chips">
          {['tutti', ...Object.keys(TEMI)].map((t) => (
            <button class="chip" aria-pressed={tema === t} onClick={() => setTema(t)}>
              {t === 'tutti' ? 'Tutti' : TEMI[t]}
            </button>
          ))}
        </div>
      </div>

      <button class="btn primary block" disabled={filtrate.length === 0} onClick={aCasoNuova} style="margin-bottom:14px">
        <Icon nome="dado" /> Storia a caso
      </button>

      <div class="row" style="margin-bottom:8px">
        <p class="sezione-titolo grow" style="margin:0">
          {filtrate.length} storie · {filtrate.filter((s) => giocate.includes(s.id)).length} già giocate
        </p>
        {giocate.length > 0 && (
          <button class="chip" onClick={() => setGiocate([])}>
            Azzera
          </button>
        )}
      </div>
      <ul class="list">
        {filtrate.map((s) => (
          <li key={s.id} onClick={() => apri(s)} style="cursor:pointer">
            <span class="grow">
              <strong style={giocate.includes(s.id) ? 'opacity:.55' : ''}>{s.titolo}</strong>
              <br />
              <span class="muted small">
                {LIVELLI[s.difficolta]} · {TEMI[s.tema]}
              </span>
            </span>
            {giocate.includes(s.id) ? (
              <span class="muted" title="Già giocata">
                <Icon nome="ok" size={20} />
              </span>
            ) : (
              <span class="muted">
                <Icon nome="play" size={18} />
              </span>
            )}
          </li>
        ))}
      </ul>
      {filtrate.length === 0 && <p class="muted center">Nessuna storia con questi filtri.</p>}
    </div>
  );
}
