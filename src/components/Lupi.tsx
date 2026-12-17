import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Icon from './Icon';
import Giocatori from './Giocatori';
import PassaTelefono from './PassaTelefono';
import Timer from './Timer';
import { ruoli, speciali, lupiConsigliati, carteDi, type RuoloId } from '../data/ruoli';
import { mescola, usePersistito, useSchermoAcceso } from '../lib/util';

type FaseNarratore = 'notte' | 'alba' | 'cacciatore' | 'giorno' | 'fine';
type Scelte = { guardia: number | null; lupi: number | null; veggente: number | null; salva: boolean; veleno: number | null };
type Partita = {
  giocatori: string[];
  ruoli: RuoloId[];
  vivi: boolean[];
  notte: number;
  fase: FaseNarratore;
  passo: number;
  scelte: Scelte;
  guardiaPrec: number | null;
  pozioni: { cura: boolean; veleno: boolean };
  ultimoVotato: number | null;
  mortiAlba: number[];
  cacciatore: { chi: number; poi: 'giorno' | 'notte' } | null;
  votato: boolean;
  diario: string[];
  primaNotteTranquilla?: boolean;
  rivelaRuolo?: boolean;
  annuncio?: string;
  vinceMatto?: boolean;
};

const SCELTE_VUOTE: Scelte = { guardia: null, lupi: null, veggente: null, salva: false, veleno: null };

function nuovaPartita(giocatori: string[], numLupi: number, attivi: RuoloId[], primaNotteTranquilla = false, rivelaRuolo = false): Partita {
  const n = giocatori.length;
  const mazzo: RuoloId[] = [...Array(numLupi).fill('lupo'), ...attivi.flatMap((r) => Array(carteDi(r)).fill(r))];
  while (mazzo.length < n) mazzo.push('popolano');
  return {
    giocatori,
    ruoli: mescola(mazzo),
    vivi: giocatori.map(() => true),
    notte: 1,
    fase: 'notte',
    passo: 0,
    scelte: { ...SCELTE_VUOTE },
    guardiaPrec: null,
    pozioni: { cura: true, veleno: true },
    ultimoVotato: null,
    mortiAlba: [],
    cacciatore: null,
    votato: false,
    diario: [],
    primaNotteTranquilla,
    rivelaRuolo,
  };
}

const vivoConRuolo = (p: Partita, r: RuoloId) => p.ruoli.some((x, i) => x === r && p.vivi[i]);

function vincitore(p: Partita): 'lupi' | 'villaggio' | 'matto' | null {
  if (p.vinceMatto) return 'matto';
  const lupi = p.ruoli.filter((r, i) => p.vivi[i] && r === 'lupo').length;
  const conLupi = p.ruoli.filter((r, i) => p.vivi[i] && r === 'indemoniato').length;
  const altri = p.vivi.filter(Boolean).length - lupi - conLupi;
  if (lupi === 0) return 'villaggio';
  if (lupi + conLupi >= altri) return 'lupi';
  return null;
}

type Passo = 'inizio' | 'guardia' | 'lupi' | 'veggente' | 'strega' | 'medium' | 'fine';
function passiNotte(p: Partita): Passo[] {
  const tranquilla = p.notte === 1 && p.primaNotteTranquilla;
  const passi: Passo[] = ['inizio'];
  if (vivoConRuolo(p, 'guardia') && !tranquilla) passi.push('guardia');
  passi.push('lupi');
  if (vivoConRuolo(p, 'veggente')) passi.push('veggente');
  if (vivoConRuolo(p, 'strega') && (p.pozioni.cura || p.pozioni.veleno) && !tranquilla) passi.push('strega');
  if (vivoConRuolo(p, 'medium') && p.ultimoVotato !== null) passi.push('medium');
  passi.push('fine');
  return passi;
}

/** Riga di nomi da toccare per scegliere un giocatore. */
function Scelta(props: {
  p: Partita;
  valore: number | null;
  onScegli: (i: number | null) => void;
  escludi?: (i: number) => boolean;
  nessuno?: string;
}) {
  const { p, valore, onScegli, escludi, nessuno } = props;
  return (
    <div class="chips" style="margin:10px 0">
      {p.giocatori.map((g, i) =>
        p.vivi[i] && !escludi?.(i) ? (
          <button key={i} class="chip" aria-pressed={valore === i} onClick={() => onScegli(valore === i ? null : i)}>
            {g}
          </button>
        ) : null,
      )}
      {nessuno && (
        <button class="chip" aria-pressed={valore === null} onClick={() => onScegli(null)}>
          {nessuno}
        </button>
      )}
    </div>
  );
}

function Leggi({ children }: { children: ComponentChildren }) {
  return <p class="leggi">{children}</p>;
}

function Tabella({ p, onToggle }: { p: Partita; onToggle: (i: number) => void }) {
  return (
    <details class="regole" style="margin-top:18px">
      <summary>
        <Icon nome="persone" /> Ruoli e giocatori (solo narratore)
      </summary>
      <ul class="list" style="margin-bottom:12px">
        {p.giocatori.map((g, i) => {
          const r = ruoli[p.ruoli[i]];
          return (
            <li key={i} style={p.vivi[i] ? '' : 'opacity:.5'}>
              <Icon nome={r.icona} size={20} />
              <span class="grow">
                <strong style={p.vivi[i] ? '' : 'text-decoration:line-through'}>{g}</strong>
                <span class="muted small"> · {r.nome}</span>
              </span>
              <button class="icon-btn" aria-label={p.vivi[i] ? `Elimina ${g}` : `Riporta in gioco ${g}`} onClick={() => onToggle(i)}>
                <Icon nome={p.vivi[i] ? 'teschio' : 'rigioca'} size={18} />
              </button>
            </li>
          );
        })}
      </ul>
      <p class="muted small">Usa il teschio solo per correggere un errore: le eliminazioni normali le gestisce la partita.</p>
      {p.diario.length > 0 && (
        <>
          <p class="sezione-titolo">Diario della partita</p>
          <ol class="small" style="margin:0 0 12px;padding-left:1.3em;color:var(--muted)">
            {p.diario.map((d) => (
              <li>{d}</li>
            ))}
          </ol>
        </>
      )}
    </details>
  );
}

export default function Lupi() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [numLupi, setNumLupi] = usePersistito<number | null>('lupi:numero', null);
  const [attivi, setAttivi] = usePersistito<RuoloId[]>('lupi:speciali', ['veggente', 'guardia']);
  const [partita, setPartita] = usePersistito<Partita | null>('lupi:partita', null);
  const [primaNotte, setPrimaNotte] = usePersistito('lupi:primanotte', false);
  const [rivela, setRivela] = usePersistito('lupi:rivela', false);
  const [schermo, setSchermo] = useState<'setup' | 'carte' | 'narratore'>('setup');
  useSchermoAcceso(schermo !== 'setup');

  const n = giocatori.length;
  const lupi = numLupi ?? lupiConsigliati(n);
  const popolani = n - lupi - attivi.reduce((t, r) => t + carteDi(r), 0);
  const valido = n >= 5 && lupi >= 1 && popolani >= 0 && lupi < n - lupi;

  const aggiorna = (f: (p: Partita) => Partita) => setPartita((p) => (p ? f(structuredClone(p)) : p));

  // ---------- distribuzione delle carte ----------
  if (schermo === 'carte' && partita) {
    return (
      <PassaTelefono
        giocatori={partita.giocatori}
        testoFine="Tutti hanno il loro ruolo. Ora passa il telefono al narratore."
        onFine={() => setSchermo('narratore')}
        contenuto={(i) => {
          const r = ruoli[partita.ruoli[i]];
          const compagni = partita.ruoli
            .map((x, j) => (x === 'lupo' && j !== i ? partita.giocatori[j] : null))
            .filter(Boolean);
          return (
            <>
              <Icon nome={r.icona} size={56} />
              <div class="big" style={`color:${r.squadra === 'lupi' ? 'var(--danger)' : r.squadra === 'solo' ? 'var(--storie)' : 'var(--accent)'}`}>{r.nome}</div>
              <p>{r.descrizione}</p>
              {r.id === 'lupo' && (
                <p class="small" style="margin:0">
                  {compagni.length ? (
                    <>
                      Gli altri lupi: <strong>{compagni.join(', ')}</strong>
                    </>
                  ) : (
                    'Sei l\'unico lupo.'
                  )}
                </p>
              )}
              {r.id === 'gemello' && (
                <p class="small" style="margin:0">
                  L'altro gemello è{' '}
                  <strong>{partita.giocatori[partita.ruoli.findIndex((x, j) => x === 'gemello' && j !== i)]}</strong>
                </p>
              )}
            </>
          );
        }}
      />
    );
  }

  // ---------- narratore ----------
  if (schermo === 'narratore' && partita) {
    const p = partita;
    const nome = (i: number | null) => (i === null ? 'nessuno' : p.giocatori[i]);
    const indiceRuolo = (r: RuoloId) => p.ruoli.findIndex((x, i) => x === r && p.vivi[i]);

    const elimina = (q: Partita, i: number, motivo: string) => {
      q.vivi[i] = false;
      q.diario.push(`${q.fase === 'giorno' ? 'Giorno' : 'Notte'} ${q.notte}: ${q.giocatori[i]} (${ruoli[q.ruoli[i]].nome}), ${motivo}`);
      if (q.rivelaRuolo && motivo !== 'ucciso dai lupi' && motivo !== 'avvelenato dalla strega')
        q.annuncio = `${q.giocatori[i]} era: ${ruoli[q.ruoli[i]].nome}.`;
    };

    /** Dopo un'eliminazione: cacciatore? vittoria? altrimenti fase successiva. */
    const dopoMorti = (q: Partita, morti: number[], poi: 'giorno' | 'notte') => {
      const cacc = morti.find((i) => q.ruoli[i] === 'cacciatore');
      if (cacc !== undefined) {
        q.cacciatore = { chi: cacc, poi };
        q.fase = 'cacciatore';
        return q;
      }
      if (vincitore(q)) {
        q.fase = 'fine';
        return q;
      }
      if (poi === 'giorno') {
        q.fase = 'giorno';
        q.votato = false;
      } else {
        q.notte += 1;
        q.fase = 'notte';
        q.passo = 0;
        q.scelte = { ...SCELTE_VUOTE };
      }
      return q;
    };

    const header = (
      <div class="row" style="margin-bottom:12px">
        <span class="badge">
          <Icon nome={p.fase === 'giorno' ? 'sole' : 'luna'} size={14} />
          {p.fase === 'giorno' ? `Giorno ${p.notte}` : `Notte ${p.notte}`}
        </span>
        <span class="badge">
          <Icon nome="persone" size={14} /> {p.vivi.filter(Boolean).length} in vita
        </span>
      </div>
    );

    const tabella = (
      <Tabella
        p={p}
        onToggle={(i) =>
          aggiorna((q) => {
            q.vivi[i] = !q.vivi[i];
            return q;
          })
        }
      />
    );

    if (p.fase === 'fine') {
      const v = vincitore(p);
      return (
        <div>
          <div class="reveal-card" style="margin-bottom:14px">
            <Icon nome={v === 'lupi' ? 'zampa' : v === 'matto' ? 'risata' : 'bandiera'} size={56} />
            <div class="big">
              {v === 'lupi' ? 'Vincono i lupi' : v === 'villaggio' ? 'Vince il villaggio' : v === 'matto' ? 'Vince il Matto!' : 'Partita chiusa'}
            </div>
            <p class="muted" style="margin:0">Dopo {p.notte} {p.notte === 1 ? 'notte' : 'notti'}</p>
          </div>
          <div class="card">
            <h3>Chi era chi</h3>
            <ul class="list">
              {p.giocatori.map((g, i) => (
                <li key={i}>
                  <Icon nome={ruoli[p.ruoli[i]].icona} size={20} />
                  <span class="grow">
                    <strong>{g}</strong> <span class="muted small">· {ruoli[p.ruoli[i]].nome}</span>
                  </span>
                  {!p.vivi[i] && <Icon nome="teschio" size={18} class="muted" />}
                </li>
              ))}
            </ul>
          </div>
          <div class="stack">
            <button
              class="btn primary block"
              onClick={() => {
                setPartita(nuovaPartita(p.giocatori, lupi, attivi, primaNotte, rivela));
                setSchermo('carte');
              }}
            >
              <Icon nome="rigioca" /> Rigioca con nuovi ruoli
            </button>
            <button class="btn block" onClick={() => (setPartita(null), setSchermo('setup'))}>
              Cambia impostazioni
            </button>
            {v === null && (
              <button class="btn ghost block" onClick={() => aggiorna((q) => ((q.fase = 'giorno'), q))}>
                Torna alla partita
              </button>
            )}
          </div>
        </div>
      );
    }

    if (p.fase === 'cacciatore' && p.cacciatore) {
      const c = p.cacciatore;
      const [bersaglio, setBersaglio] = [p.scelte.veleno, (i: number | null) => aggiorna((q) => ((q.scelte.veleno = i), q))];
      return (
        <div>
          {header}
          <div class="card">
            <h2>
              <Icon nome="mirino" /> Il cacciatore
            </h2>
            <Leggi>
              {nome(c.chi)} era il cacciatore. Prima di uscire di scena, indica chi porti con te.
            </Leggi>
            <Scelta p={p} valore={bersaglio} onScegli={setBersaglio} />
            <button
              class="btn primary block"
              disabled={bersaglio === null}
              onClick={() =>
                aggiorna((q) => {
                  const t = q.scelte.veleno!;
                  elimina(q, t, 'colpito dal cacciatore');
                  q.scelte.veleno = null;
                  q.cacciatore = null;
                  return dopoMorti(q, [t], c.poi);
                })
              }
            >
              Conferma
            </button>
          </div>
          {tabella}
        </div>
      );
    }

    if (p.fase === 'alba') {
      return (
        <div>
          {header}
          <div class="card center">
            <Icon nome="sole" size={48} />
            <h2>Sorge il sole</h2>
            <Leggi>Tutti aprono gli occhi.</Leggi>
            {p.mortiAlba.length === 0 ? (
              <Leggi>Questa notte non è morto nessuno.</Leggi>
            ) : (
              <Leggi>
                Questa notte {p.mortiAlba.length === 1 ? 'è stato eliminato' : 'sono stati eliminati'}{' '}
                <strong>{p.mortiAlba.map((i) => p.giocatori[i]).join(' e ')}</strong>.
                {p.rivelaRuolo && ' ' + p.mortiAlba.map((i) => `${p.giocatori[i]} era: ${ruoli[p.ruoli[i]].nome}.`).join(' ')}
              </Leggi>
            )}
            <p class="muted small">
              {p.rivelaRuolo ? 'In questa partita il ruolo di chi muore si rivela.' : 'In questa partita il ruolo di chi muore resta segreto.'}
            </p>
          </div>
          <button class="btn primary block" onClick={() => aggiorna((q) => dopoMorti(q, q.mortiAlba, 'giorno'))}>
            Avanti
          </button>
          {tabella}
        </div>
      );
    }

    if (p.fase === 'giorno') {
      const voto = p.scelte.lupi;
      return (
        <div>
          {header}
          <div class="card soft">
            <Leggi>Il villaggio discute: chi sono i lupi? Alla fine si vota chi eliminare.</Leggi>
            {vivoConRuolo(p, 'sindaco') && (
              <p class="muted small" style="margin:0">
                Solo per te: {nome(p.ruoli.findIndex((r, i) => r === 'sindaco' && p.vivi[i]))} è il Sindaco. Se si rivela, il suo voto vale doppio.
              </p>
            )}
          </div>
          <Timer secondiIniziali={180} />
          <div class="card">
            <h3>Votazione</h3>
            <p class="muted small" style="margin:0">Chi ha ricevuto più voti?</p>
            <Scelta p={p} valore={voto} onScegli={(i) => aggiorna((q) => ((q.scelte.lupi = i), q))} nessuno="Nessuno, pareggio" />
            <button
              class="btn primary block"
              onClick={() =>
                aggiorna((q) => {
                  const v = q.scelte.lupi;
                  q.scelte = { ...SCELTE_VUOTE };
                  q.ultimoVotato = v;
                  if (v === null) {
                    q.diario.push(`Giorno ${q.notte}: nessuno eliminato`);
                    return dopoMorti(q, [], 'notte');
                  }
                  elimina(q, v, 'votato dal villaggio');
                  if (q.ruoli[v] === 'matto') {
                    q.vinceMatto = true;
                    q.fase = 'fine';
                    return q;
                  }
                  return dopoMorti(q, [v], 'notte');
                })
              }
            >
              {voto === null ? 'Nessuno eliminato, cala la notte' : `Elimina ${nome(voto)}`}
            </button>
          </div>
          {tabella}
        </div>
      );
    }

    // notte
    const passi = passiNotte(p);
    const passo = passi[Math.min(p.passo, passi.length - 1)];
    const s = p.scelte;
    const setS = (k: keyof Scelte, v: any) => aggiorna((q) => (((q.scelte as any)[k] = v), q));
    const iVeggente = indiceRuolo('veggente');
    const pronto =
      (passo !== 'guardia' || s.guardia !== null) && (passo !== 'lupi' || s.lupi !== null || (p.notte === 1 && !!p.primaNotteTranquilla)) && (passo !== 'veggente' || s.veggente !== null);

    const avanti = () => {
      if (passo !== 'fine') return aggiorna((q) => ((q.passo += 1), (q.annuncio = undefined), q));
      aggiorna((q) => {
        const morti: number[] = [];
        const vittima = q.scelte.lupi;
        if (vittima !== null && vittima !== q.scelte.guardia && !q.scelte.salva) morti.push(vittima);
        if (q.scelte.veleno !== null && !morti.includes(q.scelte.veleno)) morti.push(q.scelte.veleno);
        if (q.scelte.salva) q.pozioni.cura = false;
        if (q.scelte.veleno !== null) q.pozioni.veleno = false;
        q.guardiaPrec = q.scelte.guardia;
        morti.forEach((i) => elimina(q, i, i === vittima ? 'ucciso dai lupi' : 'avvelenato dalla strega'));
        if (morti.length === 0) q.diario.push(`Notte ${q.notte}: nessun morto`);
        q.mortiAlba = morti;
        q.ultimoVotato = null;
        q.fase = 'alba';
        q.scelte = { ...SCELTE_VUOTE };
        return q;
      });
    };

    let corpo;
    switch (passo) {
      case 'inizio':
        corpo = (
          <>
            <h2>Cala la notte</h2>
            {p.annuncio && <Leggi>Prima di dormire: {p.annuncio}</Leggi>}
            <Leggi>Tutti chiudono gli occhi.</Leggi>
            <p class="muted small">Aspetta che tutti abbiano gli occhi chiusi. Parla con calma e sempre con lo stesso tono.</p>
          </>
        );
        break;
      case 'guardia':
        corpo = (
          <>
            <h2>
              <Icon nome="scudo" /> Guardia
            </h2>
            <Leggi>Guardia, apri gli occhi. Chi vuoi proteggere questa notte?</Leggi>
            <Scelta p={p} valore={s.guardia} onScegli={(i) => setS('guardia', i)} escludi={(i) => i === p.guardiaPrec} />
            <Leggi>Guardia, chiudi gli occhi.</Leggi>
          </>
        );
        break;
      case 'lupi':
        corpo = (
          <>
            <h2>
              <Icon nome="zampa" /> Lupi
            </h2>
            {p.notte === 1 && p.primaNotteTranquilla ? (
              <Leggi>Lupi, aprite gli occhi e guardatevi: siete voi il branco. Stanotte non attaccate.</Leggi>
            ) : (
              <>
                <Leggi>
                  Lupi, aprite gli occhi.{p.notte === 1 && ' Guardatevi: siete voi il branco.'} Chi volete eliminare?
                </Leggi>
                <Scelta p={p} valore={s.lupi} onScegli={(i) => setS('lupi', i)} escludi={(i) => p.ruoli[i] === 'lupo'} />
              </>
            )}
            <Leggi>Lupi, chiudete gli occhi.</Leggi>
          </>
        );
        break;
      case 'veggente': {
        const r = s.veggente !== null ? p.ruoli[s.veggente] === 'lupo' : null;
        corpo = (
          <>
            <h2>
              <Icon nome="sfera" /> Veggente
            </h2>
            <Leggi>Veggente, apri gli occhi. Di chi vuoi conoscere la natura?</Leggi>
            <Scelta p={p} valore={s.veggente} onScegli={(i) => setS('veggente', i)} escludi={(i) => i === iVeggente} />
            {r !== null && (
              <div class="esito" style={`border-color:${r ? 'var(--danger)' : 'var(--ok)'}`}>
                {nome(s.veggente)} {r ? 'È UN LUPO' : 'NON è un lupo'}
                <span class="muted small">Rispondi col pollice: in su se è un lupo, in giù se no.</span>
              </div>
            )}
            <Leggi>Veggente, chiudi gli occhi.</Leggi>
          </>
        );
        break;
      }
      case 'strega':
        corpo = (
          <>
            <h2>
              <Icon nome="ampolla" /> Strega
            </h2>
            <Leggi>
              Strega, apri gli occhi. Questa notte i lupi hanno colpito lui o lei.
            </Leggi>
            <p class="muted small">Indica in silenzio {nome(s.lupi)}.</p>
            {p.pozioni.cura && s.lupi !== null && (
              <label class="row card soft" style="cursor:pointer;margin:10px 0">
                <input type="checkbox" checked={s.salva} onChange={() => setS('salva', !s.salva)} style="width:22px;height:22px" />
                <span class="grow">Usa la pozione della vita e salva {nome(s.lupi)}</span>
              </label>
            )}
            {p.pozioni.veleno ? (
              <>
                <p style="margin:10px 0 0">Vuoi usare il veleno?</p>
                <Scelta p={p} valore={s.veleno} onScegli={(i) => setS('veleno', i)} nessuno="No" />
              </>
            ) : (
              <p class="muted small">Il veleno è già stato usato.</p>
            )}
            <Leggi>Strega, chiudi gli occhi.</Leggi>
          </>
        );
        break;
      case 'medium': {
        const era = p.ultimoVotato !== null && p.ruoli[p.ultimoVotato] === 'lupo';
        corpo = (
          <>
            <h2>
              <Icon nome="fantasma" /> Medium
            </h2>
            <Leggi>Medium, apri gli occhi. Ecco cosa ti dicono gli spiriti su chi è stato eliminato oggi.</Leggi>
            <div class="esito" style={`border-color:${era ? 'var(--danger)' : 'var(--ok)'}`}>
              {nome(p.ultimoVotato)} {era ? 'ERA un lupo' : 'NON era un lupo'}
              <span class="muted small">Rispondi col pollice: in su se era un lupo, in giù se no.</span>
            </div>
            <Leggi>Medium, chiudi gli occhi.</Leggi>
          </>
        );
        break;
      }
      default:
        corpo = (
          <>
            <h2>La notte finisce</h2>
            <p class="muted">Riepilogo per te:</p>
            <ul style="margin:0 0 10px;padding-left:1.2em">
              <li>Lupi: {nome(s.lupi)}</li>
              {vivoConRuolo(p, 'guardia') && <li>Guardia: {nome(s.guardia)}</li>}
              {s.salva && <li>La strega salva la vittima</li>}
              {s.veleno !== null && <li>La strega avvelena {nome(s.veleno)}</li>}
            </ul>
          </>
        );
    }

    return (
      <div>
        {header}
        <p class="muted small" style="margin:0 0 8px">
          Passo {Math.min(p.passo, passi.length - 1) + 1} di {passi.length}
        </p>
        <div class="card">{corpo}</div>
        <div class="row">
          {p.passo > 0 && (
            <button class="btn" onClick={() => aggiorna((q) => ((q.passo -= 1), q))} aria-label="Passo precedente">
              <Icon nome="indietro" />
            </button>
          )}
          <button class="btn primary grow" disabled={!pronto} onClick={avanti}>
            {passo === 'fine' ? 'Sveglia il villaggio' : 'Avanti'}
          </button>
        </div>
        {tabella}
        <button
          class="btn danger block"
          style="margin-top:8px"
          onClick={() => confirm('Chiudere la partita e vedere tutti i ruoli?') && aggiorna((q) => ((q.fase = 'fine'), q))}
        >
          Chiudi la partita
        </button>
      </div>
    );
  }

  // ---------- impostazioni ----------
  return (
    <div>
      {partita && partita.fase !== 'fine' && (
        <div class="card" style="border-color:var(--accent)">
          <p style="margin:0 0 10px">
            C'è una partita in corso ({partita.fase === 'giorno' ? 'giorno' : 'notte'} {partita.notte}).
          </p>
          <button class="btn primary block" onClick={() => setSchermo('narratore')}>
            Riprendi come narratore
          </button>
        </div>
      )}

      <details class="regole">
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>Serve un narratore che non gioca: è chi tiene il telefono.</li>
          <li>Il telefono passa di mano e ognuno vede in segreto il proprio ruolo.</li>
          <li>Di notte tutti chiudono gli occhi e il narratore chiama i ruoli uno alla volta: l'app gli dice cosa leggere.</li>
          <li>Di giorno il villaggio discute e vota chi eliminare.</li>
          <li>Il villaggio vince se elimina tutti i lupi. I lupi vincono quando sono tanti quanti gli altri.</li>
        </ul>
      </details>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={5} />
      <p class="muted small" style="margin:-6px 0 14px">Non inserire il narratore: lui non riceve una carta.</p>

      <div class="card">
        <div class="row">
          <span class="grow">
            <strong>Lupi</strong>
            {n >= 5 && <span class="muted small"> (consigliati {lupiConsigliati(n)})</span>}
          </span>
          <div class="stepper">
            <button class="icon-btn" aria-label="Meno lupi" onClick={() => setNumLupi(Math.max(1, lupi - 1))}>
              <Icon nome="meno" />
            </button>
            <span class="val">{lupi}</span>
            <button class="icon-btn" aria-label="Più lupi" onClick={() => setNumLupi(Math.min(6, lupi + 1))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Ruoli speciali</h3>
        <ul class="list">
          {speciali.map((id) => {
            const r = ruoli[id];
            const on = attivi.includes(id);
            return (
              <li key={id} onClick={() => setAttivi(on ? attivi.filter((x) => x !== id) : [...attivi, id])} style="cursor:pointer">
                <Icon nome={r.icona} size={22} />
                <span class="grow">
                  <strong>{id === 'gemello' ? 'Gemelli (due carte)' : r.nome}</strong>
                  <br />
                  <span class="muted small">{r.descrizione}</span>
                </span>
                <span class={`spunta ${on ? 'on' : ''}`} role="checkbox" aria-checked={on} aria-label={r.nome}>
                  {on && <Icon nome="ok" size={18} />}
                </span>
              </li>
            );
          })}
        </ul>
        <p class="muted small" style="margin:12px 0 0">
          {popolani >= 0 ? `In più ci saranno ${popolani} ${popolani === 1 ? 'popolano' : 'popolani'}.` : 'Troppi ruoli per questo numero di giocatori.'}
        </p>
      </div>

      <div class="card stack">
        <label class="row" style="cursor:pointer">
          <input type="checkbox" checked={primaNotte} onChange={() => setPrimaNotte(!primaNotte)} style="width:22px;height:22px" />
          <span class="grow">Prima notte senza vittime: i lupi si riconoscono e basta</span>
        </label>
        <label class="row" style="cursor:pointer">
          <input type="checkbox" checked={rivela} onChange={() => setRivela(!rivela)} style="width:22px;height:22px" />
          <span class="grow">Quando qualcuno muore, il narratore rivela il suo ruolo</span>
        </label>
      </div>

      <button
        class="btn primary block"
        disabled={!valido}
        onClick={() => {
          setPartita(nuovaPartita(giocatori, lupi, attivi, primaNotte, rivela));
          setSchermo('carte');
        }}
      >
        <Icon nome="play" /> Distribuisci i ruoli
      </button>
      {n >= 5 && !valido && popolani >= 0 && <p class="muted small center">I lupi devono essere meno della metà dei giocatori.</p>}
    </div>
  );
}
