import { useEffect, useState } from 'preact/hooks';
import Icon from './Icon';

/**
 * Invito a installare l'app sulla schermata Home.
 * Android/Chrome: usa il prompt del browser. iPhone: spiega il passaggio da Condividi.
 * Sparisce se l'app è già installata o se l'utente lo chiude.
 */
export default function Installa() {
  const [evento, setEvento] = useState<any>(null);
  const [ios, setIos] = useState(false);
  const [nascosto, setNascosto] = useState(true);

  useEffect(() => {
    const installata =
      window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;
    let chiuso = false;
    try {
      chiuso = localStorage.getItem('passamano:installa-chiuso') === '1';
    } catch {}
    if (installata || chiuso) return;
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
    if (isIos) {
      setIos(true);
      setNascosto(false);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvento(e);
      setNascosto(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  if (nascosto) return null;

  const chiudi = () => {
    setNascosto(true);
    try {
      localStorage.setItem('passamano:installa-chiuso', '1');
    } catch {}
  };

  return (
    <div class="card installa">
      <div class="row" style="align-items:flex-start">
        <span class="ico-installa">
          <Icon nome="installa" />
        </span>
        <div class="grow">
          <strong>Tienilo sulla schermata Home</strong>
          {ios && !evento ? (
            <p class="muted small" style="margin:4px 0 0">
              Tocca <Icon nome="condividi" size={16} /> <strong>Condividi</strong> in Safari, poi{' '}
              <strong>Aggiungi alla schermata Home</strong>. Si apre come un'app e funziona offline.
            </p>
          ) : (
            <p class="muted small" style="margin:4px 0 10px">Si apre come un'app e funziona anche senza rete.</p>
          )}
          {evento && (
            <button
              class="btn primary"
              onClick={async () => {
                evento.prompt();
                await evento.userChoice.catch(() => null);
                setEvento(null);
                setNascosto(true);
              }}
            >
              Installa
            </button>
          )}
        </div>
        <button class="icon-btn" aria-label="Chiudi" onClick={chiudi} style="width:36px;height:36px">
          <Icon nome="chiudi" size={16} />
        </button>
      </div>
    </div>
  );
}
