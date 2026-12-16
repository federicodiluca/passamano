import { useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import { ComponiSquadre, NomeSquadra, SQUADRE, TurnoATempo, turnoDi } from './Squadre';
import { mazzi } from '../data/mazzi';
import { aCaso, mescola, usePersistito, useSchermoAcceso, vibra, suona } from '../lib/util';

type Fase = 'setup' | 'scrivi' | 'round' | 'passa' | 'turno' | 'riepilogo' | 'fineRound' | 'fine';

const ROUND = [
  { nome: 'Descrivi', icona: 'domanda', regola: 'Descrivi la parola come vuoi, senza dirla e senza usare parti di essa.' },
  { nome: 'Una parola', icona: 'matita', regola: 'Puoi dire una parola sola. Le parole sono le stesse del primo round: la memoria aiuta.' },
  { nome: 'Mimo', icona: 'maschera2', regola: 'Niente parole né suoni: solo gesti. Sempre le stesse parole.' },
];

export default function TreRound() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [squadre, setSquadre] = usePersistito<string[][]>('treround:squadre', []);
  const [durata, setDurata] = usePersistito('treround:durata', 45);
  const [perTesta, setPerTesta] = usePersistito('treround:pertesta', 4);
  const [daMazzo, setDaMazzo] = usePersistito('treround:damazzo', false);
  const [fase, setFase] = useState<Fase>('setup');
  const [parole, setParole] = useState<string[]>([]);
  const [scrittore, setScrittore] = useState(0);
  const [bozza, setBozza] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [mazzo, setMazzo] = useState<string[]>([]);
  const [turno, setTurno] = useState(0);
  const [punti, setPunti] = useState<number[][]>([[], [], []]);
  const [presiNelTurno, setPresiNelTurno] = useState<string[]>([]);
  useSchermoAcceso(fase !== 'setup');

  const chi = turnoDi(squadre, turno);
  const suggerimenti = () => [...new Set(mazzi.filter((m) => ['personaggi', 'storici', 'animali', 'mestieri'].includes(m.id)).flatMap((m) => m.parole))];
  const totale = (s: number) => punti.reduce((a, r) => a + (r[s] ?? 0), 0);

  const avviaPartita = () => {
    setRound(0);
    setTurno(0);
    setPunti([[], [], []]);
    if (daMazzo) {
      setParole(mescola(suggerimenti()).slice(0, giocatori.length * perTesta));
      setFase('round');
    } else {
      setParole([]);
      setScrittore(0);
      setBozza(Array(perTesta).fill(''));
      setFase('scrivi');
    }
  };

  const iniziaRound = () => {
    setMazzo(mescola(parole));
    setFase('passa');
  };

  const azione = (id: string) => {
    const carta = mazzo[0];
    if (!carta) return;
    if (id === 'ok') {
      vibra(50);
      suona([784, 1046], 0.08);
      setPresiNelTurno([...presiNelTurno, carta]);
      setPunti((p) => {
        const n = p.map((r) => [...r]);
        n[round][chi.squadra] = (n[round][chi.squadra] ?? 0) + 1;
        return n;
      });
      setMazzo(mazzo.slice(1));
    } else {
      suona([330], 0.08);
      setMazzo(mazzo.length > 1 ? [...mazzo.slice(1), carta] : mazzo);
    }
  };

  const fineTurno = () => {
    if (fase !== 'turno') return;
    setFase(mazzo.length === 0 ? 'fineRound' : 'riepilogo');
  };

  // ---------- scrittura delle parole ----------
  if (fase === 'scrivi') {
    const nome = giocatori[scrittore];
    const pronto = bozza.every((b) => b.trim());
    return (
      <div>
        <p class="muted center" style="margin:0">
          {scrittore + 1} di {giocatori.length} · gli altri non guardano
        </p>
        <div class="pass" style="min-height:auto;padding:14px 0">
          <p style="margin:0">Tocca a</p>
          <div class="nome">{nome}</div>
        </div>
        <div class="card">
          <p class="small muted" style="margin-top:0">
            Scrivi {perTesta} nomi: personaggi famosi, persone che conoscete tutti, animali o cose. Devono poter essere
            descritti, detti con una parola e mimati.
          </p>
          {bozza.map((b, i) => (
            <div class="row" style="margin-bottom:8px">
              <input
                type="text"
                class="grow"
                value={b}
                maxLength={40}
                autoComplete="off"
                placeholder={`Parola ${i + 1}`}
                onInput={(e) => setBozza(bozza.map((x, j) => (j === i ? (e.target as HTMLInputElement).value : x)))}
              />
              <button class="icon-btn" aria-label="Suggerisci" onClick={() => setBozza(bozza.map((x, j) => (j === i ? aCaso(suggerimenti()) : x)))}>
                <Icon nome="dado" size={18} />
              </button>
            </div>
          ))}
        </div>
        <button
          class="btn primary block"
          disabled={!pronto}
          onClick={() => {
            const tutte = [...parole, ...bozza.map((b) => b.trim())];
            setParole(tutte);
            setBozza(Array(perTesta).fill(''));
            if (scrittore + 1 >= giocatori.length) setFase('round');
            else setScrittore(scrittore + 1);
          }}
        >
          <Icon nome="occhioChiuso" /> Fatto, passa al prossimo
        </button>
      </div>
    );
  }

  // ---------- introduzione del round ----------
  if (fase === 'round') {
    const r = ROUND[round];
    return (
      <div class="pass">
        <p class="sezione-titolo" style="margin:0">
          Round {round + 1} di 3 · {parole.length} parole
        </p>
        <Icon nome={r.icona} size={56} />
        <div class="nome">{r.nome}</div>
        <p>{r.regola}</p>
        <button class="btn primary block" onClick={iniziaRound}>
          <Icon nome="play" /> Inizia il round
        </button>
      </div>
    );
  }

  if (fase === 'passa') {
    return (
      <div class="pass">
        <p class="muted" style="margin:0">
          Round {round + 1}: {ROUND[round].nome} · restano {mazzo.length} parole
        </p>
        <p style="margin:0">
          Tocca a <NomeSquadra i={chi.squadra} />, passa il telefono a
        </p>
        <div class="nome">{chi.giocatore}</div>
        <p class="muted small">Fai indovinare alla tua squadra più parole che puoi in {durata} secondi.</p>
        <button
          class="btn primary block"
          onClick={() => {
            setPresiNelTurno([]);
            setFase('turno');
          }}
        >
          <Icon nome="play" /> Via
        </button>
      </div>
    );
  }

  if (fase === 'turno') {
    return (
      <TurnoATempo
        durata={durata}
        finito={mazzo.length === 0}
        onFine={fineTurno}
        intestazione={
          <span>
            <NomeSquadra i={chi.squadra} /> · {ROUND[round].nome}
          </span>
        }
        carta={<div class="parola-turno">{mazzo[0] ?? ''}</div>}
        azioni={[
          { id: 'passo', etichetta: 'Passo', icona: 'mescola' },
          { id: 'ok', etichetta: 'Presa!', icona: 'ok', stile: 'background:var(--ok);color:#0d2a1c;border-color:transparent' },
        ]}
        onAzione={azione}
      />
    );
  }

  const Classifica = () => (
    <div class="card soft">
      <h3>
        <Icon nome="trofeo" size={20} /> Punteggio
      </h3>
      <ul class="list">
        {squadre
          .map((_, i) => i)
          .sort((a, b) => totale(b) - totale(a))
          .map((i) => (
            <li>
              <span class="grow">
                <NomeSquadra i={i} />
              </span>
              <span class="muted small">{[0, 1, 2].map((r) => punti[r][i] ?? 0).join(' + ')}</span>
              <strong>{totale(i)}</strong>
            </li>
          ))}
      </ul>
    </div>
  );

  if (fase === 'riepilogo' || fase === 'fineRound') {
    const ultimoRound = round === 2;
    return (
      <div>
        <div class="reveal-card" style={`margin-bottom:14px;border-color:${SQUADRE[chi.squadra].colore}`}>
          <p class="muted" style="margin:0">{chi.giocatore} ha fatto indovinare</p>
          <div class="big">{presiNelTurno.length}</div>
          {presiNelTurno.length > 0 && <p class="small muted" style="margin:0">{presiNelTurno.join(' · ')}</p>}
        </div>
        {fase === 'fineRound' && (
          <div class="card center" style="border-color:var(--accent)">
            <strong>Parole finite: round {round + 1} chiuso!</strong>
          </div>
        )}
        <Classifica />
        <button
          class="btn primary block"
          onClick={() => {
            setTurno(turno + 1);
            if (fase === 'riepilogo') setFase('passa');
            else if (ultimoRound) setFase('fine');
            else {
              setRound(round + 1);
              setFase('round');
            }
          }}
        >
          {fase === 'riepilogo' ? 'Prossimo turno' : ultimoRound ? 'Risultato finale' : `Round ${round + 2}`}
        </button>
      </div>
    );
  }

  if (fase === 'fine') {
    const vincitore = squadre.map((_, i) => i).sort((a, b) => totale(b) - totale(a))[0];
    return (
      <div>
        <div class="reveal-card" style={`margin-bottom:14px;border-color:${SQUADRE[vincitore].colore}`}>
          <Icon nome="trofeo" size={48} />
          <p class="muted" style="margin:6px 0 0">Vincono i</p>
          <div class="big" style={`color:${SQUADRE[vincitore].colore}`}>{SQUADRE[vincitore].nome}</div>
        </div>
        <Classifica />
        <div class="stack">
          <button class="btn primary block" onClick={avviaPartita}>
            <Icon nome="rigioca" /> Nuova partita
          </button>
          <button class="btn ghost block" onClick={() => setFase('setup')}>
            Cambia impostazioni
          </button>
        </div>
      </div>
    );
  }

  // ---------- impostazioni ----------
  return (
    <div>
      <details class="regole">
        <summary>
          <Icon nome="libro" /> Come si gioca
        </summary>
        <ul>
          <li>Ognuno scrive di nascosto qualche nome: personaggi, persone note a tutti, cose. Finiscono tutti nello stesso mazzo.</li>
          <li>A turno, un giocatore fa indovinare alla sua squadra più parole che può prima che scada il tempo.</li>
          <li>Round 1: descrivi liberamente. Round 2: una parola sola. Round 3: solo mimo.</li>
          <li>Le parole sono sempre le stesse: nei round successivi conta ricordarsi cosa è uscito.</li>
        </ul>
      </details>

      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={4} />
      <ComponiSquadre giocatori={giocatori} squadre={squadre} setSquadre={setSquadre} />

      <div class="card">
        <div class="chips" style="margin-bottom:14px">
          <button class="chip" aria-pressed={!daMazzo} onClick={() => setDaMazzo(false)}>
            <Icon nome="matita" size={16} /> Le scriviamo noi
          </button>
          <button class="chip" aria-pressed={daMazzo} onClick={() => setDaMazzo(true)}>
            <Icon nome="dado" size={16} /> Dal mazzo
          </button>
        </div>
        <div class="row" style="margin-bottom:12px">
          <span class="grow">
            <strong>Parole a testa</strong>
          </span>
          <div class="stepper">
            <button class="icon-btn" aria-label="Meno parole" onClick={() => setPerTesta(Math.max(2, perTesta - 1))}>
              <Icon nome="meno" />
            </button>
            <span class="val">{perTesta}</span>
            <button class="icon-btn" aria-label="Più parole" onClick={() => setPerTesta(Math.min(8, perTesta + 1))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
        <div class="row">
          <span class="grow">
            <strong>Secondi per turno</strong>
          </span>
          <div class="stepper">
            <button class="icon-btn" aria-label="Meno tempo" onClick={() => setDurata(Math.max(20, durata - 5))}>
              <Icon nome="meno" />
            </button>
            <span class="val">{durata}</span>
            <button class="icon-btn" aria-label="Più tempo" onClick={() => setDurata(Math.min(120, durata + 5))}>
              <Icon nome="piu" />
            </button>
          </div>
        </div>
      </div>

      <button class="btn primary block" disabled={giocatori.length < 4 || squadre.length < 2} onClick={avviaPartita}>
        <Icon nome="play" /> Inizia
      </button>
    </div>
  );
}
