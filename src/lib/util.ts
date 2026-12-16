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
