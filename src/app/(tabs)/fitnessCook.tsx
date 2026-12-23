import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/T';

import { FIT } from '@/components/fitness/kit';
import { Body, Btn, Card, H, Input, Page, Pill, Row, Sheet, TabRow } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { cookable, recipeStatus, type RecipeLike } from '@/lib/fitness/cooking';
import { rankForYou, type Why } from '@/lib/fitness/cookFor';
import { RECIPES, matchRecipes } from '@/lib/fitness/foodDb';
import { dayOf, periodStats, sumTotals } from '@/lib/fitness/mealInsights';
import { FOOD, NUTRITION_DISCLAIMER, macrosFor, sumMacros } from '@/lib/fitness/nutrition';
import { Icon } from '@/lib/icons';
import { go } from '@/lib/nav';
import { useFitness } from '@/store/fitness';
import { usePantry } from '@/store/pantry';
import { toast } from '@/store/toast';

const GOAL = { dimagrire: 'Dimagrire', mantenere: 'Mantenere', massa: 'Mettere massa' } as const;
/** Perché questo piatto: una frase con i numeri veri del piatto e della giornata. */
function whyText(w: Why): string {
  const [a, b] = w.n;
  switch (w.id) {
    case 'proteine': return tl('{0} g di proteine: oggi te ne mancano {1} g', a, b);
    case 'proteine-poche': return tl('Negli ultimi giorni poche proteine: {0} g su {1}', a, b);
    case 'fibre': return tl('{0} g di fibre: negli ultimi giorni erano poche', a);
    case 'saturi': return tl('Pochi grassi saturi: negli ultimi giorni erano troppi');
    case 'sale': return tl('Poco sale: negli ultimi giorni era troppo');
    case 'leggero': return tl('Leggero: {0} kcal', a);
    case 'energia': return tl('Sostanzioso: {0} kcal', a);
    default: return tl('{0} kcal: oggi te ne restano {1}', a, b);
  }
}

/** «Cosa cucino?»: scegli un piatto (ricetta e cosa manca) oppure guarda cosa puoi preparare con quello che hai in frigo. */
export default function Cook() {
  const t = useTheme();
  const items = usePantry((s) => s.items);
  const addShop = usePantry((s) => s.addShop);
  const fit = useFitness();
  const [tab, setTab] = useState('Con quello che ho');
  const [servings, setServings] = useState(1);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<RecipeLike | null>(null);
  const can = useMemo(() => cookable(RECIPES, items, servings), [items, servings]);
  const forYou = useMemo(() => {
    if (!fit.body || !can.now.length) return [];
    const now = Date.now(); const today = dayOf(now);
    return rankForYou(can.now.map((x) => x.r), { body: fit.body, today: sumTotals(fit.meals.filter((m) => dayOf(m.ts) === today).map((m) => m.macros)), trend: periodStats(fit.meals, fit.water ?? {}, now, 7) });
  }, [fit.body, fit.meals, fit.water, can.now]);
  const found = q.trim() ? matchRecipes(q, 20).map((x) => x.recipe) : RECIPES.slice(0, 20);
  const st = open ? recipeStatus(open, items, servings) : null;

  const toList = () => {
    if (!st) return;
    st.missing.forEach((m) => addShop(m.name, m.missing, 'g'));
    toast(tl('Aggiunti {0} ingredienti alla lista della spesa', st.missing.length));
  };
  const cooked = () => {
    if (!open) return;
    const its = open.items.filter((i) => FOOD(i.foodId)).map((i) => ({ foodId: i.foodId, name: FOOD(i.foodId)!.name, grams: Math.round(i.grams * servings) }));
    const m = sumMacros(its.map((i) => macrosFor(FOOD(i.foodId)!, i.grams)));
    fit.addMeal({ ts: Date.now(), name: open.name, grams: its.reduce((a, i) => a + i.grams, 0), macros: m, items: its });
    toast(tl('Segnato nel diario e tolto dal frigo'));
    setOpen(null);
  };
  const row = (r: RecipeLike, extra?: string) => (
    <Card key={r.id} onPress={() => setOpen(r)}>
      <Row><View style={{ flex: 1 }}><Body bold>{r.name}</Body>{extra ? <Body small color={FIT}>{extra}</Body> : null}</View><Icon name="chevron" size={18} color={t.muted} /></Row>
    </Card>
  );

  return (
    <Page id="fitnessCook" back title={tl('Cosa cucino?')}>
      <TabRow options={['Con quello che ho', 'Scegli un piatto']} value={tab} onChange={setTab} />
      <Row gap={6} style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
        <Body small muted>{tl('Per quante persone')}</Body>
        <Pressable accessibilityRole="button" accessibilityLabel={tl('Meno')} hitSlop={8} onPress={() => setServings((n) => Math.max(1, n - 1))}><Icon name="minus" size={22} color={t.text} /></Pressable>
        <Text style={{ color: t.text, fontWeight: '900', fontSize: 18, minWidth: 28, textAlign: 'center' }}>{servings}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={tl('Di più')} hitSlop={8} onPress={() => setServings((n) => Math.min(20, n + 1))}><Icon name="plus" size={22} color={t.text} /></Pressable>
      </Row>

      {tab === 'Con quello che ho' ? (
        items.length ? (
          <>
            {forYou.length && fit.body ? (
              <Card accent={FIT}>
                <H>{tl('Consigliati per te')}</H>
                <Body small muted>{tl('Obiettivo: {0}. Guardo anche cosa hai mangiato oggi e negli ultimi giorni.', tl(GOAL[fit.body.goal]))}</Body>
                {forYou.map((x) => (
                  <Pressable key={x.r.id} accessibilityRole="button" accessibilityLabel={x.r.name} onPress={() => setOpen(x.r)} style={{ marginTop: 12 }}>
                    <Row><View style={{ flex: 1 }}><Body bold>{x.r.name}</Body>{x.why.map((w) => <Body key={w.id} small color={FIT}>{whyText(w)}</Body>)}</View><Icon name="chevron" size={18} color={t.muted} /></Row>
                  </Pressable>
                ))}
              </Card>
            ) : !fit.body && can.now.length ? (
              <Card>
                <Body bold>{tl('Vuoi un consiglio su misura?')}</Body>
                <Body small muted style={{ marginTop: 4 }}>{tl('Dimmi il tuo obiettivo e metto in cima i piatti più adatti a te.')}</Body>
                <Btn style={{ marginTop: 10 }} small ghost title={tl('Imposta l\'obiettivo')} onPress={() => go('fitnessMeal')} />
              </Card>
            ) : null}
            <H>{tl('Puoi cucinarli adesso')}</H>
            {can.now.length ? can.now.slice(0, 25).map((x) => row(x.r)) : <Card><Body muted>{tl('Con il frigo di adesso nessun piatto completo. Guarda quelli a cui manca poco.')}</Body></Card>}
            {can.soon.length ? (
              <>
                <H style={{ marginTop: 6 }}>{tl('Manca solo una cosa')}</H>
                {can.soon.slice(0, 20).map((x) => row(x.r, tl('Manca: {0}', x.missing.map((m) => m.name).join(', '))))}
              </>
            ) : null}
          </>
        ) : (
          <Card>
            <Body bold>{tl('Il frigo è vuoto')}</Body>
            <Body small muted style={{ marginTop: 4 }}>{tl('Carica uno scontrino o scrivi cosa hai comprato: poi ti dico cosa puoi cucinare senza fare la spesa.')}</Body>
            <Btn style={{ marginTop: 10 }} small icon="plus" title={tl('Apri il frigo')} onPress={() => go('fitnessFridge')} />
          </Card>
        )
      ) : (
        <>
          <Input value={q} onChangeText={setQ} placeholder={tl('Cerca un piatto (es. risotto, pollo)')} autoCapitalize="none" />
          {found.map((r) => { const s = recipeStatus(r, items, servings); return row(r, items.length ? (s.ok ? tl('Hai tutto') : tl('Mancano {0} ingredienti', s.missing.length)) : undefined); })}
        </>
      )}
      <Body small muted>{NUTRITION_DISCLAIMER}</Body>

      <Sheet visible={!!open} title={open?.name ?? ''} onClose={() => setOpen(null)}>
        {open && st ? (
          <View>
            <H>{tl('Ingredienti per {0}', servings === 1 ? tl('1 porzione') : tl('{0} porzioni', servings))}</H>
            {st.ings.map((i) => (
              <Row key={i.foodId} style={{ paddingVertical: 4 }}>
                <Icon name={i.missing > 0 && !i.staple ? 'x' : 'check'} size={16} color={i.missing > 0 && !i.staple ? t.warn : FIT} stroke={2.6} />
                <View style={{ flex: 1, marginStart: 8 }}><Body>{i.name}</Body>{i.similar ? <Body small muted>{tl('Hai un alimento simile')}</Body> : i.staple ? <Body small muted>{tl('Di solito in casa')}</Body> : null}</View>
                <Text style={{ color: i.missing > 0 && !i.staple ? t.warn : t.muted, fontWeight: '700' }}>{i.need} g{i.missing > 0 && !i.staple ? ` · ${tl('manca')} ${i.missing} g` : ''}</Text>
              </Row>
            ))}
            <H style={{ marginTop: 10 }}>{tl('Come si fa')}</H>
            <Body>{open.method}</Body>
            <Body small muted style={{ marginTop: 6 }}>{tl('Le quantità sono indicative (per porzione) e le ricette sono semplici: adatta tempi e dosi al tuo gusto.')}</Body>
            {st.missing.length ? <Btn style={{ marginTop: 12 }} icon="plus" title={tl('Aggiungi ciò che manca alla spesa')} onPress={toList} /> : null}
            <Btn style={{ marginTop: 8 }} ghost icon="check" title={tl("L'ho cucinato")} onPress={cooked} />
          </View>
        ) : null}
      </Sheet>
    </Page>
  );
}
