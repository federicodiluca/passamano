import { useMemo, useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import MioMazzo from './MioMazzo';
import { Classifica, Regolatore, Vittoria, useMazzo, usePunti, useTogli, vincitore } from './Tavolo';
import { parole, dividi } from '../data/parolone';
import { carteDi } from '../lib/mazzoPersonale';
import { aCaso, mescola, suona, usePersistito, useSchermoAcceso, vibra } from '../lib/util';

const ID = 'parolone-parole';
const VERA = '*';

type Fase =
  | { t: 'passaLettore' }
  | { t: 'parola' }
  | { t: 'passa'; k: number }
  | { t: 'scrivi'; k: number }
  | { t: 'passaLettura' }
  | { t: 'leggi' }
  | { t: 'svela'; delta: Record<string, number> };
type Giro = {
  n: number;
  carta: string;
  scrittori: string[];
  definizioni: Record<string, string>; // autore -> testo (VERA = quella vera)
  ordine: string[]; // autori in ordine di lettura
  voti: Record<string, string>; // votante -> autore votato
  fase: Fase;
};

const pulisci = (t: string) => {
  const { parola, definizione } = dividi(t);
  if (!definizione) return '';
  return `${parola.charAt(0).toUpperCase() + parola.slice(1)}: ${definizione.charAt(0).toUpperCase() + definizione.slice(1)}${/[.!?]$/.test(definizione) ? '' : '.'}`;
};

function Passa({ nome, nota, onPronto }: { nome: string; nota: string; onPronto: () => void }) {
  return (
    <div class="pass">
      <div class="passa-ico" aria-hidden="true">
        <Icon nome="logo" size={56} />
      </div>
      <p style="margin:0">Passa il telefono a</p>
      <div class="nome">{nome}</div>
      <p class="muted small" style="margin:0">
        {nota}
      </p>
      <button class="btn primary block" onClick={() => (vibra(), onPronto())}>
        <Icon nome="occhio" /> Sono {nome}
      </button>
      <p class="muted small">Gli altri non guardano.</p>
    </div>
  );
}

export default function Parolone() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [obiettivo, setObiettivo] = usePersistito('parolone:obiettivo', 10);
  const { punti, somma, azzera } = usePunti('parolone:punti');
  const [partita, setPartita] = usePersistito<{ nomi: string[]; giro: Giro } | null>('parolone:partita', null);
  const [inGioco, setInGioco] = useState(false);
  const [versione, setVersione] = useState(0);
  const [bozza, setBozza] = useState('');
  const mazzo = useMemo(() => carteDi(ID, parole).filter((c) => dividi(c).definizione), [versione]);
  const mp = useMazzo(mazzo);
  const { togliCarta, avviso } = useTogli();
  useSchermoAcceso(inGioco);

  const nomi = partita?.nomi ?? [];
  const giro = inGioco ? (partita?.giro ?? null) : null;
  const setGiro = (g: Giro) => setPartita((p) => (p ? { ...p, giro: g } : p));
  const creaGiro = (n: number, elenco: string[], carta: string): Giro => {
    const i = n % elenco.length;
    return {
      n,
      carta,
      scrittori: [...elenco.slice(i + 1), ...elenco.slice(0, i)],
      definizioni: {},
      ordine: [],
      voti: {},
      fase: { t: 'passaLettore' },
    };
  };
  const chiVince = giro && nomi.length && giro.fase.t !== 'svela' ? vincitore(nomi, punti, obiettivo) : null;

  if (giro && chiVince) {
    return (
      <div>
        <Vittoria nome={chiVince} onRicomincia={() => (azzera(), setGiro(creaGiro(0, nomi, mp.pesca()[0])))} />
        <Classifica nomi={nomi} punti={punti} />
        <button class="btn ghost block" onClick={() => (azzera(), setInGioco(false))}>
          Impostazioni
        </button>
      </div>
    );
  }

  if (giro) {
    const f = giro.fase;
    const L = nomi[giro.n % nomi.length];
    const { parola, definizione } = dividi(giro.carta);
    const testoDi = (autore: string) =>
      autore === VERA ? definizione.charAt(0).toUpperCase() + definizione.slice(1) : giro.definizioni[autore];

    if (f.t === 'passaLettore') {
      return (
        <Passa
          nome={L}
          nota={`Giro ${giro.n + 1}: fai tu il lettore. Vedrai la parola e la definizione vera.`}
          onPronto={() => setGiro({ ...giro, fase: { t: 'parola' } })}
        />
      );
    }

    if (f.t === 'parola') {
      return (
        <div>
          <div class="cartellone" key={giro.carta}>
            <p class="etichetta">La parola è</p>
            <p class="testo-grande">{parola}</p>
            <p class="muted" style="margin:12px 0 0">
              Definizione vera: <span style="color:var(--text)">{definizione}</span>
            </p>
          </div>
          <p class="muted small center">
            Leggi ad alta voce <strong>solo la parola</strong>, lettera per lettera se serve. Se qualcuno la conosce già, cambiala.
          </p>
          <div class="stack">
            <button class="btn primary block" onClick={() => setGiro({ ...giro, fase: { t: 'passa', k: 0 } })}>
              <Icon nome="matita" /> Ok, ora scrivono gli altri
            </button>
            <button class="btn ghost block" onClick={() => setGiro({ ...giro, carta: mp.pesca(1, [giro.carta])[0] })}>
              <Icon nome="mescola" /> Qualcuno la conosce: cambia parola
            </button>
          </div>
          <div class="center">
            <button
              class="link muted small togli-carta"
              onClick={() => {
                togliCarta(ID, giro.carta);
                mp.escludi(giro.carta);
                setGiro({ ...giro, carta: mp.pesca()[0] });
              }}
            >
              <Icon nome="cestino" size={14} /> Parola brutta? Toglila dal mazzo
            </button>
          </div>
          {avviso}
        </div>
      );
    }

    if (f.t === 'passa') {
      const S = giro.scrittori[f.k];
      return (
        <Passa
          nome={S}
          nota={`Definizione ${f.k + 1} di ${giro.scrittori.length}: inventane una credibile per «${parola}».`}
          onPronto={() => (setBozza(''), setGiro({ ...giro, fase: { t: 'scrivi', k: f.k } }))}
        />
      );
    }

    if (f.t === 'scrivi') {
      const S = giro.scrittori[f.k];
      const ultimo = f.k === giro.scrittori.length - 1;
      return (
        <div>
          <div class="cartellone">
            <p class="etichetta">{S}, cosa vuol dire</p>
            <p class="testo-grande">{parola}?</p>
          </div>
          <p class="muted small">
            Inventa una definizione che sembri vera, con lo stile di un dizionario. Più è credibile, più gli altri ci cascano.
          </p>
          <textarea
            maxLength={200}
            placeholder="es. Piccolo attrezzo da cucina usato per..."
            value={bozza}
            onInput={(e) => setBozza((e.target as HTMLTextAreaElement).value)}
          />
          <button
            class="btn primary block"
            style="margin-top:12px"
            disabled={bozza.trim().length < 3}
            onClick={() => {
              const t = bozza.trim().replace(/^./, (c) => c.toUpperCase());
              const g = { ...giro, definizioni: { ...giro.definizioni, [S]: /[.!?]$/.test(t) ? t : t + '.' } };
              setBozza('');
              setGiro(
                ultimo
                  ? { ...g, ordine: mescola([VERA, ...giro.scrittori]), fase: { t: 'passaLettura' } }
                  : { ...g, fase: { t: 'passa', k: f.k + 1 } },
              );
            }}
          >
            <Icon nome="ok" /> Fatto, nascondi
          </button>
        </div>
      );
    }

    if (f.t === 'passaLettura') {
      return (
        <Passa
          nome={L}
          nota="Tutte le definizioni sono pronte: leggile ad alta voce."
          onPronto={() => setGiro({ ...giro, fase: { t: 'leggi' } })}
        />
      );
    }

    if (f.t === 'leggi') {
      const votanti = giro.scrittori;
      const tutti = votanti.every((v) => giro.voti[v]);
      return (
        <div>
          <p class="sezione-titolo center" style="margin-top:0">
            {parola} · legge {L}
          </p>
          <ol class="definizioni">
            {giro.ordine.map((a) => (
              <li>{testoDi(a)}</li>
            ))}
          </ol>
          <p class="muted small">
            {L}, leggi tutte le definizioni con la stessa faccia, poi al tre ognuno dice il numero di quella che crede vera. Segna i voti
            qui sotto.
          </p>
          <div class="card soft stack">
            {votanti.map((v) => (
              <div>
                <strong>{v}</strong>
                <div class="chips" style="margin-top:6px">
                  {giro.ordine.map((a, i) => (
                    <button
                      class="chip numero piccolo"
                      aria-pressed={giro.voti[v] === a}
                      disabled={a === v}
                      onClick={() => setGiro({ ...giro, voti: { ...giro.voti, [v]: a } })}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button
            class="btn primary block"
            style="margin-top:12px"
            disabled={!tutti}
            onClick={() => {
              const delta: Record<string, number> = {};
              const piu = (n: string, x: number) => (delta[n] = (delta[n] ?? 0) + x);
              let indovinato = false;
              for (const [v, a] of Object.entries(giro.voti)) {
                if (a === VERA) {
                  piu(v, 2);
                  indovinato = true;
                } else piu(a, 1);
              }
              if (!indovinato) piu(L, 3);
              somma(delta);
              vibra([40, 30, 80]);
              suona([784, 988, 1318], 0.1);
              setGiro({ ...giro, fase: { t: 'svela', delta } });
            }}
          >
            <Icon nome="occhio" /> Svela la definizione vera
          </button>
        </div>
      );
    }

    // svela
    const votiPer = (a: string) =>
      Object.entries(giro.voti)
        .filter(([, x]) => x === a)
        .map(([v]) => v);
    return (
      <div>
        <p class="sezione-titolo center" style="margin-top:0">
          {parola}
        </p>
        <ol class="definizioni svelate">
          {giro.ordine.map((a) => (
            <li class={a === VERA ? 'vera' : ''}>
              {testoDi(a)}
              <span class="firma">
                {a === VERA ? 'La definizione vera' : `di ${a}`}
                {votiPer(a).length > 0 && ` · votata da ${votiPer(a).join(', ')}`}
              </span>
            </li>
          ))}
        </ol>
        <div class="card soft">
          <strong>Punti del giro</strong>
          <p class="small" style="margin:6px 0 0">
            {Object.entries(f.delta)
              .filter(([, x]) => x > 0)
              .map(([n, x]) => `${n} +${x}`)
              .join(' · ') || 'Nessuno'}
          </p>
          <p class="muted small" style="margin:6px 0 0">
            2 punti a chi indovina, 1 a chi inganna per ogni voto ricevuto, 3 al lettore se nessuno indovina.
          </p>
        </div>
        <Classifica nomi={nomi} punti={punti} obiettivo={obiettivo} />
        <button class="btn primary block" onClick={() => setGiro(creaGiro(giro.n + 1, nomi, mp.pesca()[0]))}>
          Prossimo giro
        </button>
        <button class="btn ghost block" style="margin-top:8px" onClick={() => setInGioco(false)}>
          Impostazioni
        </button>
      </div>
    );
  }

  const valido = giocatori.length >= 3;
  return (
    <div>
      {partita && (
        <button class="card scelta" onClick={() => setInGioco(true)} style="border-color:var(--accent)">
          <Icon nome="rigioca" size={28} />
          <span>
            <strong>Riprendi la partita</strong>
            <br />
            <span class="muted small">
              giro {partita.giro.n + 1} · {partita.nomi.join(', ')}
            </span>
          </span>
        </button>
      )}
      <details class="regole" open>
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>
            A ogni giro uno fa il lettore: vede una parola italiana rarissima e la sua definizione vera, e legge agli altri solo la parola.
          </li>
          <li>Il telefono passa agli altri: ognuno, di nascosto, inventa una definizione che sembri vera.</li>
          <li>
            Il lettore legge tutte le definizioni mescolate, la vera insieme alle false. Al tre ognuno dice il numero di quella che crede
            vera.
          </li>
          <li>
            2 punti a chi indovina, 1 punto per ogni voto che la tua definizione falsa riesce a prendere, 3 al lettore se nessuno indovina.
          </li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={3} />
      <div class="card stack">
        <Regolatore etichetta="Punti per vincere" valore={obiettivo} min={3} max={30} onCambia={setObiettivo} />
      </div>
      <MioMazzo
        titolo="Le vostre parole"
        mazzi={[
          {
            id: ID,
            nome: 'Parole',
            base: parole,
            esempio: 'Abbozzare: sopportare in silenzio, senza reagire.',
            aiuto: 'Scrivi la parola, i due punti e la definizione vera.',
            pulisci,
            max: 220,
          },
        ]}
      />
      <button
        class="btn primary block"
        disabled={!valido}
        onClick={() => {
          setVersione(versione + 1);
          azzera();
          setPartita({ nomi: giocatori, giro: creaGiro(0, giocatori, aCaso(carteDi(ID, parole).filter((c) => dividi(c).definizione))) });
          setInGioco(true);
        }}
      >
        <Icon nome="play" /> {valido ? 'Inizia' : 'Servono almeno 3 giocatori'}
      </button>
    </div>
  );
}
