/** Il tasto «Metti in lista» dell'avviso «sta finendo» (modulo PURO). */
export const LOW_CATEGORY = 'lp-low-stock';
export const LOW_ACTION = 'low-add';
/** Gli id dei prodotti scritti nella notifica. */
export const lowIds = (data: unknown): string[] => { const v = (data as { low?: unknown } | null | undefined)?.low; return typeof v === 'string' ? v.split(',').filter(Boolean) : []; };
