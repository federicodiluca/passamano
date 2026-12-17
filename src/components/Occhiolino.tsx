import { useState } from 'preact/hooks';
import Icon from './Icon';
import Giocatori from './Giocatori';
import PassaTelefono from './PassaTelefono';
import { mescola, usePersistito, useSchermoAcceso } from '../lib/util';

type Fase = 'setup' | 'carte' | 'gioco' | 'fine';

export default function Occhiolino() {
  const [giocatori, setGiocatori] = usePersistito<string[]>('giocatori', []);
  const [conDetective, setConDetective] = usePersistito('occhiolino:detective', true);
  const [fase, setFase] = useState<Fase>('setup');
  const [assassino, setAssassino] = useState(0);
  const [detective, setDetective] = useState<number | null>(null);
  useSchermoAcceso(fase === 'carte');

  const n = giocatori.length;
  const avvia = () => {
    const [a, d] = mescola([...Array(n).keys()]);
    setAssassino(a);
    setDetective(conDetective ? d : null);
    setFase('carte');
  };

  if (fase === 'carte') {
    return (
      <PassaTelefono
        giocatori={giocatori}
        testoFine="Ruoli distribuiti. Posate il telefono e guardatevi negli occhi."
        onFine={() => setFase('gioco')}
        contenuto={(i) =>
          i === assassino ? (
            <>
              <Icon nome="occhiolino" size={56} />
              <div class="big" style="color:var(--danger)">Assassino</div>
              <p class="muted" style="margin:0">Elimini le persone facendo l'occhiolino, senza farti vedere da nessun altro.</p>
            </>
          ) : i === detective ? (
            <>
              <Icon nome="impronta" size={56} />
              <div class="big" style="color:var(--lupi)">Detective</div>
              <p class="muted" style="margin:0">Dillo a tutti: sei il detective. Devi scoprire chi fa l'occhiolino. Hai due tentativi.</p>
            </>
          ) : (
            <>
              <Icon nome="persona" size={56} />
              <div class="big">Cittadino</div>
              <p class="muted" style="margin:0">Se l'assassino ti fa l'occhiolino, aspetta qualche secondo e poi muori nel modo più teatrale che puoi.</p>
            </>
          )
        }
      />
    );
  }

  if (fase === 'gioco') {
    return (
      <div class="pass">
        <Icon nome="occhiolino" size={72} class="accent" />
        <h2>Si gioca!</h2>
        <ul style="text-align:left;margin:0;padding-left:1.2em" class="muted">
          <li>Parlate, guardatevi negli occhi, fate finta di niente.</li>
          <li>Chi riceve l'occhiolino conta fino a cinque e poi "muore".</li>
          {detective !== null && <li>{giocatori[detective]} è il detective: può accusare due volte.</li>}
          <li>Se qualcuno vede l'assassino fare l'occhiolino, può accusarlo.</li>
        </ul>
        <button class="btn primary block" onClick={() => setFase('fine')}>
          <Icon nome="occhio" /> Rivela l'assassino
        </button>
      </div>
    );
  }

  if (fase === 'fine') {
    return (
      <div>
        <div class="reveal-card" style="margin-bottom:14px">
          <Icon nome="occhiolino" size={48} />
          <p class="muted" style="margin:6px 0 0">L'assassino era</p>
          <div class="big" style="color:var(--danger)">{giocatori[assassino]}</div>
        </div>
        <div class="stack">
          <button class="btn primary block" onClick={avvia}>
            <Icon nome="rigioca" /> Altra partita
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
          <li>Il telefono passa di mano e assegna in segreto l'assassino (e, se volete, un detective che si dichiara).</li>
          <li>Poi si posa il telefono e si chiacchiera guardandosi negli occhi.</li>
          <li>L'assassino elimina le persone facendo l'occhiolino. Chi lo riceve aspetta qualche secondo e "muore".</li>
          <li>Vince l'assassino se elimina tutti prima di essere scoperto.</li>
        </ul>
      </details>
      <Giocatori giocatori={giocatori} onChange={setGiocatori} minimo={5} />
      <div class="card">
        <label class="row" style="cursor:pointer">
          <input type="checkbox" checked={conDetective} onChange={() => setConDetective(!conDetective)} style="width:22px;height:22px" />
          <span class="grow">Con il detective</span>
        </label>
      </div>
      <button class="btn primary block" disabled={n < 5} onClick={avvia}>
        <Icon nome="play" /> Distribuisci i ruoli
      </button>
    </div>
  );
}
