import { useEffect, useState } from 'preact/hooks';
import Icon from './Icon';
import qrcode from 'qrcode-generator';
import { leggi } from '../lib/util';
import { raccogli, codifica, decodifica, importa, type Pacchetto } from '../lib/trasferimento';
import { tuttiIMazzi } from '../lib/mazzoPersonale';

const PREFISSO = 'passamano:';

type Gruppo = {
  id: string;
  nome: string;
  icona: string;
  colore: string;
  descrizione: string;
  chiavi: string[];
  conta?: () => string;
};

const lunghezza = (k: string) => leggi<unknown[]>(k, []).length;
const conteggio = (k: string, uno: string, tanti: string) => {
  const n = lunghezza(k);
  return `${n} ${n === 1 ? uno : tanti}`;
};

const GRUPPI: Gruppo[] = [
  {
    id: 'giocatori',
    nome: 'Giocatori',
    icona: 'persone',
    colore: 'var(--accent)',
    descrizione: 'I nomi inseriti e i gruppi salvati, condivisi da tutti i giochi.',
    chiavi: ['giocatori', 'gruppi'],
    conta: () => conteggio('giocatori', 'nome', 'nomi'),
  },
  {
    id: 'mazzo',
    nome: 'Carte personalizzate',
    icona: 'matita',
    colore: '#f3eee6',
    descrizione: 'Le carte aggiunte da voi e quelle tolte, in tutti i giochi di carte.',
    chiavi: [], // tutte le chiavi che iniziano con "mazzo:"
    conta: () => {
      const m = Object.values(tuttiIMazzi());
      const a = m.reduce((t, p) => t + p.aggiunte.length, 0);
      const t = m.reduce((t, p) => t + p.tolte.length, 0);
      return `${a} ${a === 1 ? 'carta aggiunta' : 'carte aggiunte'}, ${t} ${t === 1 ? 'tolta' : 'tolte'}`;
    },
  },
  {
    id: 'storie',
    nome: "Cos'è successo?",
    icona: 'storie',
    colore: '#b993ff',
    descrizione: 'Le spunte delle storie giocate e i filtri.',
    chiavi: ['storie:giocate', 'storie:livelli', 'storie:temi', 'storie:tema', 'storie:nascondi'],
    conta: () => conteggio('storie:giocate', 'storia spuntata', 'storie spuntate'),
  },
  {
    id: 'impostore',
    nome: 'Impostore',
    icona: 'maschera',
    colore: '#ff7a6b',
    descrizione: 'Le parole già uscite (per non ripeterle) e le impostazioni.',
    chiavi: ['impostore:usate', 'impostore:categorie', 'impostore:numero', 'impostore:undercover', 'impostore:indizio', 'impostore:nemiciIniziano', 'impostore:diciRuolo'],
    conta: () => conteggio('impostore:usate', 'parola già uscita', 'parole già uscite'),
  },
  {
    id: 'lupi',
    nome: 'Lupi',
    icona: 'luna',
    colore: '#7cc6ff',
    descrizione: 'La partita in corso e i ruoli scelti.',
    chiavi: ['lupi:partita', 'lupi:numero', 'lupi:speciali'],
    conta: () => (leggi('lupi:partita', null) ? 'una partita salvata' : 'nessuna partita salvata'),
  },
  {
    id: 'congiura',
    nome: 'La congiura',
    icona: 'pugnale',
    colore: '#e0b354',
    descrizione: 'La partita in corso, ambientazione e varianti.',
    chiavi: [],
    conta: () => (leggi('congiura:partita', null) ? 'una partita salvata' : 'impostazioni salvate'),
  },
  {
    id: 'chisono',
    nome: 'Chi sono?',
    icona: 'fronte',
    colore: '#ffd166',
    descrizione: 'Le parole già uscite, i mazzi scelti e le impostazioni.',
    chiavi: ['chisono:usate', 'chisono:mazzi', 'chisono:durata', 'chisono:modalita', 'chisono:limite'],
    conta: () => conteggio('chisono:usate', 'parola già uscita', 'parole già uscite'),
  },
  {
    id: 'categorie',
    nome: 'Nomi, cose, città',
    icona: 'lettera',
    colore: '#6fd6a2',
    descrizione: 'Lettere uscite, punteggi, partite e fogli risposte.',
    chiavi: [], // tutte le chiavi che iniziano con "categorie:"
    conta: () => {
      const n = Object.keys(leggi<Record<string, number>>('categorie:punti', {})).length;
      return n ? `punteggi di ${n} giocatori` : 'nessun punteggio';
    },
  },
  {
    id: 'vietate',
    nome: 'Acqua in bocca',
    icona: 'vietato',
    colore: '#ff6b8a',
    descrizione: 'Squadre, carte già uscite e impostazioni.',
    chiavi: [],
    conta: () => conteggio('vietate:usate', 'carta già uscita', 'carte già uscite'),
  },
  {
    id: 'treround',
    nome: 'Tre round',
    icona: 'carte',
    colore: '#c9a7ff',
    descrizione: 'Squadre e impostazioni.',
    chiavi: [],
    conta: () => 'impostazioni salvate',
  },
  {
    id: 'onda',
    nome: 'Sulla stessa onda',
    icona: 'onda',
    colore: '#ff9f6b',
    descrizione: 'Scale già uscite e numero di giri.',
    chiavi: [],
    conta: () => conteggio('onda:usate', 'scala già uscita', 'scale già uscite'),
  },
  {
    id: 'bomba', nome: 'La bomba', icona: 'bomba', colore: '#ff8f5a', descrizione: 'Impostazioni.', chiavi: [], conta: () => 'impostazioni salvate',
  },
  {
    id: 'spia', nome: 'La spia', icona: 'spia', colore: '#9fb4ff', descrizione: 'Luoghi già usciti e impostazioni.', chiavi: [],
    conta: () => conteggio('spia:usati', 'luogo già uscito', 'luoghi già usciti'),
  },
  {
    id: 'occhiolino', nome: 'Occhiolino assassino', icona: 'occhiolino', colore: '#ff6b8a', descrizione: 'Impostazioni.', chiavi: [], conta: () => 'impostazioni salvate',
  },
  {
    id: 'probabile', nome: 'Chi è più probabile che', icona: 'indicare', colore: '#ffd166', descrizione: 'Impostazioni.', chiavi: [], conta: () => 'impostazioni salvate',
  },
  {
    id: 'scarabocchio', nome: 'Scarabocchio', icona: 'pennello', colore: '#6fd6a2', descrizione: 'Mazzi scelti e tempo.', chiavi: [], conta: () => 'impostazioni salvate',
  },
  {
    id: 'venditore', nome: 'Il venditore', icona: 'valigetta', colore: '#ff9f6b', descrizione: 'Partita in corso, punti e impostazioni.', chiavi: [],
    conta: () => (leggi('venditore:partita', null) ? 'una partita in corso' : 'impostazioni salvate'),
  },
  {
    id: 'superpoteri', nome: 'Superpoteri inutili', icona: 'scintilla', colore: '#9fb4ff', descrizione: 'Partita in corso, punti e impostazioni.', chiavi: [],
    conta: () => (leggi('superpoteri:partita', null) ? 'una partita in corso' : 'impostazioni salvate'),
  },
  {
    id: 'scuse', nome: 'Scuse pessime', icona: 'risata', colore: '#ff6b8a', descrizione: 'Partita in corso, punti e impostazioni.', chiavi: [],
    conta: () => (leggi('scuse:partita', null) ? 'una partita in corso' : 'impostazioni salvate'),
  },
  {
    id: 'titoli', nome: 'Titoli di giornale', icona: 'foglio', colore: '#f3eee6', descrizione: 'Partita in corso, punti e impostazioni.', chiavi: [],
    conta: () => (leggi('titoli:partita', null) ? 'una partita in corso' : 'impostazioni salvate'),
  },
  {
    id: 'parolone', nome: 'Parolone', icona: 'libro', colore: '#b993ff', descrizione: 'Partita in corso, punti e impostazioni.', chiavi: [],
    conta: () => (leggi('parolone:partita', null) ? 'una partita in corso' : 'impostazioni salvate'),
  },
  {
    id: 'carte', nome: 'Completa la frase', icona: 'ventaglio', colore: '#f3eee6', descrizione: 'La partita in corso (mano e punti) e le impostazioni.', chiavi: [],
    conta: () => (leggi('carte:partita', null) ? 'una partita in corso' : 'impostazioni salvate'),
  },
];

function chiaviDi(g: Gruppo): string[] {
  const tutte: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(PREFISSO)) tutte.push(k.slice(PREFISSO.length));
    }
  } catch {}
  return tutte.filter((k) => g.chiavi.includes(k) || k.startsWith(g.id + ':'));
}

function Trasferisci({ onImportato }: { onImportato: () => void }) {
  const [cosa, setCosa] = useState({ giocatori: true, gruppi: true, storie: true, carte: true });
  const [link, setLink] = useState('');
  const [arrivo, setArrivo] = useState<Pacchetto | null>(null);

  useEffect(() => {
    const t = new URLSearchParams(location.search).get('importa');
    if (t) decodifica(t).then((p) => p && setArrivo(p));
  }, []);

  const prepara = async () => {
    const codice = await codifica(raccogli(cosa));
    setLink(`${location.origin}/dati?importa=${codice}`);
  };

  const qr = (() => {
    if (!link || link.length > 1800) return '';
    const q = qrcode(0, 'L');
    q.addData(link);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  })();

  if (arrivo) {
    const parti = [
      arrivo.g?.length ? `${arrivo.g.length} ${arrivo.g.length === 1 ? 'giocatore' : 'giocatori'}` : '',
      arrivo.gr && Object.keys(arrivo.gr).length ? `${Object.keys(arrivo.gr).length} ${Object.keys(arrivo.gr).length === 1 ? 'gruppo' : 'gruppi'}` : '',
      arrivo.s?.length ? `${arrivo.s.length} ${arrivo.s.length === 1 ? 'storia giocata' : 'storie giocate'}` : '',
      arrivo.m && Object.keys(arrivo.m).length ? 'carte personalizzate' : '',
    ].filter(Boolean);
    return (
      <div class="card" style="border-color:var(--accent)">
        <h3>
          <Icon nome="collegamento" size={20} /> Dati da un altro telefono
        </h3>
        <p>Contiene: {parti.join(', ') || 'niente'}.</p>
        <p class="muted small">I giocatori sostituiscono quelli di questo telefono; gruppi, storie giocate e carte personalizzate si aggiungono.</p>
        <div class="row">
          <button
            class="btn primary grow"
            onClick={() => {
              importa(arrivo);
              setArrivo(null);
              history.replaceState(null, '', '/dati');
              onImportato();
            }}
          >
            Importa
          </button>
          <button class="btn" onClick={() => (setArrivo(null), history.replaceState(null, '', '/dati'))}>
            No
          </button>
        </div>
      </div>
    );
  }

  return (
    <details class="regole">
      <summary>
        <Icon nome="qr" /> Passa i dati a un altro telefono
      </summary>
      <div class="chips" style="margin-bottom:12px">
        {(
          [
            ['giocatori', 'Giocatori'],
            ['gruppi', 'Gruppi'],
            ['storie', 'Storie giocate'],
            ['carte', 'Carte personalizzate'],
          ] as const
        ).map(([k, nome]) => (
          <button class="chip" aria-pressed={cosa[k]} onClick={() => (setCosa({ ...cosa, [k]: !cosa[k] }), setLink(''))}>
            {nome}
          </button>
        ))}
      </div>
      {!link ? (
        <button class="btn block" style="margin-bottom:12px" onClick={prepara}>
          <Icon nome="qr" /> Crea il codice
        </button>
      ) : (
        <div class="center" style="margin-bottom:12px">
          {qr ? (
            <>
              <div class="qr" dangerouslySetInnerHTML={{ __html: qr }} />
              <p class="muted small">Inquadralo con la fotocamera dell'altro telefono.</p>
            </>
          ) : (
            <p class="muted small">Troppi dati per un QR: usa il link.</p>
          )}
          <button
            class="chip"
            onClick={async () => {
              try {
                if (navigator.share) await navigator.share({ title: 'Dati di Passamano', url: link });
                else (await navigator.clipboard.writeText(link), alert('Link copiato'));
              } catch {}
            }}
          >
            <Icon nome="condividi" size={14} /> Condividi il link
          </button>
        </div>
      )}
    </details>
  );
}

export default function Dati() {
  const [versione, setVersione] = useState(0);
  const [pronto, setPronto] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => setPronto(true), []);

  const cancella = (chiavi: string[], cosa: string) => {
    if (!confirm(`Cancellare ${cosa}? Non si può annullare.`)) return;
    try {
      chiavi.forEach((k) => localStorage.removeItem(PREFISSO + k));
    } catch {}
    setMsg(`Fatto, cancellati ${cosa}.`);
    setVersione(versione + 1);
  };

  const tutto = () => {
    if (!confirm('Cancellare tutti i dati di Passamano su questo telefono? Non si può annullare.')) return;
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFISSO))
        .forEach((k) => localStorage.removeItem(k));
    } catch {}
    setMsg('Fatto: tutto cancellato, come appena installato.');
    setVersione(versione + 1);
  };

  return (
    <div key={versione}>
      <p class="muted">
        Passamano salva tutto solo su questo telefono, nel browser: niente account e niente server. Qui puoi passarlo a un
        altro telefono o cancellare quello che vuoi.
      </p>
      <Trasferisci onImportato={() => (setMsg('Fatto, dati importati.'), setVersione(versione + 1))} />
      {msg && (
        <div class="card soft" role="status" style="border-color:var(--ok)">
          <Icon nome="ok" size={18} /> {msg}
        </div>
      )}
      <ul class="list" style="margin-bottom:16px">
        {GRUPPI.map((g) => {
          const chiavi = pronto ? chiaviDi(g) : [];
          return (
            <li key={g.id} style="align-items:flex-start;padding:12px">
              <span class="tema-ico" style={`background:color-mix(in srgb, ${g.colore} 18%, transparent);color:${g.colore}`}>
                <Icon nome={g.icona} size={20} />
              </span>
              <span class="grow">
                <strong>{g.nome}</strong>
                <br />
                <span class="muted small">{g.descrizione}</span>
                {pronto && (
                  <>
                    <br />
                    <span class="small" style={`color:${g.colore}`}>
                      {chiavi.length ? g.conta?.() : 'nessun dato'}
                    </span>
                  </>
                )}
              </span>
              <button
                class="icon-btn"
                aria-label={`Cancella i dati di ${g.nome}`}
                disabled={!chiavi.length}
                style={chiavi.length ? '' : 'opacity:.35'}
                onClick={() => cancella(chiavi, `i dati di ${g.nome}`)}
              >
                <Icon nome="cestino" size={18} />
              </button>
            </li>
          );
        })}
      </ul>
      <button class="btn danger block" onClick={tutto}>
        <Icon nome="cestino" /> Cancella tutto
      </button>
    </div>
  );
}
