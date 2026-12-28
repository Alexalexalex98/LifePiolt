import re,json,os,glob
os.chdir('.')  # nella cartella della copia
R=lambda p:open(p).read()
def W(p,t): open(p,'w').write(t)
def ed(p,*rs):
  t=R(p)
  for a,b in rs:
    assert a in t,(p,a[:90]); t=t.replace(a,b)
  W(p,t)
def rx(p,*rs):
  t=R(p)
  for a,b in rs:
    t,n=re.subn(a,lambda m:b,t,flags=re.S); assert n>=1,(p,a[:90])
  W(p,t)
T='src/app/(tabs)/'
# ---------- DATI: persona inventata ----------
S='src/data/seed.ts'
rx(S,
(r"const names = \[.*?\];","const names = ['Annaffiare le piante', 'Chiamare l’idraulico', 'Restituire i libri', 'Passeggiata nel bosco', 'Lezione di ceramica', 'Preparare la valigia', 'Riordinare la cantina', 'Portare la bici a riparare', 'Fare il backup', 'Scegliere il menù della settimana'];"),
(r"export const demoTasks = \(\): Task\[\] => \[.*?\n\];","""export const demoTasks = (): Task[] => [
  { id: uid(), t: 'Comprare un regalo per i vicini', done: false },
  { id: uid(), t: 'Portare la bici a riparare', done: false },
  { id: uid(), t: 'Prenotare il campeggio', done: false },
  { id: uid(), t: 'Cambiare la lampadina in corridoio', done: false },
];"""),
(r"export const demoGoals = \(\): Goal\[\] => \[.*?\n\];","""export const demoGoals = (): Goal[] => [
  { id: uid(), t: 'Imparare a nuotare a stile libero', p: 40, hist: goalHist(40, 22) }, { id: uid(), t: 'Finire il corso di ceramica', p: 65, hist: goalHist(65, 50) },
  { id: uid(), t: 'Coltivare un orto sul balcone', p: 30, hist: goalHist(30, 12) }, { id: uid(), t: 'Riordinare le foto di casa', p: 55, hist: goalHist(55, 41) },
];"""),
(r"const noteTexts: \[string, number\]\[\] = \[.*?\n\];","""const noteTexts: [string, number][] = [
  ['Orto sul balcone: basilico, pomodorini e menta. Annaffiare la sera e girare i vasi ogni settimana.', 8],
  ['Corso di ceramica: portare un grembiule e due spugne. Tema della prossima lezione: le ciotole.', 5],
  ['Campeggio: tenda, torcia, fornello, borraccia. Controllare il meteo due giorni prima.', 3],
  ['Film da vedere insieme: uno d’animazione, un documentario sul mare, una commedia.', 1],
];"""),
(r"const driveRows: .*? = \[.*?\n\];","const driveRows: [string, string, string, number][] = [];"),
(r"  return \{\n    \[k\(0\)\]: \[.*?\n  \};\n\};","""  return {
    [k(0)]: [{ time: '08:30', title: 'Piscina' }, { time: '11:00', title: 'Riunione con i colleghi' }, { time: '17:30', title: 'Annaffiare l’orto' }],
    [k(1)]: [{ time: '09:00', title: 'Bici dal meccanico' }, { time: '12:30', title: 'Pranzo con Marta' }, { time: '18:00', title: 'Corso di ceramica', dur: 90 }],
    [k(2)]: [{ time: '10:00', title: 'Presentazione del progetto', dur: 60 }, { time: '16:30', title: 'Allenamento di Luca', dur: 90 }],
    [k(3)]: [{ time: '08:30', title: 'Piscina' }, { time: '14:00', title: 'Tempo per concentrarsi', dur: 120 }],
    [k(4)]: [{ time: '10:30', title: 'Mercato' }, { time: '15:00', title: 'Gita nel bosco', dur: 150 }],
    [k(5)]: [{ time: '11:00', title: 'Riunione con i colleghi' }, { time: '19:00', title: 'Serata cinema in casa', dur: 120 }],
    [k(6)]: [{ time: '09:30', title: 'Idraulico', dur: 60 }, { time: '18:00', title: 'Corso di ceramica', dur: 90 }],
    [k(7)]: [{ time: '08:30', title: 'Piscina' }, { time: '20:00', title: 'Giochi da tavolo', dur: 90 }],
  };
};"""),
(r"genSeries\('sleep', 7\.2","genSeries('sleep', 7.7"),(r"genSeries\('hr', 58","genSeries('hr', 66"),(r"genSeries\('steps', 8200","genSeries('steps', 7100"),(r"genSeries\('weight', 78","genSeries('weight', 63"),(r"genSeries\('stress', 35","genSeries('stress', 28"),(r"genSeries\('hrv', 54","genSeries('hrv', 47"),
(r"workouts: \[.*?\n  \],","""workouts: [
    { id: uid(), type: 'Nuoto', date: shortDate(1), duration: 40, calories: 290 },
    { id: uid(), type: 'Bici', date: shortDate(4), duration: 50, calories: 360 },
  ],"""),
(r"/\*\* Costi di una persona sola.*?const monthSpecs = \(k: number\): Spec\[\] => \{.*?\n\};","""/** Famiglia inventata, solo per la prova sul sito. Le etichette seguono il formato "Categoria · dettaglio" del budget. */
type Spec = [day: number, label: string, amount: number];
const monthSpecs = (k: number): Spec[] => {
  const spesa = [[164.2, 141.7, 158.9, 133.4], [171.5, 139.8, 149.6, 128.3], [152.4, 146.1, 163.7, 137.2]][k];
  return [
    [1, 'Stipendio', 7400], [2, 'Affitto', 2100], [3, 'Assicurazione malattia', 720], [4, 'Alimentari/Casa · Supermercato', spesa[0]],
    [5, 'Fondo emergenza', 400], [6, 'Abbonamenti · Piscina', 55], [7, 'Abbonamenti · Musica', 14], [8, 'Alimentari/Casa · Energia', [94, 101, 97][k]],
    [9, 'Alimentari/Casa · Internet', 59], [11, 'Alimentari/Casa · Mercato', spesa[1]], [13, 'Altro · Corso di ceramica', 120],
    [16, 'Altro · Riparazione bici', 86], [18, 'Alimentari/Casa · Supermercato', spesa[2]], [20, 'Altro · Cinema', 48], [24, 'Alimentari/Casa · Mercato', spesa[3]],
    [26, 'Abbigliamento · Giacca a vento', [0, 118, 74][k] || 62],
  ];
};"""),
(r"// sul conto ci sono 6000 CHF.*?\n","// saldo inventato\n"),(r"Math\.round\(6000 -","Math.round(11800 -"),
(r"export const demoInsights = .*?\n\];","""export const demoInsights = (): Insight[] => [
  { id: 1, title: 'Abbonamento poco usato: riviste online', detail: 'Non lo apri da 2 mesi.', saving: '54 CHF nei prossimi 6 mesi', dismissed: false },
];"""),
(r"export const demoBills = .*?\n\];","""export const demoBills = (): Bill[] => [
  { id: uid(), name: 'Affitto', amount: 2100, freq: 'monthly' }, { id: uid(), name: 'Assicurazione malattia', amount: 720, freq: 'monthly' },
  { id: uid(), name: 'Energia', amount: 97, freq: 'monthly' }, { id: uid(), name: 'Internet', amount: 59, freq: 'monthly' },
  { id: uid(), name: 'Piscina', amount: 55, freq: 'monthly' }, { id: uid(), name: 'Assicurazione della casa', amount: 240, freq: 'yearly' },
];"""))
B='src/lib/bills/demo.ts'
ed(B,('Energia Ticino SA','Energia Esempio SA'),('Servizi Idrici Valle SA','Acqua Esempio SA'),('Studio dentistico Bernasconi','Ottica Esempio'),('Mobilnet Telefonia SA','Internet Esempio SA'),("CH93 0076 2011 6238 5295 7",""),('84.5','97.4'),('63.2','71.8'),('amount: 640','amount: 210'),('49.9','59'),('79.1','101'),('ET-2026-10211','ES-0001'),('55/2026','ES-0002'),('R-2026-3321','ES-0003'),("'88221'","'ES-0004'"),('ET-2026-08104','ES-0005'))
# rete: niente che racconti Alex
d=json.loads(R('src/data/network-seed.json'))
nuovi={26:"Prima vasca intera a stile libero: piano piano si impara.",27:"La mia prima ciotola di ceramica. Storta, ma è mia.",28:"Weekend in campeggio: consigli su cosa portare?",29:"I primi pomodorini del balcone sono pronti."}
puliti={6:"Prima mezza maratona conclusa: che fatica e che gioia.",9:"Bella energia ieri sera al club del libro.",14:"Prima di una gara mangio sempre qualcosa di semplice e digeribile.",17:"Riconoscere presto i segnali dell’ansia aiuta a gestirla.",18:"Per i vocaboli uso ancora il quaderno di carta, e funziona.",21:"Trasloco finito: la casa nuova è piccola, ma ci piace.",23:"Tre errori comuni di pronuncia in giapponese per chi parla italiano.",24:"Il tramonto dopo la corsa di oggi valeva la sveglia presto."}
for p in d['posts']:
  p['media']=None
  if p['id'] in nuovi: p['text']=nuovi[p['id']]
  elif p['id'] in puliti: p['text']=puliti[p['id']]
d['myCard']={**d['myCard'],"residence":"Berna, Svizzera","showResidence":False,"birthYear":1985,"showBirthYear":False,"profession":"Profilo di esempio","email":"","phone":"","schools":"","experience":"","companyComments":""}
d['cards']=[{"id":1,"brand":"Carta","last4":"0000","holder":"Andrea","expiry":"01/30"}]
d['ledger']=[{"type":"topup","desc":"Ricarica di esempio","amount":200,"date":"@6"}]
d['conversations']={}
for x in d['providers']:
  if x['name']=='Alex': x.update(role='Lezioni di ceramica',price=15,slots=['Mar 18:00'],tag='Creatività')
for x in d['seminars']:
  if x['host']=='Alex': x['title']='Un orto sul balcone in 3 passi'
for x in d['ideas']:
  if x['author']=='Alex': x['title']='Laboratorio di riparazione del quartiere';x['desc']='Un pomeriggio al mese per aggiustare insieme piccoli oggetti invece di buttarli.'
d['notifications']=[]
W('src/data/network-seed.json',json.dumps(d,ensure_ascii=False).replace('"Alex"','"Andrea"').replace('Lugano','Berna').replace('Organizzare il budget familiare in 3 passi','Un orto sul balcone in 3 passi').replace('Alex Club','Andrea Club'))
D='src/store/demo.ts'
rx(D,(r"  return \[\n    n\(9001,.*?\n  \];","  void n; void pk; return [];"),(r"  const a = dm\('Marco T\.'.*?(?=  // ordine coerente)","""  const a = dm('Marta', Date.now() - DAY);
  add(a, 'Marta', 'Domani prendo io Luca agli allenamenti?', 5 * 3600000);
  add(a, me, 'Sì, grazie. Io passo al mercato.', 4 * 3600000);
  add(a, 'Marta', 'Perfetto, allora ci vediamo a cena.', 2 * 3600000);
  const g = 'g:demo-campeggio';
  chats[g] = { id: g, type: 'group', name: 'Campeggio', members: [me, 'Marta', 'Paolo D.'], admins: [me], lastRead: Date.now() - DAY, createdAt: Date.now() - 5 * DAY };
  add(g, 'Paolo D.', 'Io porto il fornello.', 26 * 3600000);
  add(g, 'Marta', '', 3 * 3600000, { kind: 'poll', poll: { q: 'Quando partiamo?', multi: false, options: [{ id: 'p1', t: 'Venerdì sera', votes: ['Marta'] }, { id: 'p2', t: 'Sabato mattina', votes: ['Paolo D.'] }] } });
"""),
(r"bio: '[^']*'","bio: 'Profilo di esempio'"),(r"birthYear: 1990","birthYear: 1985"),(r"banks: \['UBS'\]","banks: []"),(r"cash: 1500","cash: 640"),(r"/ 3500\)","/ 7400)"),(r"defaultBudget\(3500","defaultBudget(7400"),
(r"const rows: (\[.*?\]\[\]) = \[.*?\n  \];","const rows: [number, number, 'earn' | 'spend' | 'withdraw', string, string, number][] = [];"),(r"lifePoints: 2840","lifePoints: 320"),(r"'Alex'","'Andrea'"),(r"Alex Club","Andrea Club"),(r"Lugano","Berna"))
rx('src/store/finance.ts',(r"makeStock\('UBSG', 'UBS Group AG'","makeStock('ESMP', 'Azienda di esempio'"),(r"holdings \? 15 : 0, holdings \? 195 : 0","0, 0"),(r"holdings \? 8 : 0, holdings \? 380 : 0","0, 0"),(r"holdings \? 25 : 0, holdings \? 120 : 0","0, 0"),(r"holdings \? 200 : 0, holdings \? 27 : 0","0, 0"),(r"\(holdings: boolean\)","(_holdings: boolean)"))
for p in ['src/data/marketSeed.ts','src/data/jobsSeed.ts','src/lib/weather.ts','src/lib/creatorStats.ts','src/lib/posDemo.ts']:
  t=R(p).replace("'Alex'","'Andrea'").replace('Lugano','Berna'); W(p,t)
rx('src/data/marketSeed.ts',(r"'Allenamento alla corsa'","'Lezioni di ceramica'"),(r"'Andrea': \{ desc: '[^']*'","'Andrea': { desc: 'Un incontro per provare la ceramica, dal pezzo di argilla alla prima ciotola.'"))
rx('src/lib/sito.ts',(r"amount: 4200","amount: 7400"),(r"'Affitto', 1450","'Affitto', 2100"),(r"'Assicurazione malattia', 390","'Assicurazione malattia', 720"),(r"hourly: 28","hourly: 34"))
# ---------- APP CHIUSA: una funzione per volta ----------
SUB={'messagesPage':['conversationPage'],'lifefitness':['fitnessExercise','fitnessWorkout','fitnessProgram','fitnessPlanDay'],'fitnessCook':['fitnessMeal']}
FUNZ='mindfulness diary mood fitnessFridge fitnessCook fitnessMealPlan fasting ai plan messagesPage warranties lifefinance monthPlan payroll lifetask shifts focus lifedrive fitnessWater lifehealth lifefitness lifetravel lifenetwork'.split()
tieni=set(FUNZ)|{x for v in SUB.values() for x in v}|{'index'}
for f in glob.glob(glob.escape(T)+'*.tsx'):
  n=os.path.basename(f)[:-4]
  if n!='_layout' and n not in tieni: os.remove(f)
for n in tieni: assert os.path.exists(T+n+'.tsx'),n
W('src/lib/tabScreens.ts','export const TAB_SCREENS: string[] = '+json.dumps(sorted(tieni))+';\n')
W(T+'index.tsx',"import { View } from 'react-native';\n/** Nella prova sul sito non esiste una pagina iniziale: si apre solo la funzione scelta. */\nexport default function Vuota() { return <View style={{ flex: 1, backgroundColor: '#05070b' }} />; }\n")
W('src/app/onboarding.tsx',"export default function Niente() { return null; }\n")
s=R('src/lib/sito.ts')
s=s.replace("import { pageHref } from '@/lib/nav';","import { vaiA } from '@/lib/prova';").replace("import { router } from 'expo-router';\n","")
W('src/lib/prova.ts',"""/* Prova chiusa sul sito: si resta nella funzione scelta. */
import { router, type Href } from 'expo-router';
import { toast } from '@/store/toast';
const SOTTO: Record<string, string[]> = %s;
let aperta = 'home', parametri: Record<string, string> | undefined;
const href = (page: string, params?: Record<string, string>) => { const path = page === 'home' ? '/' : `/${page}`; return (params ? { pathname: path, params } : path) as Href; };
export const consentita = (page: string) => { if (page === aperta || (SOTTO[aperta] ?? []).includes(page)) return true; toast('Nella prova vedi solo questa funzione'); return false; };
export const vaiA = (page: string, params?: Record<string, string>) => { aperta = page; parametri = params; router.navigate(href(page, params)); };
export const chiudiFunzione = () => window.parent.postMessage({ lp: 'chiudi' }, window.location.origin);
export const indietro = () => { const qui = window.location.pathname.split('/').filter(Boolean).pop() ?? ''; if (qui === aperta) chiudiFunzione(); else router.navigate(href(aperta, parametri)); };
"""%json.dumps(SUB))
n=R('src/lib/nav.ts')
n="import { consentita, indietro } from '@/lib/prova';\n"+n
n=n.replace("params?: Record<string, string>) {\n","params?: Record<string, string>) {\n  if (!consentita(page)) return;\n")
k=n.index("  if (router.canGoBack()) router.back();"); e=n.index("}",k); n=n[:k]+"  indietro();\n"+n[e:]
assert n.count('consentita(page)')==2; W('src/lib/nav.ts',n)
ed('src/components/ui.tsx',('router.back()','goBack()'))
a="router.navigate(pageHref(page, { ...params, sito: String(Date.now()) }));"; assert a in s
s=s.replace(a,"vaiA(page, { ...params, sito: String(Date.now()) });").replace("try { router.dismissAll(); } catch { /* prima pagina */ } ","")
W('src/lib/sito.ts',s)
rx('src/components/ui.tsx',(r"      <View style=\{\{ flexDirection: 'row', alignItems: 'center' \}\}>\n        <Press style=\{s\.menuBtn\} onPress=\{\(\) => go\('messagesPage'\).*?</Press>\n      </View>\n    </View>","    </View>"),(r"const showBack = [^\n]*","const showBack = !!onBack || %s.includes(id);"%json.dumps(sorted(x for v in SUB.values() for x in v)).replace('"',"'")))
L=T+'_layout.tsx'
rx(L,(r" \{\.\.\.pan\.panHandlers\} \{\.\.\.walletTouch\}",""),(r"tabBar=\{\(p\) => .*?</Animated\.View>\}","tabBar={() => null}"),(r"      <LifePayFab />.*?<DiscoverHost />\n","      <NetSheetHost />\n"))
ed(T+'lifetask.tsx',("<Seg plain options={['Task', 'Casa']} value={section} onChange={setSection} />",""))
ed(T+'lifefinance.tsx',('<FinTabs current="lifefinance" />',''),(", { id: 'Investi', icon: 'trend-up', label: 'Investi' }, { id: 'LP', icon: 'coin', label: 'LifePoints' }",""),(", ['calendar', 'Piano mese', () => go('monthPlan'), '#c9b6ff']",""),("{tab === 'LP' && <WalletTab onInvest={() => setTab('Investi')} />}",""),("{tab === 'Investi' && <InvestTab />}",""))
rx(T+'lifefitness.tsx',(r"<IconSeg value=\{tab\}[^\n]*/>",""),(r"useState\('Oggi'\)","useState('Allenarsi')"))
t=R(T+'mindfulness.tsx'); i=t.index("    <Page id=\"mindfulness\""); j=t.index("      <SessionPlayer key=",i)
t=t[:i]+"    <Page id=\"mindfulness\" title={tl('Benessere mentale')}>\n"+t[j:].replace("onClose={() => setPlay(null)}","onClose={() => { setPlay(null); chiudiFunzione(); }}",1); W(T+'mindfulness.tsx',"import { chiudiFunzione } from '@/lib/prova';\n"+t)
rx('src/components/FinTabs.tsx',(r'export function FinTabs\([^\n]*?\) \{\n','export function FinTabs(_p: { current: string }) { return null; }\nfunction _FinTabsPrima({ current }: { current: string }) {\n'))
rx('src/components/ui.tsx',(r'<View style=\{s\.top\}>','<View style={[s.top, { marginBottom: 12 }]}>'))
W('src/lib/seedMedia.ts',"/* Nella prova sul sito non ci sono foto né video di nessuno. */\nexport const seedUri = (_k: string): string | null => null;\nexport function useSeedMedia() { /* niente */ }\n")
print('ok',len(tieni))
