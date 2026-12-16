import { useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import { ComponiSquadre, NomeSquadra, SQUADRE, TurnoATempo, turnoDi } from './Squadre';
import { carte, type Carta } from '../data/vietate';
import { mescola, usePersistito, useSchermoAcceso, vibra, suona, leggi, scrivi } from '../lib/util';

type Fase = 'setup' | 'passa' | 'turno' | 'riepilogo' | 'fine';
type Esito = { carta: Carta; esito: 'ok' | 'bip' | 'passo' };

export default function ParoleVietate() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [squadre, setSquadre] = usePersistito<string[][]>('vietate:squadre', []);
  const [durata, setDurata] = usePersistito('vietate:durata', 60);
  const [giri, setGiri] = usePersistito('vietate:giri', 3);
  const [maxPassi, setMaxPassi] = usePersistito('vietate:passi', 3);
  const [fase, setFase] = useState<Fase>('setup');
  const [mazzo, setMazzo] = useState<Carta[]>([]);
  const [turno, setTurno] = useState(0);
  const [punti, setPunti] = useState<number[]>([0, 0, 0]);
  const [esiti, setEsiti] = useState<Esito[]>([]);
  useSchermoAcceso(fase !== 'setup');

  const chi = turnoDi(squadre, turno);
  const turniTotali = giri * Math.max(1, squadre.flat().length);
  const passiUsati = esiti.filter((e) => e.esito === 'passo').length;
  const guardiano = squadre.length ? squadre[(chi.squadra + 1) % squadre.length] : [];

  const nuovoMazzo = () => {
    const usate = leggi<string[]>('vietate:usate', []);
    let pool = carte.filter((c) => !usate.includes(c.parola));
    if (pool.length < 25) {
      pool = carte;
      scrivi('vietate:usate', []);
    }
    return mescola(pool);
  };

  const avvia = () => {
    setMazzo(nuovoMazzo());
    setTurno(0);
    setPunti([0, 0, 0]);
    setFase('passa');
  };

  const azione = (id: string) => {
    const c = mazzo[0];
    if (!c) return;
    if (id === 'passo' && passiUsati >= maxPassi) return;
    const delta = id === 'ok' ? 1 : id === 'bip' ? -1 : 0;
    if (delta) setPunti((p) => p.map((v, i) => (i === chi.squadra ? v + delta : v)));
    if (id === 'ok') (vibra(50), suona([784, 1046], 0.08));
    if (id === 'bip') (vibra([80, 40, 80]), suona([220, 180], 0.12));
    setEsiti([...esiti, { carta: c, esito: id as Esito['esito'] }]);
    scrivi('vietate:usate', [...leggi<string[]>('vietate:usate', []), c.parola].slice(-200));
    setMazzo(mazzo.length > 1 ? mazzo.slice(1) : nuovoMazzo());
  };

  const Punteggio = () => (
    <div class="card soft">
      <ul class="list">
        {squadre.map((_, i) => (
          <li>
            <span class="grow">
              <NomeSquadra i={i} />
            </span>
            <strong>{punti[i]}</strong>
          </li>
        ))}
      </ul>
    </div>
  );

  if (fase === 'passa') {
    return (
      <div class="pass">
        <p class="muted" style="margin:0">
          Turno {turno + 1} di {turniTotali}
        </p>
        <p style="margin:0">
          Tocca a <NomeSquadra i={chi.squadra} />, passa il telefono a
        </p>
        <div class="nome">{chi.giocatore}</div>
        <p class="muted small">
          Un giocatore dell'altra squadra ({guardiano.join(', ')}) si mette accanto a te e controlla lo schermo: se dici una
          parola vietata, preme "Bip".
        </p>
        <button class="btn primary block" onClick={() => (setEsiti([]), setFase('turno'))}>
          <Icon nome="play" /> Via
        </button>
      </div>
    );
  }

  if (fase === 'turno') {
    const c = mazzo[0];
    return (
      <TurnoATempo
        durata={durata}
        onFine={() => fase === 'turno' && setFase('riepilogo')}
        intestazione={
          <span>
            <NomeSquadra i={chi.squadra} /> · {punti[chi.squadra]} punti
          </span>
        }
        carta={
          c && (
            <div class="carta-vietata">
              <div class="parola-turno">{c.parola}</div>
              <ul>
                {c.vietate.map((v) => (
                  <li>{v}</li>
                ))}
              </ul>
            </div>
          )
        }
        azioni={[
          { id: 'bip', etichetta: 'Bip', icona: 'chiudi', stile: 'background:var(--danger);color:#2a0b0b;border-color:transparent' },
          { id: 'passo', etichetta: `Passo ${Math.max(0, maxPassi - passiUsati)}`, icona: 'mescola', stile: passiUsati >= maxPassi ? 'opacity:.4' : '' },
          { id: 'ok', etichetta: 'Presa!', icona: 'ok', stile: 'background:var(--ok);color:#0d2a1c;border-color:transparent' },
        ]}
        onAzione={azione}
      />
    );
  }

  if (fase === 'riepilogo') {
    const prese = esiti.filter((e) => e.esito === 'ok').length;
    const bip = esiti.filter((e) => e.esito === 'bip').length;
    const ultimo = turno + 1 >= turniTotali;
    return (
      <div>
        <div class="reveal-card" style={`margin-bottom:14px;border-color:${SQUADRE[chi.squadra].colore}`}>
          <p class="muted" style="margin:0">{chi.giocatore}</p>
          <div class="big">
            {prese - bip >= 0 ? '+' : ''}
            {prese - bip} punti
          </div>
          <p class="small muted" style="margin:0">
            {prese} prese · {bip} bip
          </p>
        </div>
        {esiti.length > 0 && (
          <div class="card">
            <ul class="list">
              {esiti.map((e) => (
                <li style={e.esito === 'passo' ? 'opacity:.55' : ''}>
                  <span class="grow">{e.carta.parola}</span>
                  <Icon nome={e.esito === 'ok' ? 'ok' : e.esito === 'bip' ? 'chiudi' : 'mescola'} size={18} />
                </li>
              ))}
            </ul>
          </div>
        )}
        <Punteggio />
        <button class="btn primary block" onClick={() => (ultimo ? setFase('fine') : (setTurno(turno + 1), setFase('passa')))}>
          {ultimo ? 'Risultato finale' : 'Prossimo turno'}
        </button>
      </div>
    );
  }

  if (fase === 'fine') {
    const ordine = squadre.map((_, i) => i).sort((a, b) => punti[b] - punti[a]);
    const pari = squadre.length > 1 && punti[ordine[0]] === punti[ordine[1]];
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          <Icon nome="trofeo" size={48} />
          {pari ? (
            <div class="big">Pareggio!</div>
          ) : (
            <>
              <p class="muted" style="margin:6px 0 0">Vincono i</p>
              <div class="big" style={`color:${SQUADRE[ordine[0]].colore}`}>{SQUADRE[ordine[0]].nome}</div>
            </>
          )}
        </div>
        <Punteggio />
        <div class="stack">
          <button class="btn primary block" onClick={avvia}>
            <Icon nome="rigioca" /> Nuova partita
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
            Cambia impostazioni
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
          <li>A turno, un giocatore fa indovinare alla sua squadra la parola in alto, senza dirla.</li>
          <li>Non può dire nemmeno le cinque parole scritte sotto. Un avversario controlla lo schermo e preme "Bip".</li>
          <li>Ogni parola indovinata vale +1, ogni bip -1. I passi per turno sono limitati.</li>
        </ul>
      </details>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={4} />
      <ComponiSquadre giocatori={giocatori} squadre={squadre} setSquadre={setSquadre} />

      <div class="card stack">
        {[
          { nome: 'Secondi per turno', val: durata, set: setDurata, min: 30, max: 120, passo: 10 },
          { nome: 'Giri (ognuno parla)', val: giri, set: setGiri, min: 1, max: 5, passo: 1 },
          { nome: 'Passi per turno', val: maxPassi, set: setMaxPassi, min: 0, max: 5, passo: 1 },
        ].map((o) => (
          <div class="row">
            <span class="grow">
              <strong>{o.nome}</strong>
            </span>
            <div class="stepper">
              <button class="icon-btn" aria-label={`Meno: ${o.nome}`} onClick={() => o.set(Math.max(o.min, o.val - o.passo))}>
                <Icon nome="meno" />
              </button>
              <span class="val">{o.val}</span>
              <button class="icon-btn" aria-label={`Più: ${o.nome}`} onClick={() => o.set(Math.min(o.max, o.val + o.passo))}>
                <Icon nome="piu" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button class="btn primary block" disabled={giocatori.length < 4 || squadre.length < 2} onClick={avvia}>
        <Icon nome="play" /> Inizia
      </button>
    </div>
  );
}
