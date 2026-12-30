/**
 * Funzioni che hanno la schermata ma non ancora il servizio vero dietro (modulo PURO).
 * In un account vero restano spente e l'app lo dice; nella demo si possono provare.
 * Quando un servizio è collegato e provato tra due telefoni, qui si mette true.
 */
export type Service = 'calls' | 'live' | 'payments';
export const READY: Record<Service, boolean> = { calls: false, live: false, payments: false };

export const NOT_READY_TEXT: Record<Service, string> = {
  calls: 'Le chiamate non sono ancora attive: per ora potete scrivervi.',
  live: 'Le dirette e le videochiamate non sono ancora attive.',
  payments: 'I pagamenti non sono ancora attivi: nessun soldo o LifePoint viene spostato.',
};

export const canUse = (s: Service, demo: boolean): boolean => demo || READY[s];
