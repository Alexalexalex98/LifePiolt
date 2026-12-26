/** Messaggi a tempo: dopo quanto spariscono. Modulo PURO. */
export const TIMED: [string, number][] = [['Disattivati', 0], ['1 ora', 3600], ['8 ore', 28800], ['12 ore', 43200], ['24 ore', 86400]];
export function timedLabel(sec?: number): string {
  if (!sec) return 'Disattivati';
  return TIMED.find(([, s]) => s === sec)?.[0] ?? (sec >= 86400 ? `${Math.round(sec / 86400)} giorni` : `${Math.max(1, Math.round(sec / 3600))} ore`);
}
/** L'altra persona ha cambiato il timer? Il suo ultimo messaggio lo dice: se è diverso da prima, vale anche per la mia chat. undefined = niente da cambiare. */
export function adoptTimer(chat: { disappearingSec?: number; peerTtl?: number }, ttl: number): { peerTtl: number; change?: number } {
  return { peerTtl: ttl, ...(ttl !== (chat.peerTtl ?? 0) && ttl !== (chat.disappearingSec ?? 0) ? { change: ttl } : {}) };
}
