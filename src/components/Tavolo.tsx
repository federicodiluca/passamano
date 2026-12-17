// Pezzi in comune ai giochi di carte da ridere su un telefono solo: mazzi da pescare, punteggi,
// scelta del vincitore del giro, clessidra per le presentazioni.
import { useEffect, useRef, useState } from 'preact/hooks';
import Icon from './Icon';
import { formattaTempo, mescola, sbloccaAudio, suona, usePersistito, vibra } from '../lib/util';
import { aggiungi, personale, rimetti, togli } from '../lib/mazzoPersonale';

/** Pesca carte da un mazzo mescolato, senza ripetizioni finché il mazzo non finisce. Da usare nei gestori di eventi.
 * escludi() toglie una carta dalla partita in corso (per esempio appena tolta dal mazzo personale). */
export function useMazzo(carte: string[]) {
  const r = useRef<{ base: string[] | null; mazzo: string[]; i: number; via: Set<string> }>({
    base: null,
    mazzo: [],
    i: 0,
    via: new Set(),
  });
  const pesca = (n = 1, evita: string[] = []): string[] => {
    const s = r.current;
    if (s.base !== carte) {
      s.base = carte;
      s.mazzo = mescola(carte);
      s.i = 0;
    }
    const out: string[] = [];
    let giri = 0;
    while (out.length < n && giri < carte.length * 2 + n) {
      giri++;
      if (s.i >= s.mazzo.length) {
        s.mazzo = mescola(carte);
        s.i = 0;
      }
      const c = s.mazzo[s.i++];
      if (!out.includes(c) && !evita.includes(c) && !s.via.has(c)) out.push(c);
    }
    return out;
  };
  const escludi = (c: string) => r.current.via.add(c);
  return { pesca, escludi };
}

/** Togliere una carta dal mazzo durante la partita, con il messaggio "Annulla". */
export function useTogli() {
  const [ultima, setUltima] = useState<{ id: string; testo: string; eraAggiunta: boolean } | null>(null);
  const togliCarta = (id: string, testo: string) => {
    const eraAggiunta = personale(id).aggiunte.some((c) => c.toLowerCase() === testo.toLowerCase());
    togli(id, testo);
    setUltima({ id, testo, eraAggiunta });
  };
  const avviso = ultima ? (
    <p class="muted small avviso-tolta">
      Tolta «{ultima.testo.length > 40 ? ultima.testo.slice(0, 38) + '...' : ultima.testo}» dai prossimi mazzi.{' '}
      <button
        class="link"
        onClick={() => {
          if (ultima.eraAggiunta) aggiungi(ultima.id, ultima.testo);
          else rimetti(ultima.id, ultima.testo);
          setUltima(null);
        }}
      >
        Annulla
      </button>
    </p>
  ) : null;
  return { togliCarta, avviso };
}

/** Carta da scegliere, con il cestino per toglierla dal mazzo. */
export function CartaScelta({
  testo,
  scelta,
  onScegli,
  onTogli,
  colore,
}: {
  testo: string;
  scelta: boolean;
  onScegli: () => void;
  onTogli?: () => void;
  colore?: string;
}) {
  return (
    <div class="carta-scelta-wrap">
      <button class={`carta-scelta ${scelta ? 'on' : ''}`} style={colore ? `--c:${colore}` : ''} onClick={onScegli} aria-pressed={scelta}>
        {testo}
      </button>
      {onTogli && (
        <button class="togli-mini" aria-label={`Togli «${testo}» dal mazzo`} onClick={onTogli}>
          <Icon nome="cestino" size={14} />
        </button>
      )}
    </div>
  );
}

/** Punteggi per nome, salvati: sopravvivono a un ricaricamento della pagina. */
export function usePunti(chiave: string) {
  const [punti, setPunti] = usePersistito<Record<string, number>>(chiave, {});
  const aggiungi = (nome: string, n = 1) => setPunti((p) => ({ ...p, [nome]: (p[nome] ?? 0) + n }));
  const somma = (delta: Record<string, number>) =>
    setPunti((p) => {
      const q = { ...p };
      for (const [k, v] of Object.entries(delta)) q[k] = (q[k] ?? 0) + v;
      return q;
    });
  const azzera = () => setPunti({});
  return { punti, aggiungi, somma, azzera };
}

export function Classifica({
  nomi,
  punti,
  obiettivo,
  onAzzera,
}: {
  nomi: string[];
  punti: Record<string, number>;
  obiettivo?: number;
  onAzzera?: () => void;
}) {
  const ordinati = [...nomi].sort((a, b) => (punti[b] ?? 0) - (punti[a] ?? 0));
  const max = Math.max(0, ...nomi.map((n) => punti[n] ?? 0));
  return (
    <div class="card soft classifica">
      <div class="row" style="margin-bottom:8px">
        <Icon nome="trofeo" size={18} />
        <strong class="grow">Classifica{obiettivo ? ` · si vince a ${obiettivo}` : ''}</strong>
        {onAzzera && (
          <button class="link muted small" onClick={() => confirm('Azzerare i punti?') && onAzzera()}>
            azzera
          </button>
        )}
      </div>
      <ol>
        {ordinati.map((n) => (
          <li class={max > 0 && (punti[n] ?? 0) === max ? 'primo' : ''}>
            <span class="grow">{n}</span>
            <strong>{punti[n] ?? 0}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Bottoni con i nomi: per scegliere il vincitore del giro. */
export function SceltaNome({
  nomi,
  esclusi = [],
  onScegli,
  etichette,
}: {
  nomi: string[];
  esclusi?: string[];
  onScegli: (n: string) => void;
  etichette?: Record<string, string>;
}) {
  return (
    <div class="stack">
      {nomi
        .filter((n) => !esclusi.includes(n))
        .map((n) => (
          <button class="btn block scelta-nome" onClick={() => (vibra([40, 30, 80]), suona([784, 988, 1318], 0.1), onScegli(n))}>
            <strong>{n}</strong>
            {etichette?.[n] && <span class="small">{etichette[n]}</span>}
          </button>
        ))}
    </div>
  );
}

/** Clessidra che parte da sola: barra che si svuota e segnale alla fine. */
export function Clessidra({ secondi, onFine }: { secondi: number; onFine?: () => void }) {
  const [resta, setResta] = useState(secondi);
  const [va, setVa] = useState(true);
  useEffect(() => {
    if (!va) return;
    const t = setInterval(() => {
      setResta((r) => {
        if (r <= 1) {
          setVa(false);
          vibra([200, 100, 300]);
          suona([660, 440], 0.25);
          onFine?.();
          return 0;
        }
        if (r <= 4) suona([880], 0.06);
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [va]);
  return (
    <div class="clessidra">
      <div class="barra" style={`--p:${(resta / secondi) * 100}%`} />
      <div class="row">
        <Icon nome="clessidra" size={18} />
        <strong class="grow" style={resta === 0 ? 'color:var(--danger)' : ''}>
          {resta === 0 ? 'Tempo scaduto!' : formattaTempo(resta)}
        </strong>
        <button
          class="btn piccolo"
          onClick={() => {
            sbloccaAudio();
            if (resta === 0) (setResta(secondi), setVa(true));
            else setVa(!va);
          }}
        >
          {resta === 0 ? 'Ancora' : va ? 'Pausa' : 'Riprendi'}
        </button>
      </div>
    </div>
  );
}

/** Regolatore numerico compatto (tempo, punti per vincere...). */
export function Regolatore({
  etichetta,
  nota,
  valore,
  min,
  max,
  passo = 1,
  formato,
  onCambia,
}: {
  etichetta: string;
  nota?: string;
  valore: number;
  min: number;
  max: number;
  passo?: number;
  formato?: (v: number) => string;
  onCambia: (v: number) => void;
}) {
  return (
    <div class="row">
      <span class="grow">
        <strong>{etichetta}</strong>
        {nota && (
          <>
            <br />
            <span class="muted small">{nota}</span>
          </>
        )}
      </span>
      <div class="stepper">
        <button class="icon-btn" aria-label={`Meno: ${etichetta}`} onClick={() => onCambia(Math.max(min, valore - passo))}>
          <Icon nome="meno" />
        </button>
        <span class="val" style="min-width:3.2ch">
          {formato ? formato(valore) : valore}
        </span>
        <button class="icon-btn" aria-label={`Più: ${etichetta}`} onClick={() => onCambia(Math.min(max, valore + passo))}>
          <Icon nome="piu" />
        </button>
      </div>
    </div>
  );
}

/** Schermata di vittoria quando qualcuno arriva all'obiettivo. */
export function Vittoria({ nome, onRicomincia }: { nome: string; onRicomincia: () => void }) {
  useEffect(() => {
    vibra([80, 50, 80, 50, 200]);
    suona([523, 659, 784, 1046], 0.14);
  }, []);
  return (
    <div class="card center vittoria">
      <Icon nome="trofeo" size={56} />
      <p class="muted" style="margin:8px 0 0">
        Ha vinto
      </p>
      <h2 style="margin:0 0 12px;font-size:2.2rem">{nome}</h2>
      <button class="btn primary block" onClick={onRicomincia}>
        <Icon nome="rigioca" /> Nuova partita
      </button>
    </div>
  );
}

/** Chi ha raggiunto l'obiettivo, se qualcuno. */
export const vincitore = (nomi: string[], punti: Record<string, number>, obiettivo: number) =>
  nomi.find((n) => (punti[n] ?? 0) >= obiettivo) ?? null;
