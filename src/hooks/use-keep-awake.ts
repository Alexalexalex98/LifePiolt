import { useEffect } from 'react';

/** Tiene lo schermo acceso finché `on` è vero (se il modulo c'è nella versione installata). */
export function useKeepAwake(on: boolean, tag: string) {
  useEffect(() => {
    if (!on) return;
    let mod: { activateKeepAwakeAsync?: (t?: string) => Promise<void>; deactivateKeepAwake?: (t?: string) => Promise<void> } | null = null;
    try { mod = require('expo-keep-awake'); } catch { mod = null; }
    void mod?.activateKeepAwakeAsync?.(tag)?.catch?.(() => undefined);
    return () => { void mod?.deactivateKeepAwake?.(tag)?.catch?.(() => undefined); };
  }, [on, tag]);
}
