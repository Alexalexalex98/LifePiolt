/** Regole degli incroci con il telefono in tasca: solo calcoli, così si provano senza telefono. */
export type Fix = { lat: number; lng: number; acc: number | null; at: number };

/** La posizione si legge a schermo spento solo se: hai acceso gli incroci E l'interruttore «in tasca», oppure stai mostrando dove sei a qualcuno (15 minuti). Mai in demo. */
export const wantBackground = (s: { crossOn: boolean; crossBg: boolean; live: boolean; demo: boolean }): boolean => !s.demo && ((s.crossOn && s.crossBg) || s.live);

export function metres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = Math.PI / 180; const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r); const y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371000;
}
/** Manda la posizione ogni 20 secondi circa se ti muovi, ogni 80 se stai fermo: il server considera «vicino» chi ha scritto negli ultimi 2 minuti. Risparmia batteria e dati. */
export function shouldSend(prev: Fix | null, now: Fix): boolean {
  if (now.acc != null && now.acc > 30) return false;
  if (!prev) return true;
  const dt = now.at - prev.at;
  return dt >= 80000 || (dt >= 18000 && metres(prev, now) > 10);
}
/** L'ultimo punto buono di un gruppo arrivato insieme; quelli vecchi di oltre un minuto non contano: diresti di essere dove non sei più. */
export function newest(list: { coords: { latitude: number; longitude: number; accuracy: number | null }; timestamp: number }[], now: number): Fix | null {
  const l = list.reduce<(typeof list)[number] | null>((m, x) => (!m || x.timestamp > m.timestamp ? x : m), null);
  return l && now - l.timestamp <= 60000 ? { lat: l.coords.latitude, lng: l.coords.longitude, acc: l.coords.accuracy, at: l.timestamp } : null;
}
