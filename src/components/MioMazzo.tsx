import { useEffect, useState } from 'preact/hooks';
import Icon from './Icon';
import { aggiungi, personale, rimetti, togli, type Personale } from '../lib/mazzoPersonale';

export type MazzoDef = {
  id: string;
  nome: string;
  base: string[];
  /** Esempio mostrato nel campo vuoto */
  esempio: string;
  aiuto?: string;
  /** Sistema il testo prima di salvarlo (per esempio toglie il punto interrogativo finale) */
  pulisci?: (t: string) => string;
  max?: number;
};

const VUOTO: Personale = { aggiunte: [], tolte: [] };

/** Pannello "Le vostre carte": aggiungere carte proprie, togliere quelle brutte, rimetterle. */
export default function MioMazzo({ mazzi, titolo = 'Le vostre carte' }: { mazzi: MazzoDef[]; titolo?: string }) {
  const [pronto, setPronto] = useState(false);
  const [, setVersione] = useState(0);
  const [attivo, setAttivo] = useState(0);
  const [nuova, setNuova] = useState('');
  const [cerca, setCerca] = useState('');
  const [sfoglia, setSfoglia] = useState(false);
  useEffect(() => setPronto(true), []);

  const aggiorna = () => setVersione((v) => v + 1);
  const leggiP = (id: string) => (pronto ? personale(id) : VUOTO);
  const totali = mazzi.reduce(
    (t, m) => {
      const p = leggiP(m.id);
      return { a: t.a + p.aggiunte.length, t: t.t + p.tolte.length };
    },
    { a: 0, t: 0 },
  );
  const m = mazzi[attivo];
  const p = leggiP(m.id);
  const tolte = new Set(p.tolte.map((x) => x.toLowerCase()));
  const q = cerca.trim().toLowerCase();
  const elenco = sfoglia || q ? m.base.filter((c) => !tolte.has(c.toLowerCase()) && (!q || c.toLowerCase().includes(q))) : [];

  const salva = () => {
    const t = (m.pulisci ? m.pulisci(nuova) : nuova).trim();
    if (!t) return;
    aggiungi(m.id, t);
    setNuova('');
    aggiorna();
  };

  return (
    <details class="regole mio-mazzo">
      <summary>
        <Icon nome="matita" /> {titolo}
        <span class="muted small" style="margin-left:auto;font-weight:400">
          {totali.a || totali.t
            ? `${totali.a} ${totali.a === 1 ? 'aggiunta' : 'aggiunte'} · ${totali.t} ${totali.t === 1 ? 'tolta' : 'tolte'}`
            : 'personalizza'}
        </span>
      </summary>
      <p class="muted small" style="margin-top:0">
        Aggiungete le vostre carte (quelle che fanno ridere solo voi) e togliete quelle che non funzionano. Restano salvate su questo
        telefono: per passarle a un amico usate la pagina Dati.
      </p>
      {mazzi.length > 1 && (
        <div class="chips" style="margin-bottom:10px">
          {mazzi.map((x, i) => (
            <button class="chip" aria-pressed={i === attivo} onClick={() => (setAttivo(i), setCerca(''), setSfoglia(false))}>
              {x.nome}
            </button>
          ))}
        </div>
      )}
      <form
        class="row"
        onSubmit={(e) => {
          e.preventDefault();
          salva();
        }}
      >
        <input
          type="text"
          class="grow"
          maxLength={m.max ?? 90}
          placeholder={`es. ${m.esempio}`}
          value={nuova}
          onInput={(e) => setNuova((e.target as HTMLInputElement).value)}
        />
        <button class="btn primary" type="submit" disabled={!nuova.trim()} aria-label="Aggiungi la carta">
          <Icon nome="piu" />
        </button>
      </form>
      {m.aiuto && (
        <p class="muted small" style="margin:6px 0 0">
          {m.aiuto}
        </p>
      )}

      {p.aggiunte.length > 0 && (
        <>
          <p class="sezione-titolo">Aggiunte da voi · {p.aggiunte.length}</p>
          <ul class="lista-carte">
            {p.aggiunte.map((c) => (
              <li>
                <span class="grow">{c}</span>
                <button class="icon-btn" aria-label={`Cancella ${c}`} onClick={() => (togli(m.id, c), aggiorna())}>
                  <Icon nome="chiudi" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {p.tolte.length > 0 && (
        <>
          <p class="sezione-titolo">Tolte · {p.tolte.length}</p>
          <ul class="lista-carte tolte">
            {p.tolte.map((c) => (
              <li>
                <span class="grow">{c}</span>
                <button class="btn ghost piccolo" onClick={() => (rimetti(m.id, c), aggiorna())}>
                  <Icon nome="rigioca" size={16} /> Rimetti
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <p class="sezione-titolo">
        Il mazzo · {m.base.length - p.tolte.filter((t) => m.base.some((b) => b.toLowerCase() === t.toLowerCase())).length} carte
      </p>
      <div class="row">
        <input
          type="search"
          class="grow"
          placeholder="Cerca una carta da togliere"
          value={cerca}
          onInput={(e) => setCerca((e.target as HTMLInputElement).value)}
        />
        <button class="btn" onClick={() => setSfoglia(!sfoglia)}>
          {sfoglia ? 'Chiudi' : 'Sfoglia'}
        </button>
      </div>
      {elenco.length > 0 && (
        <ul class="lista-carte" style="max-height:320px;overflow:auto;margin-top:8px">
          {elenco.slice(0, 400).map((c) => (
            <li>
              <span class="grow">{c}</span>
              <button class="icon-btn" aria-label={`Togli ${c}`} onClick={() => (togli(m.id, c), aggiorna())}>
                <Icon nome="cestino" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {q && !elenco.length && <p class="muted small">Nessuna carta trovata.</p>}
    </details>
  );
}

/** Bottoncino da mettere sotto una carta durante la partita: la toglie dai prossimi mazzi (con annulla) e chiede al gioco di sostituirla.
 * Con testo vuoto mostra solo l'eventuale messaggio di annullamento. */
export function TogliCarta({
  id,
  testo,
  onTolta,
  etichetta = 'Non fa ridere? Togli questa carta',
}: {
  id: string;
  testo: string;
  onTolta: () => void;
  etichetta?: string;
}) {
  const [ultima, setUltima] = useState<{
    testo: string;
    eraAggiunta: boolean;
  } | null>(null);
  const corta = (t: string) => (t.length > 38 ? t.slice(0, 36) + '...' : t);
  return (
    <div class="togli-carta">
      {ultima && (
        <p class="muted small" style="margin:0 0 4px">
          Tolta «{corta(ultima.testo)}».{' '}
          <button
            class="link"
            onClick={() => {
              if (ultima.eraAggiunta) aggiungi(id, ultima.testo);
              else rimetti(id, ultima.testo);
              setUltima(null);
            }}
          >
            Annulla
          </button>
        </p>
      )}
      {testo && (
        <button
          class="link muted small"
          onClick={() => {
            const eraAggiunta = personale(id).aggiunte.some((c) => c.toLowerCase() === testo.toLowerCase());
            togli(id, testo);
            setUltima({ testo, eraAggiunta });
            onTolta();
          }}
        >
          <Icon nome="cestino" size={14} /> {etichetta}
        </button>
      )}
    </div>
  );
}
