/**
 * Come Theia capisce una domanda mai vista (modulo PURO, gira sul telefono in pochi millisecondi).
 * 1. Ogni parola si riduce alla radice e le parole con lo stesso senso (elenco SYN, «parola=» vale solo identica) diventano un solo «concetto» (pennichella, pisolino → pisolino).
 * 2. Ogni argomento è un gruppo di esempi. Le parole rare contano di più, quelle che stanno ovunque quasi niente.
 * 3. Si confronta la domanda con ogni gruppo: vince il più simile, ma solo se è abbastanza simile e distaccato dal secondo.
 * 4. Se due gruppi sono vicini si chiede «intendi questo o quello?»; se nessuno lo è, si dice che non si sa.
 */
import { CAT_LABEL, TOPICS, type Cat, type Topic } from './topics.ts';

const STOP = new Set('il lo la i gli le un uno una di a da in con su per tra fra e ed o ma che mi ti ci vi si ne al allo alla ai agli alle dal dallo dalla dai dagli dalle del dello della dei degli delle nel nello nella nei negli nelle sul sullo sulla sui sugli sulle col mio mia miei mie tuo tua tuoi tue suo sua questo questa questi queste quello quella quel l d c s un po anche poi proprio magari come cosa cos perche quando dove chi quale quali qual se io tu lui lei noi essere sono sei ho hai ha abbiamo hanno e era sta sto stai stanno faccio fai fa fare fatto posso puoi puo devo dovrei deve bisogna serve servono vorrei voglio vuoi riesco riesci riuscire modo cose tutto tutti tutta tutte sempre molto tanto troppo troppa troppi troppe piu meno bene meglio quanto quanta quanti quante ogni oggi ora adesso theia aiutami aiuto consiglio consigli consigliami dammi dimmi spiegami secondo ciao grazie favore gia ancora mai qualche qualcosa succede capita metto mette avere bisogno essere stato stata c quello niente nessuno no non parte ha hai solo sola questa mese giorno giorni settimana volta volte anni ultimamente periodo senza mentre facilmente evito evitare trucco trucchi arrivo arrivato perdo perdere crescere crescono basta penso pensi pensa dite direi mezz via davvero veramente abbastanza oppure cioe pero quindi'.split(' '));

/** Parole diverse, stesso senso. A sinistra il concetto, a destra le radici (inizio di parola) che ci portano. */
const SYN: Record<string, string> = {
  dormire: 'dorm sonno letto notte nottat notti materasso',
  addormentarsi: 'assonn addorment riaddorment insonn nanna occhio rigir pecore sveglio=',
  pisolino: 'pisolin sonnellin pennichell riposin siest',
  sveglia: 'svegli alzar alzo= alza= alzi= mattin risvegli',
  ansia: 'ansi panic agit calm preoccup nervos teso tesa tension angosc apprension inquiet tranquill terrorizz affann ansios trem',
  paura: 'paur terror spavent timor',
  triste: 'trist giu morale piang piango abbattut depress demoraliz malincon infelic lacrim sconfort delus umore scoragg',
  stress: 'stress pression sopraffat esaurit burnout rilass relax stacc sclero oberat sovraccaric scoppiand',
  stanco: 'stanc sfinit esaust distrutt scaric energi spossat fiacc debolezz forze forza= stremat sonnolen debole deboli affatic',
  solo: 'solitud isolat abbandonato= abbandonata= nessuno= compagnia',
  rabbia: 'urlo= urlare= rabbi arrabb furios furib incavol incazz sbott staffe innervos irrit pazienz esplod',
  pensieri: 'pensier rimugin paranoi ripens ossess testa= mente= cervello mentale',
  felice: 'felic content gioi euforic entusiast fortunat promoss vinto=',
  noia: 'noi annoi annoiat libero= libera= passatemp hobby intratten',
  autostima: 'autostim insicur fiducia fallit valere inferior piaccio compless vergogn incapac',
  meditare: 'medit mindful respiraz',
  mangiare: 'mangi mangio cibo cibi aliment nutri nutrizion pasto pasti nutrir verdur frutt dieta alimentar schifezz',
  dimagrire: 'dimagr peso chili chilo grass ingrass panci snell sgonf pesare calare pancett magro magra girovit bilancia',
  proteine: 'protein proteic legumi lenticch ceci tofu',
  calorie: 'calori kcal caloric',
  acqua: 'acqua idrat sete disidrat litri bere bevo',
  dolci: 'dolci dolce zuccher cioccolat golos caramell merendin biscott gelat nutella torta= torte=',
  spuntino: 'spuntin snack merend sgranocch fame= affamat',
  colazione: 'colazion',
  carne: 'carne vegetarian vegan',
  digiuno: 'digiun',
  cucinare: 'cucin ricett prepar cena cenare pranz piatto padella forno pasta=',
  spreco: 'sprec avanz butt scad butto buttare vecchio scadut riutilizz conserv',
  allenamento: 'allen palestr sport ginnast workout fitness esercizi addominal corsa correre corro muovermi pigro pigra sedentar jogging nuoto bici= yoga attrezz',
  camminare: 'cammin passegg passi',
  muscoli: 'muscol massa pesi bicipit squat pettoral tonific',
  indolenzito: 'indolenz lattic',
  schiena: 'schien collo cervical lombar postur',
  riscaldarsi: 'riscald stretch allung infortun scaldo',
  farmaco: 'farmac medicin pastigl pillol antibiot ibuprof paracetam aspirin integrator tachipirin compress sciropp gocce dose dosi vitamin',
  malattia: 'febbr nausea tosse raffredd gola vomit influenz diarrea vertigin eruzion testa= dolore malesser allergi',
  fumo: 'fumare fumo sigarett nicotin svap tabacc accendin pacchetto',
  alcol: 'alcol alcool vino birra sbornia ubriac drink bevut aperitiv cocktail',
  caffe: 'caffe caffein espress caffett energy moka',
  soldi: 'soldi soldo denar quattrin franchi= euro= euri= conto= banca bancomat',
  spesa: 'spes spend uscite costi costo costa costan',
  risparmio: 'risparm',
  debito: 'debit prestit rate rata precett mutuo rosso finanziament indebitat leasing credito',
  investire: 'invest azioni borsa bitcoin cripto etf fruttar trading fondi= rendiment criptovalut',
  inflazione: 'inflaz prezzi carovit rincar',
  stipendio: 'stipend paga salari busta lordo netto trattenut guadagn retribuz netta',
  tasse: 'tasse tassa imposta= imposte= fiscal dedur dichiaraz',
  bolletta: 'bollett fattur saldar',
  abbonamento: 'abbon netflix spotify disney',
  budget: 'budget percentual affitto suddivid',
  imprevisto: 'imprevist emergenz cuscinett',
  colloquio: 'colloqu intervist selezionat assunzion recruit',
  curriculum: 'curricul cv candid presentaz',
  lavoro: 'lavor impieg ufficio mestier professio licenzi disoccup dimission carriera azienda',
  capo: 'capo colleg superior mobbing collegh meriti direttor responsabil',
  aumento: 'aumento negozi trattare tratto promozion pagarmi',
  concentrazione: 'concentr distra focaliz attenzion distratt deconcentr focus',
  rimandare: 'rimand procrastin',
  motivazione: 'motiv voglia demotiv spinta svogliat mollare mollo pigrizia iniziar',
  tempo: 'tempo ritard giornata= giornate= orari= impegni= frett',
  organizzare: 'organizz gestisc gestir pianific priorita',
  abitudine: 'abitud routin costant costanza proposit',
  telefono: 'telefon cellular smartphon social scroll instagram tiktok schermo notifich whatsapp facebook',
  obiettivo: 'obiettiv traguard sogno progett realizz',
  studiare: 'studi esame esami memoriz imparar imparo interrogaz universit studio libro libri ricord lezion verific matematic scuola compito',
  litigio: 'trattato= trattata= litig discuss pace scusa scuse discut offes urlat',
  partner: 'moglie marito ragazza ragazzo fidanzat compagn ex partner',
  rottura: 'lasciat lasciar divorz separaz tradit rottura relazione= mollat chiudere tradiment separat',
  lutto: 'lutto morto morta mort mancata defunt funeral perdita= scompars morire',
  regalo: 'regal complean anniversar natale sorpresa pensierino',
  amicizia: 'amic conoscer timid conosco= conoscenz trasferit',
  figli: 'figli bambin neonat capricc adolescent bimbo bimba teenager asilo',
  pulire: 'puli ordine riordin faccend disordin spolver lavare sporc aspirapolv polvere lavast piatti=',
  macchia: 'macchi bucat smacchi lavatric rovesci unto= camicia tovaglia vestit bucato',
  energia: 'riscaldament corrent luce gas consum elettric elettricit caloriferi termosif',
  piante: 'piant foglie innaff annaff fiori vaso basilico orchidea cactus giardin',
  meteo: 'meteo piove piover piogg ombrell nevic temperatur sole',
  agenda: 'agenda calendar programm appuntament',
  attivita: 'task attivit compiti',
  finemese: 'fine= resta= restano= rimane=',
  sintomi: 'sintom ammalat malato malata',
  dati: 'dati privacy spian spia sicur leggere= protett password',
  rifiutare: 'rifiut dire limiti approfitt accetto rifiuto confini',
  franchigia: 'franchig cassa malati=',
  capire: 'funzioni= funzione= uso= servi=',
  ridere: 'ridere barzell battut divertent risat spiritos scherz',
  petto: 'petto cuore infart',
  respirare: 'respir fiato',
  svenire: 'sven sangue emorrag',
};
const ROOTS: [string, string][] = Object.entries(SYN).flatMap(([c, l]) => l.split(' ').map((r) => [r, c] as [string, string])).sort((a, b) => b[0].length - a[0].length);

export const clean = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const SUFFIX = /(?:amente|azione|azioni|ando|endo|ato|ata|ati|ate|ito|ita|iti|ite|uto|uta|are|ere|ire|armi|ermi|irmi|arsi|ersi|irsi|iamo|ano|ono|issimo|issima|[aeiou])$/;
const root = (w: string) => { const r = w.length > 4 ? w.replace(SUFFIX, '') : w; return r.length >= 3 ? r.slice(0, 7) : w; };
/** parola → concetto. Le radici corte (fino a 4 lettere) valgono solo come parola quasi intera, per non scambiare «noi» con «noia». */
function concept(w: string): string {
  for (const [r, c] of ROOTS) if (r.endsWith('=') ? w === r.slice(0, -1) : w === r || (w.startsWith(r) && (r.length >= 5 || w.length - r.length <= (r.length <= 3 ? 1 : 4)))) return `#${c}`;
  return root(w);
}

/** Errori di battitura: una lettera sbagliata, in più o in meno, o due scambiate. */
function near(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** Che tipo di domanda è: chiede i TUOI numeri, una regola generale, un modo per fare o una spiegazione. Distingue «quanto ho dormito» da «quanto si deve dormire». */
function kindOf(s: string): string[] {
  const q = clean(s), k: string[] = [];
  if (/\b(quant\w+|quali|che|cosa)\b.*\b(ho|abbiamo)\b/.test(q) && !/\bho (voglia|bisogno|fame|male|mal)\b/.test(q)) k.push('~miei');
  else if (/\b(bisogna|si dev\w+|serv\w+|bastan?o?|quant\w+|fa (bene|male))\b/.test(q)) k.push('~regola');
  if (/^(cos e|cosa e|cosa sono|che cos|che vuol dire|cosa significa|come funziona)\b/.test(q)) k.push('~spiega');
  else if (/^(come|cosa (faccio|posso)|un modo|consigli)\b/.test(q)) k.push('~modo');
  return k;
}
const words = (s: string) => clean(s).split(' ').filter((w) => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w));
type Vec = Map<string, number>;
type Index = { idf: Map<string, number>; max: number; ex: Vec[][]; cen: Vec[]; vocab: Map<string, string> };
let INDEX: Index | null = null;
const unit = (v: Vec): Vec => { const n = Math.sqrt([...v.values()].reduce((a, x) => a + x * x, 0)) || 1; return new Map([...v].map(([k, x]) => [k, x / n])); };
const dot = (a: Vec, b: Vec) => { let s = 0; for (const [k, x] of a) s += x * (b.get(k) ?? 0); return s; };

function index(): Index {
  if (INDEX) return INDEX;
  const vocab = new Map<string, string>();
  const bags = TOPICS.map((t) => t.ex.map((e) => [...words(e).map((w) => { const c = concept(w); vocab.set(w, c); return c; }), ...kindOf(e)]));
  const df = new Map<string, number>();
  bags.forEach((b) => new Set(b.flat()).forEach((c) => df.set(c, (df.get(c) ?? 0) + 1)));
  const idf = new Map([...df].map(([c, n]) => [c, Math.log(1 + TOPICS.length / n)]));
  const vec = (l: string[]) => unit(new Map([...new Set(l)].map((c) => [c, idf.get(c) ?? 0])));
  const cen = bags.map((b) => { const m: Vec = new Map(); b.forEach((l) => new Set(l).forEach((c) => m.set(c, (m.get(c) ?? 0) + 1))); return unit(new Map([...m].map(([c, n]) => [c, Math.sqrt(n) * idf.get(c)!]))); });
  INDEX = { idf, max: Math.max(...idf.values()), ex: bags.map((b) => b.map(vec)), cen, vocab };
  return INDEX;
}

export type Scored = { topic: Topic; score: number };
/** Tutti gli argomenti, dal più simile. */
export function rank(text: string): Scored[] {
  const ix = index();
  const q: Vec = new Map(); let known = 0;
  for (const w of words(text)) {
    let c = concept(w);
    if (!ix.idf.has(c) && w.length >= 6) for (const [v, vc] of ix.vocab) if (v.length >= 6 && near(w, v)) { c = vc; break; }
    if (ix.idf.has(c)) known++;
    q.set(c, ix.idf.get(c) ?? ix.max * 0.75); // una parola mai vista abbassa la sicurezza: forse si parla d'altro
  }
  for (const k of kindOf(text)) q.set(k, ix.idf.get(k) ?? 0);
  /* serve almeno un concetto vero: una parola qualunque in comune («cielo», «alto») non basta */
  const solid = [...q.keys()].filter((c) => c[0] === '#' && ix.idf.has(c));
  if (!known) return [];
  const u = unit(q);
  return TOPICS.map((topic, i) => ({ topic, score: 0.6 * Math.max(...ix.ex[i]!.map((e) => dot(u, e))) + 0.4 * dot(u, ix.cen[i]!) })).filter((x, i) => x.score > 0 && (solid.some((c) => ix.cen[i]!.has(c)) || (x.score >= 0.6 && known > 1))).sort((a, b) => b.score - a.score);
}

export type Guess =
  | { kind: 'sure'; topic: Topic; score: number }
  | { kind: 'ask'; options: Topic[] }
  | { kind: 'area'; cat: Cat; options: Topic[] }
  | null;
export const SURE = 0.52, MAYBE = 0.33, GAP = 0.06;

/** Cultura generale («chi ha inventato…», «dove si trova…»): Theia non ha queste risposte, anche se una parola somiglia. */
const WORLD = /\b(chi (ha (invent|scritt|vint|dipint|scopert)\w*|era)|quando (e nat|e mort|e stat)\w*|dove si trova|come si (dice|scrive|traduce)|traduci|capitale d\w+|quanti abitanti|in che anno|che (film|lingua)|chi era|raccontami la storia|quanto costa (un|una|il|la|l)|consigliami (un|una)|scrivimi (una|un)|quanto (pesa|dista|e alt\w|e lung\w+))\b/;
/** L'argomento di una frase: sicuro, da chiedere, solo l'area, oppure niente. */
export function classify(text: string): Guess {
  if (text.length > 220) return null;
  if (WORLD.test(clean(text))) return null;
  const same = clean(text), hit = TOPICS.find((t) => t.ex.some((e) => clean(e) === same));
  if (hit) return { kind: 'sure', topic: hit, score: 1 };
  const r = rank(text), [a, b] = r;
  /* se c'è di mezzo un farmaco vince sempre la risposta prudente, anche quando si parla d'altro («vino con gli antibiotici») */
  const drug = words(text).some((w) => concept(w) === '#farmaco') && TOPICS.find((t) => t.id === 'farmaci');
  if (drug) return { kind: 'sure', topic: drug, score: 1 };
  if (!a || a.score < MAYBE) return null;
  const gap = a.score - (b?.score ?? 0);
  if (a.score >= SURE && gap >= GAP) return { kind: 'sure', topic: a.topic, score: a.score };
  if (a.score >= MAYBE + 0.07 && gap >= 0.14) return { kind: 'sure', topic: a.topic, score: a.score };
  const close = r.filter((x) => x.score >= MAYBE && a.score - x.score <= 0.15).slice(0, 3).map((x) => x.topic);
  if (close.length > 1) return { kind: 'ask', options: close };
  /* un solo candidato, poco sicuro: si mostrano le domande della stessa area */
  return { kind: 'area', cat: a.topic.cat, options: [a.topic, ...r.slice(1).map((x) => x.topic), ...TOPICS].filter((t, i, l) => t.cat === a.topic.cat && l.indexOf(t) === i).slice(0, 3) };
}
export { CAT_LABEL };

/* Quando l'argomento viene PRIMA di comandi, agenda, posti e ricette. Vale per chi chiede un parere o racconta come sta; mai per ordini, cose da segnare, numeri tuoi e domande sull'app. */
const ORDER = /^(per favore |theia |ok |mi |puoi |potresti )?(aggiung|cre[ao]|apri|segna|mett[io]|ricorda|cancell|elimina|spost|pianific|organizza |analizz|mostra|fammi|fai |invia|manda|scrivi|avvis|prenot|cerca|trova|compra|lista|prepara |imposta|avvia|leggi|chiama|devo|dovrei comprare|conta|calcola|registra|salva)/;
const LOG = /^(oggi |ieri |stamattina |stanotte )?ho (speso|pagato|bevuto|dormito|mangiato|fatto|incassato|ricevuto)\b/;
const TIMED = /\b(alle|dalle|ore) \d|\d \d\d\b|\b\d+ ?(ml|cl|franchi|chf|kcal|minuti fa)\b/;
const APP = /\b(app|lifepilot|life(task|plan|finance|health|fitness|network|score|points|club|notes|social)|task|impegn\w+|widget|premium|profilo|account|password|impostazioni|lista (della )?spesa|abbonament\w+|bollett\w+|turn[io]|calendario|agenda)\b/;
const HOWTO_APP = /\bcome (faccio a |posso |si )?(aggiung|cancell|modific|esport|import|colleg|attiv|disattiv|segn|registr|inser|ved|apr|caric|scaric|condivid)/;
const OWN = /\bcome (va|vanno|ho|sto|sta andando)\b|\b(mio|mia|miei|mie) (umore|sonno|saldo|spese|dati di|passi|media)\b/;
const PLACE = /\b(hotel|ristorant\w+|prenot\w+|ospedal\w+|farmacia|dottore vicino|vicino a)\b/;
const WHEN = /\b(domani|dopodomani|stasera|lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica|prossim\w)\b/;
const VOICE = /^(come|cosa|che|chi|perche|quant\w*|qual\w*|quando|posso|si puo|meglio|conviene|e |vorrei|voglio|sono|mi|non|ho|il mio|la mia|i miei|le mie|oggi|ieri|la notte|la sera|la mattina)\b/;
const FACT = /\b(ha|hanno|contien\w+|ci sono)\b/;
const NOT_EARLY = new Set(['cucinare', 'meteo', 'cosafai', 'interessi']);

export function early(text: string): Topic | null {
  const q = clean(text);
  if (ORDER.test(q) || LOG.test(q) || TIMED.test(q) || PLACE.test(q) || q.split(' ').length < 3) return null;
  const g = classify(text);
  if (g?.kind !== 'sure' || g.topic.ask || NOT_EARLY.has(g.topic.id)) return null;
  if (g.score < 1 && (HOWTO_APP.test(q) || OWN.test(q) || (APP.test(q) && g.topic.id !== 'privacy') || kindOf(text).includes('~miei'))) return null;
  if (WHEN.test(q) && !VOICE.test(q)) return null;
  if ((g.topic.id === 'calorie' || g.topic.id === 'proteine') && g.score < 1 && FACT.test(q)) return null;
  return g.topic;
}
/** «Non riesco a…», «mi sento…»: un racconto, non un «no» e non un impegno da mettere in agenda. */
export const tells = (text: string): boolean => { const q = clean(text); return /^(oggi |ieri |stasera |ultimamente )?(non|mi) /.test(q) && q.split(' ').length >= 4 && !TIMED.test(q) && !/\b(aggiung|segn|metti|ricorda|spost|cancell|elimin|annull)/.test(q); };
/** Un racconto o una frase con il punto di domanda che non è chiarissima: prima di metterla in agenda conviene chiedere quale argomento intendeva. */
export function unsure(text: string): boolean {
  const q = clean(text);
  if (ORDER.test(q) || LOG.test(q) || TIMED.test(q) || PLACE.test(q) || OWN.test(q) || APP.test(q) || q.split(' ').length < 4) return false;
  if (!tells(text) && !(/\?\s*$/.test(text) && !/^(come|cosa|che|chi|quant\w*|qual\w*|quando|dove)\b/.test(q))) return false;
  const g = classify(text);
  return !!g && g.kind !== 'sure' && !g.options.some((o) => o.id === 'cucinare' || (o.ask && !tells(text)));
}
