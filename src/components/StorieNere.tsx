import { useState } from 'preact/hooks';
import Icon from './Icon';
import Difficolta, { Pallini } from './Difficolta';
import { TEMI, LIVELLI, ID_TEMI, type TemaId } from '../data/temi';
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

const tema = (id: string) => TEMI[id as TemaId] ?? { nome: id, icona: 'storie', colore: 'var(--accent)' };

function IconaTema({ id, size = 20 }: { id: string; size?: number }) {
  const t = tema(id);
  return (
    <span class="tema-ico" style={`background:color-mix(in srgb, ${t.colore} 18%, transparent);color:${t.colore}`}>
      <Icon nome={t.icona} size={size} />
    </span>
  );
}

/** Testo con a capo: ogni riga vuota separa un paragrafo. */
function Paragrafi({ testo, class: cls }: { testo: string; class?: string }) {
  return (
    <>
      {testo.split(/\n\s*\n/).map((p) => (
        <p class={cls}>{p}</p>
      ))}
    </>
  );
}

export default function StorieNere({ storie }: { storie: Storia[] }) {
  const [livelli, setLivelli] = usePersistito<number[]>('storie:livelli', [1, 2, 3]);
  const [temi, setTemi] = usePersistito<string[]>('storie:temi', []);
  const [nascondiGiocate, setNascondiGiocate] = usePersistito('storie:nascondi', false);
  const [giocate, setGiocate] = usePersistito<string[]>('storie:giocate', []);
  const [aperta, setAperta] = useState<Storia | null>(null);
  const [soluzione, setSoluzione] = useState(false);
  const [indiziVisti, setIndiziVisti] = useState(0);
  const [cerca, setCerca] = useState('');
  useSchermoAcceso(aperta !== null);

  const q = cerca.trim().toLowerCase();
  const filtrate = storie.filter(
    (s) =>
      (!q || s.titolo.toLowerCase().includes(q) || s.enigma.toLowerCase().includes(q)) &&
      livelli.includes(s.difficolta) &&
      (temi.length === 0 || temi.includes(s.tema)) &&
      (!nascondiGiocate || !giocate.includes(s.id)),
  );
  const presenti = ID_TEMI.filter((t) => storie.some((s) => s.tema === t));

  const apri = (s: Storia) => {
    setAperta(s);
    setSoluzione(false);
    setIndiziVisti(0);
    window.scrollTo(0, 0);
  };

  const aCasoNuova = () => {
    const base = storie.filter((s) => livelli.includes(s.difficolta) && (temi.length === 0 || temi.includes(s.tema)));
    const nuove = base.filter((s) => !giocate.includes(s.id) && s.id !== aperta?.id);
    const pool = nuove.length ? nuove : base.filter((s) => s.id !== aperta?.id);
    if (pool.length) apri(aCaso(pool));
  };

  const segna = (id: string, si: boolean) =>
    setGiocate(si ? (giocate.includes(id) ? giocate : [...giocate, id]) : giocate.filter((x) => x !== id));

  const mostraSoluzione = () => {
    setSoluzione(true);
    if (aperta) segna(aperta.id, true);
  };

  if (aperta) {
    const t = tema(aperta.tema);
    const giocata = giocate.includes(aperta.id);
    return (
      <div>
        <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
          <Difficolta livello={aperta.difficolta} />
          <span class="badge" style={`color:${t.colore}`}>
            <Icon nome={t.icona} size={14} /> {t.nome}
          </span>
          {aperta.nota && (
            <span class="badge vera">
              <Icon nome="clessidra" size={14} /> Storia vera
            </span>
          )}
        </div>
        <h1>{aperta.titolo}</h1>

        <div class="card enigma" style={`border-top:3px solid ${t.colore}`}>
          <p class="sezione-titolo" style="margin-top:0">Leggi ad alta voce</p>
          <Paragrafi testo={aperta.enigma} class="testo-enigma" />
        </div>

        <div class="card soft small">
          <strong>Il narratore risponde solo:</strong> sì, no, oppure "non importa".
        </div>

        {aperta.indizi.length > 0 && (
          <div class="card">
            <h3>Indizi</h3>
            {aperta.indizi.slice(0, indiziVisti).map((ind) => (
              <p class="indizio">
                <Icon nome="lampadina" size={20} /> <span>{ind}</span>
              </p>
            ))}
            {indiziVisti < aperta.indizi.length ? (
              <button class="btn block" onClick={() => setIndiziVisti(indiziVisti + 1)}>
                Mostra indizio {indiziVisti + 1} di {aperta.indizi.length}
              </button>
            ) : (
              <p class="muted small" style="margin:0">
                Indizi finiti.
              </p>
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
            <Paragrafi testo={aperta.soluzione} />
            {aperta.nota && (
              <div class="nota">
                <Icon nome="clessidra" size={18} />
                <span>{aperta.nota}</span>
              </div>
            )}
          </div>
        )}

        <div class="stack" style="margin-top:14px">
          <button class="btn block" onClick={aCasoNuova}>
            <Icon nome="dado" /> Un'altra a caso
          </button>
          <button class="btn ghost block" onClick={() => segna(aperta.id, !giocata)}>
            <Icon nome={giocata ? 'rigioca' : 'ok'} /> {giocata ? 'Segna come non giocata' : 'Segna come giocata'}
          </button>
          <button class="btn ghost block" onClick={() => setAperta(null)}>
            <Icon nome="indietro" /> Tutte le storie
          </button>
        </div>
      </div>
    );
  }

  const quanteGiocate = storie.filter((s) => giocate.includes(s.id)).length;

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
          <li>Le storie lunghe (difficili, gialli) si giocano meglio leggendo l'enigma due volte.</li>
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
                <Pallini livello={l} size={8} />
                {LIVELLI[l].nome}
              </button>
            );
          })}
        </div>
        <p class="sezione-titolo">Temi {temi.length === 0 && <span style="text-transform:none">(tutti)</span>}</p>
        <div class="chips">
          {presenti.map((id) => {
            const on = temi.includes(id);
            const t = TEMI[id];
            return (
              <button
                class="chip"
                aria-pressed={on}
                style={on ? `background:${t.colore}` : `color:${t.colore}`}
                onClick={() => setTemi(on ? temi.filter((x) => x !== id) : [...temi, id])}
              >
                <Icon nome={t.icona} size={16} />
                {t.nome}
              </button>
            );
          })}
        </div>
        <label class="row" style="cursor:pointer;margin-top:14px">
          <input type="checkbox" checked={nascondiGiocate} onChange={() => setNascondiGiocate(!nascondiGiocate)} style="width:22px;height:22px" />
          <span class="grow">Nascondi le storie già giocate</span>
        </label>
      </div>

      <button class="btn primary block" disabled={filtrate.length === 0} onClick={aCasoNuova} style="margin-bottom:14px">
        <Icon nome="dado" /> Storia a caso
      </button>

      <input type="search" placeholder="Cerca per titolo o parola" value={cerca} onInput={(e) => setCerca((e.target as HTMLInputElement).value)} style="margin-bottom:10px" />
      <div class="row" style="margin-bottom:8px">
        <p class="sezione-titolo grow" style="margin:0">
          {filtrate.length} storie · {quanteGiocate} giocate in tutto
        </p>
        {quanteGiocate > 0 && (
          <button class="chip" onClick={() => confirm('Togliere la spunta da tutte le storie?') && setGiocate([])}>
            Azzera spunte
          </button>
        )}
      </div>
      <ul class="list">
        {filtrate.map((s) => {
          const g = giocate.includes(s.id);
          return (
            <li key={s.id}>
              <IconaTema id={s.tema} />
              <button class="voce-storia grow" onClick={() => apri(s)}>
                <strong style={g ? 'opacity:.55' : ''}>{s.titolo}</strong>
                <span class="muted small" style="display:flex;gap:8px;align-items:center">
                  <Pallini livello={s.difficolta} size={7} /> {LIVELLI[s.difficolta].nome} · {tema(s.tema).nome}
                  {s.nota && (
                    <span class="badge vera piccolo">
                      <Icon nome="clessidra" size={11} /> vera
                    </span>
                  )}
                </span>
              </button>
              <button
                class={`spunta ${g ? 'on' : ''}`}
                aria-label={g ? `Togli la spunta da ${s.titolo}` : `Segna ${s.titolo} come giocata`}
                onClick={() => segna(s.id, !g)}
              >
                {g && <Icon nome="ok" size={18} />}
              </button>
            </li>
          );
        })}
      </ul>
      {filtrate.length === 0 && <p class="muted center">Nessuna storia con questi filtri.</p>}
    </div>
  );
}
