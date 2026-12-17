import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Icon from './Icon';
import Giocatori from './Giocatori';
import PassaTelefono from './PassaTelefono';
import {
  AMBIENTAZIONI,
  ambientazione,
  cap,
  descriviVarianti,
  gli,
  potereDopo,
  CAOS_MAX,
  CAPO_PERICOLOSO,
  LEGGI_BUONE,
  LEGGI_CATTIVE,
  TRADITORI,
  VARIANTI_BASE,
  VETO_DA,
  VINCE_BUONE,
  VINCE_CATTIVE,
  type AmbId,
  type Ambientazione,
  type Potere,
  type Varianti,
} from '../data/congiura';
import { mescola, suona, sbloccaAudio, usePersistito, useSchermoAcceso, vibra } from '../lib/util';

type Carta = 'B' | 'C';
type Ruolo = 'buono' | 'cattivo' | 'capo';
type Voce = { giro: number; p: number; c: number | null; esito: Carta | 'respinto' | 'veto' | 'caos' | 'nota'; nota?: string };
type Fase =
  | { t: 'ruoli' }
  | { t: 'nomina' }
  | { t: 'voto' }
  | { t: 'votoSegreto'; voti: boolean[] }
  | { t: 'esitoVoto'; si: number; no: number }
  | { t: 'scarta'; mano: Carta[] }
  | { t: 'scegli'; mano: Carta[]; vetoNegato?: boolean }
  | { t: 'veto'; mano: Carta[] }
  | { t: 'legge'; carta: Carta; daCaos?: boolean }
  | { t: 'potere'; potere: Potere }
  | { t: 'indagine'; bersaglio: number }
  | { t: 'sbirciata' }
  | { t: 'eliminato'; chi: number }
  | { t: 'fine'; vince: 'buoni' | 'cattivi'; perche: string };

type Partita = {
  amb: AmbId;
  v: Varianti;
  nomi: string[];
  ruoli: Ruolo[];
  vivi: boolean[];
  mazzo: Carta[];
  scarti: Carta[];
  buone: number;
  cattive: number;
  caos: number;
  presidente: number;
  rotazione: number;
  prossimoSpeciale: number | null;
  ultimoP: number | null;
  ultimoC: number | null;
  candidato: number | null;
  indagati: number[];
  giro: number;
  diario: Voce[];
  fase: Fase;
};

// ---------- regole pure ----------

const prossimoVivo = (p: Partita, da: number) => {
  for (let k = 1; k <= p.nomi.length; k++) {
    const i = (da + k) % p.nomi.length;
    if (p.vivi[i]) return i;
  }
  return da;
};

const quantiVivi = (p: Partita) => p.vivi.filter(Boolean).length;

/** Chi può essere proposto come secondo: vivo, non il presidente, non chi ha appena governato. */
function eleggibili(p: Partita) {
  return p.nomi
    .map((_, i) => i)
    .filter((i) => p.vivi[i] && i !== p.presidente && i !== p.ultimoC && !(quantiVivi(p) > 5 && i === p.ultimoP));
}

/** Se nel mazzo restano meno di tre carte, ci si rimescolano dentro gli scarti. */
function rifornisci(p: Partita): Partita {
  if (p.mazzo.length >= 3) return p;
  return { ...p, mazzo: [...p.mazzo, ...mescola(p.scarti)], scarti: [] };
}

function pesca(p: Partita, n: number): [Partita, Carta[]] {
  const q = rifornisci(p);
  return [{ ...q, mazzo: q.mazzo.slice(n) }, q.mazzo.slice(0, n)];
}

function prossimoGiro(p: Partita): Partita {
  const speciale = p.prossimoSpeciale;
  const rotazione = speciale !== null ? p.rotazione : prossimoVivo(p, p.rotazione);
  return {
    ...p,
    presidente: speciale ?? rotazione,
    rotazione,
    prossimoSpeciale: null,
    candidato: null,
    giro: p.giro + 1,
    fase: { t: 'nomina' },
  };
}

function vittoria(p: Partita): Fase | null {
  if (p.buone >= VINCE_BUONE) return { t: 'fine', vince: 'buoni', perche: 'leggi' };
  if (p.cattive >= VINCE_CATTIVE) return { t: 'fine', vince: 'cattivi', perche: 'leggi' };
  return null;
}

/** Approva una legge: aggiorna il tabellone e mostra la carta. */
function approva(p: Partita, carta: Carta, daCaos = false): Partita {
  const q = rifornisci({
    ...p,
    buone: p.buone + (carta === 'B' ? 1 : 0),
    cattive: p.cattive + (carta === 'C' ? 1 : 0),
    caos: 0,
    diario: [
      ...p.diario,
      { giro: p.giro, p: p.presidente, c: daCaos ? null : p.candidato, esito: daCaos ? 'caos' : carta, nota: daCaos ? carta : undefined },
    ],
  });
  return { ...q, fase: { t: 'legge', carta, daCaos } };
}

/** Governo bocciato (o veto): il segnalino del caos avanza; al terzo passa la prima carta del mazzo. */
function caosAvanti(p: Partita, esito: 'respinto' | 'veto'): Partita {
  const q: Partita = { ...p, caos: p.caos + 1, diario: [...p.diario, { giro: p.giro, p: p.presidente, c: p.candidato, esito }] };
  if (q.caos < CAOS_MAX) return prossimoGiro(q);
  const [r, [carta]] = pesca(q, 1);
  return approva({ ...r, ultimoP: null, ultimoC: null }, carta, true);
}

/** Esito del voto. */
function dopoVoto(p: Partita, passato: boolean): Partita {
  if (!passato) return caosAvanti(p, 'respinto');
  const c = p.candidato!;
  const q: Partita = { ...p, ultimoP: p.presidente, ultimoC: c };
  if (q.cattive >= CAPO_PERICOLOSO && q.ruoli[c] === 'capo') return { ...q, fase: { t: 'fine', vince: 'cattivi', perche: 'capo' } };
  const [r, mano] = pesca(q, 3);
  return { ...r, fase: { t: 'scarta', mano } };
}

function nuovaPartita(nomi: string[], amb: AmbId, v: Varianti): Partita {
  const n = nomi.length;
  const traditori = TRADITORI[n] ?? 1;
  const ruoli = mescola<Ruolo>(['capo', ...Array(traditori).fill('cattivo'), ...Array(n - traditori - 1).fill('buono')]);
  const mazzo = mescola<Carta>([...Array(LEGGI_BUONE).fill('B'), ...Array(LEGGI_CATTIVE).fill('C')]);
  const presidente = Math.floor(Math.random() * n);
  return {
    amb,
    v,
    nomi,
    ruoli,
    vivi: nomi.map(() => true),
    mazzo,
    scarti: [],
    buone: 0,
    cattive: 0,
    caos: 0,
    presidente,
    rotazione: presidente,
    prossimoSpeciale: null,
    ultimoP: null,
    ultimoC: null,
    candidato: null,
    indagati: [],
    giro: 1,
    diario: [],
    fase: { t: 'ruoli' },
  };
}

// ---------- pezzi di interfaccia ----------

function Legge({
  carta,
  a,
  piccola = false,
  onClick,
  scelta = false,
}: {
  carta: Carta;
  a: Ambientazione;
  piccola?: boolean;
  onClick?: () => void;
  scelta?: boolean;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag class={`legge ${carta === 'B' ? 'buona' : 'cattiva'} ${piccola ? 'piccola' : ''} ${scelta ? 'scelta' : ''}`} onClick={onClick}>
      <Icon nome={carta === 'B' ? 'scudo' : 'pugnale'} size={piccola ? 22 : 34} />
      <span>{carta === 'B' ? a.leggeBuona : a.leggeCattiva}</span>
    </Tag>
  );
}

const ICONE_POTERI: Record<Potere, string> = { indaga: 'storie', sbircia: 'carte', nomina: 'corona', elimina: 'teschio' };

function Tabellone({ p, a }: { p: Partita; a: Ambientazione }) {
  return (
    <div class="tabellone">
      <div class="pista buoni" aria-label={`${p.buone} ${a.leggiBuone} su ${VINCE_BUONE}`}>
        {[...Array(VINCE_BUONE).keys()].map((i) => (
          <span class={`casella ${i < p.buone ? 'piena' : ''}`}>
            {i < p.buone ? <Icon nome="scudo" size={18} /> : i === VINCE_BUONE - 1 ? <Icon nome="trofeo" size={16} /> : null}
          </span>
        ))}
      </div>
      <div class="pista cattivi" aria-label={`${p.cattive} ${a.leggiCattive} su ${VINCE_CATTIVE}`}>
        {[...Array(VINCE_CATTIVE).keys()].map((i) => {
          const pot = p.v.poteri ? potereDopo(p.nomi.length, i + 1) : null;
          return (
            <span class={`casella ${i < p.cattive ? 'piena' : ''} ${i + 1 === CAPO_PERICOLOSO ? 'soglia' : ''}`}>
              {i < p.cattive ? (
                <Icon nome="pugnale" size={18} />
              ) : i === VINCE_CATTIVE - 1 ? (
                <Icon nome="trofeo" size={16} />
              ) : pot ? (
                <Icon nome={ICONE_POTERI[pot]} size={15} />
              ) : null}
            </span>
          );
        })}
      </div>
      <div class="row small muted" style="justify-content:space-between;margin-top:6px">
        <span class="row" style="gap:5px">
          {a.caos}:
          {[...Array(CAOS_MAX).keys()].map((i) => (
            <span class={`puntino ${i < p.caos ? 'on' : ''}`} />
          ))}
        </span>
        <span>
          mazzo {p.mazzo.length} · scarti {p.scarti.length}
        </span>
      </div>
    </div>
  );
}

/** Schermata privata: prima si passa il telefono, poi si mostra. */
function Privato({ nome, children, nota }: { nome: string; children: ComponentChildren; nota?: string }) {
  const [aperto, setAperto] = useState(false);
  if (!aperto)
    return (
      <div class="pass">
        <div class="passa-ico" aria-hidden="true">
          <Icon nome="logo" size={56} />
        </div>
        <p style="margin:0">Passa il telefono a</p>
        <div class="nome">{nome}</div>
        {nota && (
          <p class="muted small" style="margin:0">
            {nota}
          </p>
        )}
        <button class="btn primary block" onClick={() => (vibra(), setAperto(true))}>
          <Icon nome="occhio" /> Sono {nome}, mostra
        </button>
        <p class="muted small">Gli altri non guardano.</p>
      </div>
    );
  return <div class="pass privato">{children}</div>;
}

function SceltaGiocatore({ p, ammessi, onScegli }: { p: Partita; ammessi: number[]; onScegli: (i: number) => void }) {
  return (
    <div class="chips scelta-giocatori">
      {p.nomi.map((n, i) =>
        p.vivi[i] ? (
          <button class="chip" disabled={!ammessi.includes(i)} onClick={() => onScegli(i)}>
            {n}
          </button>
        ) : null,
      )}
    </div>
  );
}

// ---------- gioco ----------

export default function Congiura() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [ambId, setAmbId] = usePersistito<AmbId>('congiura:ambientazione', 'senato');
  const [varianti, setVarianti] = usePersistito<Varianti>('congiura:varianti', VARIANTI_BASE);
  const [partita, setPartita] = usePersistito<Partita | null>('congiura:partita', null);
  const [inGioco, setInGioco] = useState(false);
  const [conto, setConto] = useState<number | null>(null);
  useSchermoAcceso(inGioco);

  const v = { ...VARIANTI_BASE, ...varianti };
  const aSetup = ambientazione(ambId);

  if (inGioco && partita) {
    const p = partita;
    const a = ambientazione(p.amb);
    const nome = (i: number | null) => (i === null ? '' : p.nomi[i]);
    const vai = (q: Partita) => setPartita(q);
    const P = nome(p.presidente);
    const C = nome(p.candidato);
    const fazione = (i: number) => gli(p.ruoli[i] === 'buono' ? a.buoni : a.cattivi);
    const nomeRuolo = (r: Ruolo) => (r === 'buono' ? a.buono : r === 'cattivo' ? a.cattivo : a.capo.n);

    const intestazione = (
      <>
        <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
          <span class="badge" style={`color:${a.colore}`}>
            <Icon nome={a.icona} size={14} /> {a.titolo}
          </span>
          <span class="badge">Giro {p.giro}</span>
          <span class="grow" />
          <button class="badge" style="cursor:pointer" onClick={() => setInGioco(false)}>
            <Icon nome="regola" size={14} /> Menu
          </button>
        </div>
        <Tabellone p={p} a={a} />
      </>
    );

    const diario =
      p.v.diario && p.diario.length > 0 ? (
        <details class="regole" style="margin-top:14px">
          <summary>
            <Icon nome="foglio" /> Diario dei governi
          </summary>
          <ul class="diario">
            {[...p.diario].reverse().map((d) => (
              <li>
                <span class="muted small">{d.giro}.</span>{' '}
                {d.esito === 'caos' ? (
                  <>
                    {a.caos}: passa un {d.nota === 'B' ? a.leggeBuona : a.leggeCattiva}
                  </>
                ) : d.esito === 'nota' ? (
                  d.nota
                ) : (
                  <>
                    {nome(d.p)} e {nome(d.c)}:{' '}
                    {d.esito === 'respinto' ? (
                      <span class="muted">bocciati</span>
                    ) : d.esito === 'veto' ? (
                      <span class="muted">veto</span>
                    ) : (
                      <strong style={`color:var(${d.esito === 'B' ? '--buoni' : '--cattivi'})`}>
                        {d.esito === 'B' ? a.leggeBuona : a.leggeCattiva}
                      </strong>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </details>
      ) : null;

    const f = p.fase;

    // --- ruoli ---
    if (f.t === 'ruoli') {
      return (
        <PassaTelefono
          giocatori={p.nomi}
          testoFine="Tutti conoscono il loro ruolo. Telefono al centro."
          onFine={() => vai({ ...p, fase: { t: 'nomina' } })}
          contenuto={(i) => {
            const r = p.ruoli[i];
            const capo = p.ruoli.indexOf('capo');
            const complici = p.nomi.filter((_, j) => p.ruoli[j] === 'cattivo' && j !== i);
            const capoSa = p.v.capoSa || p.nomi.length <= 6;
            return (
              <>
                <Icon nome={r === 'buono' ? 'scudo' : r === 'capo' ? 'corona' : 'pugnale'} size={56} />
                <div class="big" style={`color:var(${r === 'buono' ? '--buoni' : '--cattivi'})`}>
                  {cap(nomeRuolo(r))}
                </div>
                {r === 'buono' && (
                  <p>
                    Stai con {gli(a.buoni)}. Non sai chi sono gli altri: fai passare {a.leggiBuone} e scova {a.capo.il}.
                  </p>
                )}
                {r === 'cattivo' && (
                  <>
                    <p>
                      Stai con {gli(a.cattivi)}. Fai passare {a.leggiCattive}, semina sospetti e porta {a.capo.il} al potere.
                    </p>
                    <p class="small" style="margin:0">
                      {cap(a.capo.il)} è <strong>{p.nomi[capo]}</strong>
                      {complici.length > 0 && (
                        <>
                          {' '}
                          · gli altri {a.cattivi}: <strong>{complici.join(', ')}</strong>
                        </>
                      )}
                    </p>
                  </>
                )}
                {r === 'capo' && (
                  <>
                    <p>
                      Guidi {gli(a.cattivi)}. Fatti credere leale: se dopo il terzo {a.leggeCattiva} diventi {a.cancelliere.n}, avete vinto.
                    </p>
                    <p class="small" style="margin:0">
                      {capoSa ? (
                        <>
                          {complici.length === 1 ? `Il tuo complice: ` : `I tuoi complici: `}
                          <strong>{complici.join(', ')}</strong>
                        </>
                      ) : (
                        `Non sai chi sono ${gli(a.cattivi)}: loro però sanno chi sei tu.`
                      )}
                    </p>
                  </>
                )}
              </>
            );
          }}
        />
      );
    }

    // --- schermate private ---
    if (f.t === 'scarta') {
      return (
        <Privato key={`scarta${p.giro}`} nome={P} nota={`${cap(a.presidente.n)}: scarti una carta in segreto.`}>
          <p class="muted" style="margin:0">
            {P}, sei {a.presidente.il}. Scegli la carta da <strong>scartare</strong>: le altre due vanno {a.cancelliere.al}.
          </p>
          <div class="mano-leggi">
            {f.mano.map((c, k) => (
              <Legge
                carta={c}
                a={a}
                onClick={() => {
                  const resto = f.mano.filter((_, j) => j !== k);
                  vai({ ...p, scarti: [...p.scarti, c], fase: { t: 'scegli', mano: resto } });
                }}
              />
            ))}
          </div>
          <p class="muted small">Tocca la carta da buttare. Nessuno saprà quale era.</p>
        </Privato>
      );
    }

    if (f.t === 'scegli') {
      const puoVeto = p.v.veto && p.cattive >= VETO_DA && !f.vetoNegato;
      return (
        <Privato key={`scegli${p.giro}${f.vetoNegato ? 'n' : ''}`} nome={C} nota={`${cap(a.cancelliere.n)}: approvi una carta in segreto.`}>
          <p class="muted" style="margin:0">
            {C}, sei {a.cancelliere.il}. {a.presidente.n} ti ha passato due carte: scegli quella da <strong>approvare</strong>.
          </p>
          {f.vetoNegato && (
            <p class="small" style="margin:0;color:var(--danger)">
              {cap(a.presidente.il)} ha rifiutato il veto: devi scegliere.
            </p>
          )}
          <div class="mano-leggi">
            {f.mano.map((c, k) => (
              <Legge
                carta={c}
                a={a}
                onClick={() => {
                  const altra = f.mano[1 - k];
                  vai(approva({ ...p, scarti: [...p.scarti, altra] }, c));
                }}
              />
            ))}
          </div>
          {puoVeto && (
            <button class="btn block" onClick={() => vai({ ...p, fase: { t: 'veto', mano: f.mano } })}>
              <Icon nome="vietato" /> Proponi il veto
            </button>
          )}
        </Privato>
      );
    }

    if (f.t === 'votoSegreto') {
      const vivi = p.nomi.map((_, i) => i).filter((i) => p.vivi[i]);
      const chi = vivi[f.voti.length];
      const vota = (si: boolean) => {
        const voti = [...f.voti, si];
        if (voti.length < vivi.length) return vai({ ...p, fase: { t: 'votoSegreto', voti } });
        const nSi = voti.filter(Boolean).length;
        vai({ ...p, fase: { t: 'esitoVoto', si: nSi, no: voti.length - nSi } });
      };
      return (
        <Privato key={`voto${p.giro}-${f.voti.length}`} nome={nome(chi)} nota={`Voto segreto: ${f.voti.length + 1} di ${vivi.length}`}>
          <p style="margin:0">
            Governo proposto: <strong>{P}</strong> {a.presidente.n} e <strong>{C}</strong> {a.cancelliere.n}.
          </p>
          <div class="row">
            <button class="btn primary grow voto" onClick={() => vota(true)}>
              <Icon nome="pollice" size={28} /> Sì
            </button>
            <button class="btn grow voto" onClick={() => vota(false)}>
              <Icon nome="pollicegiu" size={28} /> No
            </button>
          </div>
        </Privato>
      );
    }

    if (f.t === 'indagine') {
      const b = f.bersaglio;
      return (
        <Privato key={`indagine${p.giro}`} nome={P} nota={a.poteri.indaga.nome}>
          <Icon nome={p.ruoli[b] === 'buono' ? 'scudo' : 'pugnale'} size={56} />
          <p style="margin:0">{nome(b)} sta con</p>
          <div class="big" style={`color:var(${p.ruoli[b] === 'buono' ? '--buoni' : '--cattivi'})`}>
            {fazione(b)}
          </div>
          <p class="muted small">Puoi dirlo agli altri, oppure mentire.</p>
          <button
            class="btn block"
            onClick={() =>
              vai(
                prossimoGiro({
                  ...p,
                  indagati: [...p.indagati, b],
                  diario: [
                    ...p.diario,
                    {
                      giro: p.giro,
                      p: p.presidente,
                      c: null,
                      esito: 'nota',
                      nota: `${P} usa ${a.poteri.indaga.nome.toLowerCase()} su ${nome(b)}`,
                    },
                  ],
                }),
              )
            }
          >
            <Icon nome="occhioChiuso" /> Ho visto, nascondi
          </button>
        </Privato>
      );
    }

    if (f.t === 'sbirciata') {
      return (
        <Privato key={`sbircia${p.giro}`} nome={P} nota={a.poteri.sbircia.nome}>
          <p style="margin:0">Le prossime tre carte del mazzo, in ordine:</p>
          <div class="mano-leggi">
            {p.mazzo.slice(0, 3).map((c) => (
              <Legge carta={c} a={a} piccola />
            ))}
          </div>
          <p class="muted small">Puoi dirlo agli altri, oppure mentire.</p>
          <button class="btn block" onClick={() => vai(prossimoGiro(p))}>
            <Icon nome="occhioChiuso" /> Ho visto, nascondi
          </button>
        </Privato>
      );
    }

    // --- fine ---
    if (f.t === 'fine') {
      const buoni = f.vince === 'buoni';
      const perche = buoni
        ? f.perche === 'capo'
          ? `${cap(a.capo.il)} è stato tolto di mezzo.`
          : `Sono passati ${VINCE_BUONE} ${a.leggiBuone}.`
        : f.perche === 'capo'
          ? `${cap(a.capo.il)} è diventato ${a.cancelliere.n} dopo il terzo ${a.leggeCattiva}.`
          : `Sono passati ${VINCE_CATTIVE} ${a.leggiCattive}.`;
      return (
        <div>
          <div class={`card center fine-congiura ${buoni ? 'buoni' : 'cattivi'}`}>
            <Icon nome={buoni ? 'scudo' : 'pugnale'} size={56} />
            <h2 style="margin:8px 0 4px">Vincono {gli(buoni ? a.buoni : a.cattivi)}</h2>
            <p style="margin:0">{perche}</p>
            <p class="muted">{buoni ? a.vintoBuoni : a.vintoCattivi}</p>
          </div>
          <Tabellone p={p} a={a} />
          <p class="sezione-titolo">Chi era chi</p>
          <ul class="list">
            {p.nomi.map((n, i) => (
              <li style={p.vivi[i] ? '' : 'opacity:.6'}>
                <Icon nome={p.ruoli[i] === 'buono' ? 'scudo' : p.ruoli[i] === 'capo' ? 'corona' : 'pugnale'} size={18} />
                <span class="grow">
                  {n}
                  {!p.vivi[i] && <span class="muted small"> · fuori</span>}
                </span>
                <strong style={`color:var(${p.ruoli[i] === 'buono' ? '--buoni' : '--cattivi'})`}>{nomeRuolo(p.ruoli[i])}</strong>
              </li>
            ))}
          </ul>
          {diario}
          <div class="stack" style="margin-top:14px">
            <button class="btn primary block" onClick={() => setPartita(nuovaPartita(p.nomi, p.amb, p.v))}>
              <Icon nome="rigioca" /> Rivincita, ruoli nuovi
            </button>
            <button class="btn ghost block" onClick={() => (setPartita(null), setInGioco(false))}>
              Torna alle impostazioni
            </button>
          </div>
        </div>
      );
    }

    // --- schermate pubbliche ---
    let corpo: ComponentChildren = null;

    if (f.t === 'nomina') {
      const ok = eleggibili(p);
      corpo = (
        <div class="card">
          <p class="sezione-titolo" style="margin-top:0">
            <Icon nome="corona" size={14} /> {a.presidente.n}
            {p.prossimoSpeciale === null && p.rotazione !== p.presidente ? ' straordinario' : ''}
          </p>
          <h2 style="margin:0 0 6px">{P}</h2>
          <p class="muted small" style="margin-top:0">
            Proponi {a.cancelliere.il}. Discutetene pure: poi tocca il nome.
            {(p.ultimoC !== null || (p.ultimoP !== null && quantiVivi(p) > 5)) && ' Chi ha appena governato non può essere proposto.'}
          </p>
          <SceltaGiocatore
            p={p}
            ammessi={ok}
            onScegli={(i) => vai({ ...p, candidato: i, fase: p.v.votoSegreto ? { t: 'votoSegreto', voti: [] } : { t: 'voto' } })}
          />
        </div>
      );
    }

    if (f.t === 'voto') {
      const treDueUno = () => {
        sbloccaAudio();
        setConto(3);
        [2, 1, 0].forEach((x, k) =>
          setTimeout(
            () => {
              setConto(x);
              if (x === 0) (suona([880, 1175], 0.12), vibra([80, 40, 80]));
              else suona([660], 0.08);
            },
            (k + 1) * 700,
          ),
        );
        setTimeout(() => setConto(null), 3400);
      };
      corpo = (
        <div class="card">
          <p class="sezione-titolo" style="margin-top:0">
            <Icon nome="urna" size={14} /> {cap(a.assemblea)} vota
          </p>
          <p style="margin:0 0 4px">
            <strong>{P}</strong> {a.presidente.n} con <strong>{C}</strong> {a.cancelliere.n}?
          </p>
          <p class="muted small">Al tre tutti insieme: pollice su o pollice giù. Serve la maggioranza dei sì, il pareggio boccia.</p>
          <div class="conto-tre" style="min-height:50px">
            {conto === null ? '' : conto === 0 ? 'Votate!' : conto}
          </div>
          <button class="btn block" style="margin-bottom:10px" disabled={conto !== null} onClick={treDueUno}>
            <Icon nome="timer" /> Tre, due, uno
          </button>
          <div class="row">
            <button class="btn primary grow voto" onClick={() => vai(dopoVoto(p, true))}>
              <Icon nome="pollice" size={24} /> Approvato
            </button>
            <button class="btn grow voto" onClick={() => vai(dopoVoto(p, false))}>
              <Icon nome="pollicegiu" size={24} /> Bocciato
            </button>
          </div>
          <button class="btn ghost block" style="margin-top:8px" onClick={() => vai({ ...p, candidato: null, fase: { t: 'nomina' } })}>
            Cambia proposta
          </button>
        </div>
      );
    }

    if (f.t === 'esitoVoto') {
      const passato = f.si > f.no;
      corpo = (
        <div class="card center">
          <p class="sezione-titolo" style="margin-top:0">
            Risultato del voto segreto
          </p>
          <div class="row" style="justify-content:center;gap:24px;font:800 2rem var(--font-display)">
            <span>
              <Icon nome="pollice" size={26} /> {f.si}
            </span>
            <span class="muted">
              <Icon nome="pollicegiu" size={26} /> {f.no}
            </span>
          </div>
          <h3>{passato ? `Governo di ${P} e ${C} approvato` : 'Governo bocciato'}</h3>
          <button class="btn primary block" onClick={() => vai(dopoVoto({ ...p, fase: { t: 'voto' } }, passato))}>
            Avanti
          </button>
        </div>
      );
    }

    if (f.t === 'veto') {
      corpo = (
        <div class="card">
          <p class="sezione-titolo" style="margin-top:0">
            <Icon nome="vietato" size={14} /> Veto
          </p>
          <p>
            <strong>{C}</strong> propone di scartare entrambe le carte. <strong>{P}</strong>, sei d'accordo?
          </p>
          <div class="row">
            <button class="btn primary grow" onClick={() => vai(caosAvanti({ ...p, scarti: [...p.scarti, ...f.mano] }, 'veto'))}>
              Sì, veto
            </button>
            <button class="btn grow" onClick={() => vai({ ...p, fase: { t: 'scegli', mano: f.mano, vetoNegato: true } })}>
              No, scegli
            </button>
          </div>
        </div>
      );
    }

    if (f.t === 'legge') {
      const fine = vittoria(p);
      const pot = !f.daCaos && f.carta === 'C' && p.v.poteri && !fine ? potereDopo(p.nomi.length, p.cattive) : null;
      // il governo era stato eletto quando le leggi cattive erano già almeno tre: allora il secondo non è il capo
      const capoNo = !f.daCaos && p.cattive - (f.carta === 'C' ? 1 : 0) >= CAPO_PERICOLOSO && p.candidato !== null && !fine;
      corpo = (
        <div class="card center">
          <p class="sezione-titolo" style="margin-top:0">
            {f.daCaos ? `${a.caos}! Passa la prima carta del mazzo` : `${C} ha approvato`}
          </p>
          <div class="mano-leggi" style="justify-content:center">
            <Legge carta={f.carta} a={a} />
          </div>
          {capoNo && (
            <p class="small muted" style="margin:6px 0 0">
              Lo sapete: {C} non è {a.capo.il}.
            </p>
          )}
          {f.daCaos && <p class="small muted">I limiti di mandato ripartono da zero. Nessun potere.</p>}
          <button
            class="btn primary block"
            style="margin-top:12px"
            onClick={() => {
              if (fine) return vai({ ...p, fase: fine });
              if (pot) return vai({ ...p, fase: pot === 'sbircia' ? { t: 'sbirciata' } : { t: 'potere', potere: pot } });
              vai(prossimoGiro(p));
            }}
          >
            {fine ? 'Fine della partita' : pot ? `Potere: ${a.poteri[pot].nome}` : 'Prossimo giro'}
          </button>
        </div>
      );
    }

    if (f.t === 'potere') {
      const pot = a.poteri[f.potere];
      const ammessi = p.nomi
        .map((_, i) => i)
        .filter((i) => p.vivi[i] && i !== p.presidente && (f.potere !== 'indaga' || !p.indagati.includes(i)));
      corpo = (
        <div class="card">
          <p class="sezione-titolo" style="margin-top:0">
            <Icon nome={ICONE_POTERI[f.potere]} size={14} /> {pot.nome}
          </p>
          <p style="margin-top:0">
            <strong>{P}</strong> {pot.testo}. Chi sceglie?
          </p>
          {f.potere === 'elimina' && (
            <p class="muted small">
              Se tocca {a.capo.il}, vincono {gli(a.buoni)}.
            </p>
          )}
          <SceltaGiocatore
            p={p}
            ammessi={ammessi}
            onScegli={(i) => {
              if (f.potere === 'indaga') return vai({ ...p, fase: { t: 'indagine', bersaglio: i } });
              if (f.potere === 'nomina')
                return vai(
                  prossimoGiro({
                    ...p,
                    prossimoSpeciale: i,
                    diario: [
                      ...p.diario,
                      { giro: p.giro, p: p.presidente, c: null, esito: 'nota', nota: `${P} sceglie ${nome(i)} come ${a.presidente.n}` },
                    ],
                  }),
                );
              if (!confirm(`${pot.nome}: ${nome(i)} esce dal gioco. Confermi?`)) return;
              if (p.ruoli[i] === 'capo')
                return vai({
                  ...p,
                  vivi: p.vivi.map((x, j) => (j === i ? false : x)),
                  fase: { t: 'fine', vince: 'buoni', perche: 'capo' },
                });
              vai({
                ...p,
                vivi: p.vivi.map((x, j) => (j === i ? false : x)),
                diario: [
                  ...p.diario,
                  { giro: p.giro, p: p.presidente, c: null, esito: 'nota', nota: `${nome(i)} esce dal gioco (${pot.nome.toLowerCase()})` },
                ],
                fase: { t: 'eliminato', chi: i },
              });
            }}
          />
        </div>
      );
    }

    if (f.t === 'eliminato') {
      corpo = (
        <div class="card center">
          <Icon nome="teschio" size={48} />
          <h3>{nome(f.chi)} è fuori dal gioco</h3>
          <p class="muted small">
            Non parla più e non vota.{' '}
            {p.v.rivela ? (
              <>
                Era: <strong>{nomeRuolo(p.ruoli[f.chi])}</strong>.
              </>
            ) : (
              `Non era ${a.capo.il}: il resto è un mistero.`
            )}
          </p>
          <button class="btn primary block" onClick={() => vai(prossimoGiro(p))}>
            Prossimo giro
          </button>
        </div>
      );
    }

    return (
      <div class="congiura" style={`--tema:${a.colore}`}>
        {intestazione}
        <div key={`${p.giro}-${f.t}`} class="entra">
          {corpo}
        </div>
        {diario}
      </div>
    );
  }

  // ---------- impostazioni ----------
  const n = giocatori.length;
  const valido = n >= 5 && n <= 10;
  const traditori = TRADITORI[n];
  const a = aSetup;

  return (
    <div>
      {partita && partita.fase.t !== 'fine' && (
        <button class="card scelta" onClick={() => setInGioco(true)} style="border-color:var(--accent)">
          <Icon nome="rigioca" size={28} />
          <span>
            <strong>Riprendi la partita</strong>
            <br />
            <span class="muted small">
              {ambientazione(partita.amb).titolo} · giro {partita.giro} · {partita.nomi.length} giocatori
            </span>
          </span>
        </button>
      )}
      <p class="sezione-titolo" style="margin-top:0">
        Ambientazione
      </p>
      <div class="ambientazioni">
        {AMBIENTAZIONI.map((x) => (
          <button
            class={`ambientazione ${x.id === ambId ? 'on' : ''}`}
            style={`--c:${x.colore}`}
            onClick={() => setAmbId(x.id)}
            aria-pressed={x.id === ambId}
          >
            <Icon nome={x.icona} size={26} />
            <strong>{x.titolo}</strong>
            <span class="small muted">{x.luogo}</span>
          </button>
        ))}
      </div>
      <p class="muted small" style="margin:10px 2px 14px">
        {a.intro}
      </p>

      <details class="regole">
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>
            Il telefono passa di mano: ognuno scopre in segreto se è {a.buono} o {a.cattivo}. {cap(gli(a.cattivi))} si conoscono e sanno chi è{' '}
            {a.capo.il}.
          </li>
          <li>
            A ogni giro {a.presidente.il} (gira a turno) propone {a.cancelliere.il}. Si vota tutti insieme: con la maggioranza dei sì nasce
            il governo.
          </li>
          <li>
            {cap(a.presidente.il)} vede tre carte e ne scarta una di nascosto, poi passa il telefono {a.cancelliere.al}, che approva una
            delle due rimaste. Nessuno vede le carte scartate: si può mentire su cosa è uscito.
          </li>
          <li>
            Il mazzo ha {LEGGI_BUONE} {a.leggiBuone} e {LEGGI_CATTIVE} {a.leggiCattive}: anche un governo onesto può essere sfortunato.
          </li>
          <li>
            Tre governi bocciati di fila: {a.caos.toLowerCase()}, passa la prima carta del mazzo. Chi ha appena governato non può essere
            riproposto come {a.cancelliere.n}.
          </li>
          <li>
            Vincono {gli(a.buoni)} con {VINCE_BUONE} {a.leggiBuone} o togliendo di mezzo {a.capo.il}. Vincono {gli(a.cattivi)} con {VINCE_CATTIVE}{' '}
            {a.leggiCattive}, o se {a.capo.il} diventa {a.cancelliere.n} dopo il terzo {a.leggeCattiva}.
          </li>
        </ul>
      </details>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={5} massimo={20} />
      {n > 10 && (
        <p class="small" style="color:var(--danger)">
          Si gioca da 5 a 10: togli qualcuno o fate due tavoli.
        </p>
      )}
      {valido && (
        <p class="muted small" style="margin:-4px 2px 14px">
          {n} giocatori: {n - traditori - 1} {a.buoni}, {traditori} {traditori === 1 ? a.cattivo : a.cattivi} e {a.capo.il}.
        </p>
      )}

      <details class="regole">
        <summary>
          <Icon nome="regola" /> Varianti
          <span class="muted small" style="margin-left:auto;font-weight:400">
            {(() => {
              const k = descriviVarianti(a).filter((x) => v[x.id] !== VARIANTI_BASE[x.id]).length;
              return k === 0 ? 'regole classiche' : k === 1 ? '1 modificata' : `${k} modificate`;
            })()}
          </span>
        </summary>
        <div class="stack" style="margin-bottom:12px">
          {descriviVarianti(a).map((x) => (
            <label class="row" style="cursor:pointer;align-items:flex-start">
              <input
                type="checkbox"
                checked={v[x.id]}
                onChange={() => setVarianti({ ...v, [x.id]: !v[x.id] })}
                style="width:22px;height:22px;flex:none;margin-top:2px"
              />
              <span class="grow">
                <strong>{x.nome}</strong>
                <br />
                <span class="muted small">{x.testo}</span>
              </span>
            </label>
          ))}
          <button class="btn ghost piccolo" onClick={() => setVarianti(VARIANTI_BASE)}>
            Regole classiche
          </button>
        </div>
      </details>

      <button
        class="btn primary block"
        disabled={!valido}
        onClick={() => {
          if (partita && partita.fase.t !== 'fine' && !confirm("C'è una partita in corso: ricominciare da capo?")) return;
          setPartita(nuovaPartita(giocatori, ambId, v));
          setInGioco(true);
        }}
      >
        <Icon nome="play" /> {valido ? 'Distribuisci i ruoli' : n < 5 ? `Servono almeno 5 giocatori` : 'Massimo 10 giocatori'}
      </button>
    </div>
  );
}
