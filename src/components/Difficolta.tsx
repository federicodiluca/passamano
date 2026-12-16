import { LIVELLI } from '../data/temi';

/** Tre pallini: quanti sono pieni e di che colore dice la difficoltà (verde, giallo, rosso). */
export function Pallini({ livello, size = 9 }: { livello: number; size?: number }) {
  const c = LIVELLI[livello]?.colore ?? 'var(--muted)';
  return (
    <span class="pallini" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <i style={`width:${size}px;height:${size}px;${i <= livello ? `background:${c};border-color:${c}` : ''}`} />
      ))}
    </span>
  );
}

export default function Difficolta({ livello }: { livello: number }) {
  const l = LIVELLI[livello];
  return (
    <span class="badge" style={`color:${l?.colore}`} title={l?.nome}>
      <Pallini livello={livello} /> {l?.nome}
    </span>
  );
}
