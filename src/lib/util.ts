import { useEffect, useState } from 'preact/hooks';

const PREFISSO = 'passamano:';

export function leggi<T>(chiave: string, predefinito: T): T {
  try {
    const raw = localStorage.getItem(PREFISSO + chiave);
    return raw ? (JSON.parse(raw) as T) : predefinito;
  } catch {
    return predefinito;
  }
}

export function scrivi<T>(chiave: string, valore: T) {
  try {
    localStorage.setItem(PREFISSO + chiave, JSON.stringify(valore));
  } catch {
    /* storage non disponibile: pazienza */
  }
}

/** Stato persistito in localStorage (si carica dopo il primo render, per evitare problemi di idratazione). */
export function usePersistito<T>(chiave: string, predefinito: T) {
  const [valore, setValore] = useState<T>(predefinito);
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    setValore(leggi(chiave, predefinito));
    setPronto(true);
  }, []);
  useEffect(() => {
    if (pronto) scrivi(chiave, valore);
  }, [valore, pronto]);
  return [valore, setValore] as const;
}

export function mescola<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function aCaso<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Tiene lo schermo acceso finché il componente è montato (se il browser lo permette). */
export function useSchermoAcceso(attivo = true) {
  useEffect(() => {
    if (!attivo || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let chiuso = false;
    const richiedi = async () => {
      try {
        lock = await navigator.wakeLock.request('screen');
      } catch {
        /* rifiutato: va bene lo stesso */
      }
    };
    const onVis = () => {
      if (document.visibilityState === 'visible' && !chiuso) richiedi();
    };
    richiedi();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      chiuso = true;
      document.removeEventListener('visibilitychange', onVis);
      lock?.release().catch(() => {});
    };
  }, [attivo]);
}

export function vibra(ms: number | number[] = 30) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* niente */
  }
}

export function formattaTempo(secondi: number) {
  const m = Math.floor(secondi / 60);
  const s = secondi % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

let audio: AudioContext | null = null;
/** Breve segnale sonoro (utile dove la vibrazione non c'è, come su iPhone). */
export function suona(note: number[] = [880, 660, 880], durata = 0.16) {
  try {
    audio ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    const t0 = audio.currentTime;
    note.forEach((f, i) => {
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const t = t0 + i * durata;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + durata * 0.95);
      o.connect(g).connect(audio!.destination);
      o.start(t);
      o.stop(t + durata);
    });
  } catch {
    /* audio non disponibile */
  }
}

/** Da chiamare dentro un tocco: sblocca l'audio su iPhone, che lo permette solo dopo un gesto. */
export function sbloccaAudio() {
  try {
    audio ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch {
    /* niente */
  }
}

/** Rumore di esplosione: rumore bianco filtrato che si spegne. */
export function esplosione() {
  try {
    audio ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    const a = audio;
    const durata = 1.2;
    const buf = a.createBuffer(1, a.sampleRate * durata, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const g = a.createGain();
    g.gain.value = 0.9;
    src.connect(f).connect(g).connect(a.destination);
    src.start();
  } catch {
    /* audio non disponibile */
  }
}
