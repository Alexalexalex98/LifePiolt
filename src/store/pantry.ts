import { create } from 'zustand';

import { addStock, consume, lowStock, norm, syncShopping, type Line, type PantryItem, type ShopItem, type Unit } from '@/lib/fitness/pantry';
import { shoppingList } from '@/lib/fitness/aiPlan';
import { planHave } from '@/lib/fitness/cooking';
import { DEFAULT_MEAL_ALERT, type MealAlertCfg } from '@/lib/fitness/mealStock';
import { putBack, takeFromFridge, type PlateItem, type Used } from '@/lib/fitness/plateFridge';
import { generatePlan, type PlanDay, type PlanPrefs } from '@/lib/fitness/mealPlan';
import { uid } from '@/lib/format';
import { useApp } from './app';
import { useChat } from './chat';
import { persisted } from './persist';

type State = {
  items: PantryItem[];
  shop: ShopItem[];
  plan: PlanDay[] | null;
  /** chi ha scritto il piano e quando (se l'ha scritto Theia) */
  planMeta: { title: string; notes?: string; by: 'theia' | 'nutrizionista'; at: number } | null;
  /** avvisi prima dei pasti se mancano gli ingredienti in frigo (si spengono qui o in chat) */
  mealAlert: MealAlertCfg;
  setMealAlert: (p: Partial<MealAlertCfg>) => void;
  prefs: PlanPrefs;
  seed: number;
  /** con chi condividi frigo e lista della spesa */
  shared: string[];
  /** quando segni un pasto, si toglie dal frigo */
  autoConsume: boolean;
  addLines: (lines: Line[]) => number;
  consumeFood: (foodId: string, grams: number) => void;
  /** toglie dal frigo gli ingredienti di un pasto e dice cosa ha tolto */
  consumeMeal: (m: { foodId?: string; name?: string; grams: number; items?: PlateItem[] }) => Used[];
  /** rimette in frigo ciò che era uscito per un pasto */
  giveBack: (used: Used[]) => void;
  /** avviso quando qualcosa sta finendo */
  lowAlert: boolean;
  setLowAlert: (v: boolean) => void;
  /** mette nella lista della spesa ciò che sta finendo (tutto, o solo gli id scelti); dice quanti ne ha aggiunti */
  addLow: (ids?: string[]) => number;
  setQty: (id: string, qty: number) => void;
  setMin: (id: string, min: number) => void;
  removeItem: (id: string) => void;
  addShop: (name: string, qty?: number, unit?: Unit) => void;
  toggleShop: (id: string) => void;
  removeShop: (id: string) => void;
  /** toglie tutta la lista della spesa e restituisce quella di prima (per annullare) */
  clearShop: () => ShopItem[];
  restoreShop: (shop: ShopItem[]) => void;
  /** la spesa è fatta: ciò che hai spuntato va nel frigo */
  finishShopping: () => number;
  setPrefs: (p: Partial<PlanPrefs>) => void;
  makePlan: (again?: boolean) => string[];
  setPlan: (p: PlanDay[]) => void;
  setPlanMeta: (m: State['planMeta']) => void;
  /** svuota il frigo e restituisce le scorte di prima (per annullare) */
  clearItems: () => PantryItem[];
  restoreItems: (items: PantryItem[]) => void;
  /** mette nella lista della spesa ciò che serve per il piano dei prossimi giorni e non c'è in frigo */
  shopForPlan: (days?: number) => { foodId: string; name: string; grams: number }[];
  setShared: (names: string[]) => void;
  setAutoConsume: (v: boolean) => void;
  /** manda la lista della spesa a chi condividi (in chat) */
  shareShopping: () => number;
};

/** Frigo virtuale, lista della spesa e piano alimentare: restano sul telefono; la condivisione manda la lista in chat. */
export const usePantry = create<State>()(persisted<State>('pantry', (set, get) => {
  return {
    items: [], shop: [], plan: null, planMeta: null, mealAlert: DEFAULT_MEAL_ALERT, shared: [], autoConsume: true, lowAlert: true, seed: 0,
    prefs: { diet: 'onnivoro', avoid: [], meals: 4, kcal: 2000 },
    addLines: (lines) => {
      let items = get().items;
      const now = Date.now();
      for (const l of lines) if (l.name.trim() && l.qty > 0) items = addStock(items, l, uid(), now);
      // ciò che compri e stava in lista si toglie dalla lista
      const bought = new Set(lines.map((l) => norm(l.name)));
      set({ items, shop: get().shop.filter((s) => !(s.auto && bought.has(norm(s.name)))) });
      return lines.length;
    },
    consumeFood: (foodId, grams) => set({ items: consume(get().items, foodId, grams) }),
    consumeMeal: (m) => {
      if (!get().autoConsume || !get().items.length) return [];
      const list: PlateItem[] = m.items?.length ? m.items : m.foodId ? [{ foodId: m.foodId, name: m.name, grams: m.grams }] : [];
      const r = takeFromFridge(list, get().items);
      if (r.used.length) set({ items: r.items });
      return r.used;
    },
    giveBack: (used) => {
      const items = putBack(get().items, used);
      const low = new Set(lowStock(items).map((x) => norm(x.name)));
      const back = new Set(used.map((u) => norm(u.name)));
      set({ items, shop: get().shop.filter((s) => !(s.auto && !s.done && back.has(norm(s.name)) && !low.has(norm(s.name)))) });
    },
    setLowAlert: (v) => set({ lowAlert: v }),
    addLow: (ids) => {
      const r = syncShopping(get().shop, ids ? get().items.filter((x) => ids.includes(x.id)) : get().items, uid);
      if (r.added.length) { set({ shop: r.shop }); if (get().shared.length) get().shareShopping(); }
      return r.added.length;
    },
    setQty: (id, qty) => set({ items: get().items.map((x) => (x.id === id ? { ...x, qty: Math.max(0, qty) } : x)) }),
    setMin: (id, min) => set({ items: get().items.map((x) => (x.id === id ? { ...x, min: Math.max(0, min) } : x)) }),
    removeItem: (id) => set({ items: get().items.filter((x) => x.id !== id) }),
    addShop: (name, qty, unit) => { const n = name.trim(); if (!n || get().shop.some((s) => !s.done && norm(s.name) === norm(n))) return; set({ shop: [{ id: uid(), name: n.slice(0, 60), ...(qty ? { qty } : {}), ...(unit ? { unit } : {}), done: false }, ...get().shop] }); },
    toggleShop: (id) => set({ shop: get().shop.map((s) => (s.id === id ? { ...s, done: !s.done } : s)) }),
    removeShop: (id) => set({ shop: get().shop.filter((s) => s.id !== id) }),
    clearShop: () => { const before = get().shop; set({ shop: [] }); return before; },
    restoreShop: (shop) => set({ shop }),
    finishShopping: () => {
      const done = get().shop.filter((s) => s.done);
      const n = get().addLines(done.map((s) => ({ name: s.name, qty: s.qty ?? 1, unit: s.unit ?? 'pz' })));
      set({ shop: get().shop.filter((s) => !s.done) });
      return n;
    },
    setPrefs: (p) => set({ prefs: { ...get().prefs, ...p } }),
    makePlan: (again) => { const seed = again ? get().seed + 1 : get().seed; const r = generatePlan(get().prefs, seed); set({ plan: r.days, seed }); return r.warnings; },
    setPlan: (p) => set({ plan: p }),
    setPlanMeta: (m) => set({ planMeta: m }),
    setMealAlert: (p) => set({ mealAlert: { ...(get().mealAlert ?? DEFAULT_MEAL_ALERT), ...p } }),
    clearItems: () => { const before = get().items; set({ items: [] }); return before; },
    restoreItems: (items) => set({ items }),
    shopForPlan: (days = 7) => {
      const plan = get().plan; if (!plan) return [];
      const have = new Map<string, number>();
      for (const id of new Set(plan.flat().flatMap((m) => m.items.map((i) => i.foodId)))) have.set(id, planHave(id, get().items).grams);
      const list = shoppingList(plan, (new Date().getDay() + 6) % 7, Math.min(7, Math.max(1, days)), get().prefs.people ?? 1, have);
      for (const x of list) get().addShop(x.name, x.grams, 'g');
      return list;
    },
    setShared: (names) => set({ shared: names }),
    setAutoConsume: (v) => set({ autoConsume: v }),
    shareShopping: () => {
      const me = useApp.getState().account.name;
      const open = get().shop.filter((s) => !s.done);
      if (!open.length) return 0;
      const chat = useChat.getState();
      for (const who of get().shared) {
        try { chat.send(chat.ensureDm(who, me), me, { kind: 'tasks', taskList: { title: 'Lista della spesa', items: open.map((s) => ({ t: `${s.name}${s.qty ? ` · ${s.qty} ${s.unit ?? ''}` : ''}`.trim(), done: false })) } }); } catch { /* chat non disponibile */ }
      }
      return get().shared.length;
    },
  };
}));
