import { create } from 'zustand';

import { persisted } from './persist';

/** Domande fatte senza internet: Theia risponde quando torna la rete. Restano sul telefono, al massimo 5. */
type Item = { id: string; text: string; ts: number };
type State = { items: Item[]; add: (text: string) => void; take: () => Item | undefined; remove: (text: string) => void };

export const useTheiaQueue = create<State>()(
  persisted<State>('theiaQueue', (set, get) => ({
    items: [],
    add: (text) => { if (!get().items.some((i) => i.text === text)) set((s) => ({ items: [...s.items, { id: `${Date.now()}`, text, ts: Date.now() }].slice(-5) })); },
    take: () => { const x = get().items[0]; if (x) set((s) => ({ items: s.items.slice(1) })); return x; },
    remove: (text) => set((s) => ({ items: s.items.filter((i) => i.text !== text) })),
  }), (s) => ({ items: s.items }) as Partial<State>, { sensitive: true }),
);
