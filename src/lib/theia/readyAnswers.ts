/**
 * Le risposte già pronte di Theia: funzionano senza internet e senza AI (modulo PURO).
 * Sono testi FISSI, scritti a mano: niente numeri personali dentro, così un domani si possono anche registrare a voce.
 * Tono: calda, positiva, concreta. Niente diagnosi né consigli medici, legali o di investimento.
 */
const norm = (s: string) => ` ${s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;

export type Ready = { id: string; re: RegExp; text: string; page?: string; button?: string; /** prima si prova con i dati veri dell'utente */ late?: boolean };

const HOW = '(?:come|cosa|che|consigl\\w*|aiut\\w*|suggeriment\\w*|trucc\\w*|non riesco|non riusciamo|faccio fatica|vorrei|voglio)';
const how = (rest: string) => new RegExp(` ${HOW} .*(?:${rest})`);
const what = (rest: string) => new RegExp(` (?:spieg\\w*|cos e|cosa e|cosa sono|che cos e|che cosa e|che cosa sono|cosa significa|cosa vuol dire|come funzion\\w*) .*(?:${rest})`);
const feel = (rest: string) => new RegExp(` (?:mi sento|sono|sto|mi sto sentendo) (?:\\w+ ){0,4}(?:${rest}) `);
const either = (...r: RegExp[]) => new RegExp(r.map((x) => `(?:${x.source})`).join('|'));

export const READY: Ready[] = [
  // come stai
  { id: 'paura', re: either(feel('in ansia|ansios[oa]|agitat[oa]|in panico|preoccupat[oa]|spaventat[oa]|nervos[oa]'), / ho (?:\w+ )?(?:ansia|paura|un attacco di panico) /), page: 'mindfulness', button: 'Apri gli esercizi', text: 'Ci sono, facciamolo insieme. Appoggia bene i piedi a terra. Inspira piano dal naso contando fino a quattro, poi lascia uscire l\'aria contando fino a sei. Ripetilo cinque volte. L\'ansia sale, ma poi scende sempre. Se vuoi, dopo mi racconti cosa ti preoccupa.' },
  { id: 'giu', re: either(feel('giu|trist[ei]|a terra|abbattut[oa]|demoralizzat[oa]|depress[oa]|vuot[oa]'), / (?:giornata (?:no|storta|pesante|orribile|brutta)|brutta giornata|ho voglia di piangere) /), page: 'diary', button: 'Scrivi nel diario', text: 'Mi dispiace che oggi sia così. Grazie di avermelo detto, non devi far finta che vada tutto bene. Vuoi raccontarmi cosa è successo? Se invece adesso non hai voglia di parlare, prova una cosa piccola: un bicchiere d\'acqua, due passi, o un messaggio a una persona che ti fa stare bene. Se ti senti così da tanti giorni, parlarne con un medico o con uno psicologo può aiutarti davvero.' },
  { id: 'male', re: / (?:mi sento|sto) (?:\w+ ){0,2}male /, page: 'diary', button: 'Scrivi nel diario', text: 'Mi dispiace. È qualcosa che senti nel corpo o è più una giornata pesante? Se hai dolore al petto, fai fatica a respirare, svieni o il dolore è molto forte, non aspettare: chiama subito il 112. Se invece è il morale, sono qui: raccontami cosa è successo.' },
  { id: 'stress', re: either(feel('stressat[oa]|sotto pressione|sopraffatt[oa]|sommers[oa]|esaurit[oa]|al limite'), how('stress|rilassarmi|rilassare|calmarmi|staccare la spina')), page: 'mindfulness', button: 'Apri gli esercizi', text: 'Fermiamoci un attimo. Lascia andare le spalle e fai tre respiri lenti. Poi scegli una sola cosa da fare adesso, la più piccola: le altre le scriviamo nei task, così non devi tenerle in testa. Una alla volta ce la facciamo.' },
  { id: 'stanco', re: feel('stanc[oa]|stanchissim[oa]|sfinit[oa]|esaust[oa]|distrutt[oa]|cott[oa]|senza energie|scaric[oa]'), page: 'mindfulness', button: 'Apri gli esercizi', text: 'Il tuo corpo ti sta chiedendo una pausa, e va bene ascoltarlo. Bevi un bicchiere d\'acqua, prendi un po\' d\'aria e, se puoi, sposta a domani una cosa che non è urgente. Stasera prova ad andare a letto mezz\'ora prima. Se la stanchezza dura da settimane, parlane con il tuo medico.' },
  { id: 'solo', re: either(/ mi sento (?:\w+ ){0,3}(?:sol[oa]|isolat[oa]|incompres[oa]) /, / sono (?:\w+ )?sol[oa] $/), page: 'messagesPage', button: 'Scrivi a qualcuno', text: 'Capita di sentirsi così, anche in mezzo alla gente. Io ci sono, raccontami. E prova una cosa semplice: scrivi a una persona a cui tieni, anche solo «come stai?». Spesso dall\'altra parte fa piacere quanto a te.' },
  { id: 'rabbia', re: feel('arrabbiat[oa]|furios[oa]|incazzat[oa]|frustrat[oa]|irritat[oa]'), page: 'mindfulness', button: 'Apri gli esercizi', text: 'Ci sta. La rabbia di solito dice che per te c\'è qualcosa di importante. Prima di rispondere a qualcuno prenditi dieci minuti: cammina, o butta fuori l\'aria lentamente più volte. Poi, se vuoi, mi racconti cosa è successo e troviamo le parole giuste.' },
  { id: 'felice', re: feel('felic[ei]|content[oa]|al settimo cielo|orgoglios[oa]|euforic[oa]'), page: 'diary', button: 'Scrivi nel diario', text: 'Che bello, sono felice con te! Raccontami cosa è successo. E se ti va scrivilo nel diario: nei giorni più pesanti fa bene rileggere quelli così.' },
  // sonno
  { id: 'dormire', re: either(/ (?:non riesco a|non riesco piu a|faccio fatica a|fatico ad?) (?:dormire|addormentarmi|prendere sonno) /, new RegExp(` ${HOW} .*(?:dormire (?:meglio|bene|di piu)|addormentarmi|prendere sonno|migliorare il (?:mio )?sonno)`), / (?:consigl\w*|trucc\w*|aiut\w*) .*(?:dormire|sonno) /, / ho l insonnia | soffro d insonnia | mi sveglio (?:sempre )?(?:di notte|nel cuore della notte) /), page: 'mindfulness', button: 'Suoni ed esercizi per dormire', text: 'Ecco quello che aiuta di più. Vai a letto e svegliati sempre più o meno alla stessa ora, anche nel fine settimana. Niente caffè dal primo pomeriggio. Nell\'ultima ora luci basse e telefono lontano. Tieni la stanza fresca e buia. Se dopo una ventina di minuti sei ancora sveglio, alzati, fai qualcosa di tranquillo e torna a letto quando arriva il sonno. Se va avanti da settimane, parlane con il tuo medico.' },
  { id: 'svegliarsi', re: how('(?:svegliarmi|alzarmi) (?:presto|prima|la mattina|al mattino)'), page: 'reminders', button: 'Metti un promemoria', text: 'Fallo a piccoli passi: anticipa la sveglia di quindici minuti ogni tre o quattro giorni, e fai lo stesso con l\'ora in cui vai a letto. Metti il telefono lontano dal letto, così ti devi alzare per spegnerlo. Appena in piedi apri le tende: la luce dice al corpo che è giorno.' },
  // mente e concentrazione
  { id: 'concentrarsi', re: how('concentrarmi|concentrarsi|concentrazione|non distrarmi|studiare meglio|smettere di rimandare|procrastin\\w*'), page: 'lifetask', button: 'Apri i task', text: 'Scegli una cosa sola e dividila finché il primo passo dura cinque minuti. Metti il telefono in un\'altra stanza, poi lavora venticinque minuti e fermati cinque. Il timer lo trovi dentro ogni task, con i tre puntini. Cominciare è la parte difficile: dopo viene più facile.' },
  { id: 'motivazione', re: either(how('motivazione|motivarmi|trovare la voglia'), / non ho (?:\w+ )?(?:voglia|motivazione) /), page: 'lifetask', button: 'Apri i task', text: 'La voglia spesso arriva dopo aver cominciato, non prima. Scegli la versione più piccola di quello che devi fare: due minuti bastano. Se dopo due minuti vuoi smettere, va bene lo stesso. Quasi sempre, però, si va avanti.' },
  { id: 'abitudine', re: how('(?:nuova |buona )?abitudin\\w*'), page: 'reminders', button: 'Metti un promemoria', text: 'Attaccala a qualcosa che fai già: «dopo il caffè, scrivo una riga». Rendila così piccola che non puoi dire di no, e segnala ogni volta che la fai. Se salti un giorno non è un problema: conta riprendere il giorno dopo.' },
  { id: 'organizzarsi', re: how('organizzarmi|organizzare (?:la |le |il )?(?:mia |mie |mio )?(?:giornat\\w*|tempo|vita)|gestire (?:meglio )?il (?:mio )?tempo'), page: 'plan', button: 'Apri il Plan', text: 'La sera scegli le tre cose importanti di domani, non di più. Metti la più difficile nel momento in cui hai più energia e lascia un po\' di spazio vuoto per gli imprevisti. Le cose da due minuti falle subito. Al resto pensa il Plan: io ti avviso se due impegni si sovrappongono.' },
  { id: 'telefono', re: how('(?:usare meno|meno tempo (?:al|sul)|staccarmi dal|smettere di guardare il) (?:il )?telefono'), text: 'Togli le notifiche che non arrivano da persone vere, metti i social lontano dalla prima schermata e scegli un posto dove il telefono dorme, che non sia il comodino. Poi decidi prima cosa farai al suo posto: è molto più facile sostituire che togliere.' },
  // cibo
  { id: 'mangiare', re: how('mangiare (?:meglio|sano|piu sano|bene)|alimentazione (?:sana|migliore|equilibrata)|dieta equilibrata'), page: 'recipes', button: 'Apri le ricette', text: 'Parti dal piatto: metà verdura, un quarto cereali meglio se integrali, un quarto proteine come legumi, pesce, uova o carne magra. Acqua invece delle bibite. Non togliere tutto in una volta: cambia un pasto alla settimana, dura molto di più. Se hai una malattia o prendi farmaci, chiedi prima al tuo medico.' },
  { id: 'dimagrire', re: how('dimagrir\\w*|perdere (?:peso|chili|qualche chilo)'), page: 'lifefitness', button: 'Apri LifeFitness', text: 'Piano è meglio che in fretta. Più verdura e proteine, porzioni un po\' più piccole, poche bibite e alcol, e movimento quasi ogni giorno, anche solo camminare. Le diete lampo di solito fanno riprendere tutto. Per un piano su misura, soprattutto se hai problemi di salute, senti un medico o un dietista. Io ti aiuto a seguirlo.' },
  { id: 'proteine', re: what('protein\\w*'), page: 'recipes', button: 'Apri le ricette', text: 'Le proteine sono i mattoncini del corpo: servono a muscoli, pelle e difese. Le trovi in legumi, uova, pesce, carne, latticini, tofu e frutta secca. Conviene metterne un po\' in ogni pasto: aiutano anche a sentirsi sazi più a lungo.' },
  { id: 'calorie', re: what('calori\\w*'), page: 'fitnessMeal', button: 'Aggiungi un pasto', text: 'Le calorie misurano l\'energia del cibo. Se ne mangi più di quante ne usi, il corpo le mette da parte; se ne mangi meno, usa le riserve. Però non dicono tutto: cento calorie di frutta e cento di caramelle non ti saziano allo stesso modo. Guarda anche fibre e proteine.' },
  { id: 'spreco', re: how('sprecare (?:meno )?(?:il )?cibo|non buttare (?:il )?cibo|spreco'), page: 'fitnessFridge', button: 'Apri il frigo', text: 'Metti davanti quello che scade prima, congela il pane e gli avanzi in porzioni piccole, e una sera alla settimana cucina solo con quello che c\'è già. Nel frigo dell\'app segni cosa hai, così non compri doppio.' },
  // movimento
  { id: 'allenarsi', re: how('(?:iniziare|cominciare|inizio|comincio|riprendere) (?:ad |a )?(?:allenarmi|l allenamento|fare sport|muovermi|correre|la corsa|palestra)|fare piu (?:sport|movimento)'), page: 'lifefitness', button: 'Apri LifeFitness', text: 'Comincia facile: due o tre volte alla settimana, venti minuti, a un ritmo in cui riesci ancora a parlare. Per la corsa alterna un minuto di corsa e due di camminata. Aumenta poco alla volta e lascia un giorno di riposo in mezzo. Se hai dolori al petto, problemi di cuore o sei fermo da anni, senti prima il medico.' },
  { id: 'riscaldamento', re: either(how('riscaldamento|riscaldarmi|scaldarmi|stretching'), what('riscaldamento|stretching')), page: 'lifefitness', button: 'Apri LifeFitness', text: 'Prima di allenarti bastano cinque minuti: cammina veloce o fai le scale, poi giri di braccia, di spalle e di bacino, e qualche piegamento sulle gambe lento. Gli allungamenti tenuti a lungo lasciali alla fine. Se qualcosa fa male in modo acuto, fermati.' },
  { id: 'schiena', re: / (?:ho|mi fa(?:nno)?) (?:\w+ ){0,3}(?:mal di schiena|male (?:la |alla )?schiena|male il collo|mal di collo|dolore al(?:la)? (?:schiena|collo)) /, page: 'mindfulness', button: 'Apri gli esercizi', text: 'Mi dispiace. Spesso aiuta muoversi piano invece di stare fermi: alzati ogni mezz\'ora, cammina un po\', sciogli spalle e bacino senza forzare. Se il dolore è forte, scende lungo la gamba, è arrivato dopo una caduta o dura più di qualche giorno, fatti vedere da un medico.' },
  { id: 'acqua', re: either(how('bere piu acqua|bere di piu|ricordarmi di bere'), / perche (?:\w+ )?(?:bere|bisogna bere) /), page: 'fitnessWater', button: 'Segna l\'acqua', text: 'Tieni una bottiglia sempre in vista e legala a quello che fai già: un bicchiere appena sveglio, uno a ogni pasto, uno quando torni a casa. Se il sapore ti annoia, aggiungi limone o menta. Se vuoi ti avviso io: scrivimi «ricordami di bere ogni 2 ore».' },
  // soldi
  { id: 'interesse', re: what('interess\\w* (?:compost\\w*)|interesse|interessi'), page: 'lifefinance', button: 'Apri LifeFinance', text: 'L\'interesse è il prezzo dei soldi nel tempo. Composto vuol dire che guadagni interessi anche sugli interessi già maturati. Esempio: 1.000 al 5% diventano 1.050 dopo un anno e 1.102,50 dopo due, perché il secondo anno il 5% si calcola su 1.050. Con tanti anni la differenza diventa grande. Attenzione: con i debiti funziona allo stesso modo, ma contro di te.' },
  { id: 'inflazione', re: what('inflazione'), page: 'lifefinance', button: 'Apri LifeFinance', text: 'L\'inflazione è l\'aumento dei prezzi nel tempo. Se è del 2%, quello che oggi costa 100 fra un anno costa circa 102. I soldi sul conto sono sempre gli stessi, ma comprano un po\' meno.' },
  { id: 'budget', re: either(what('budget'), how('(?:fare|creare|gestire|tenere) (?:un |il )?(?:mio )?budget')), page: 'monthPlan', button: 'Apri il piano del mese', text: 'Un budget è decidere prima dove vanno i soldi, invece di chiedersi dopo dove sono finiti. Una regola semplice per cominciare: circa metà per le cose necessarie, un terzo o poco meno per quelle che ti piacciono, e il resto da parte. Poi la adatti alla tua vita: se l\'affitto è alto, le parti cambiano.' },
  { id: 'emergenza', re: either(what('fondo (?:di )?emergenza'), how('fondo (?:di )?emergenza')), page: 'lifefinance', button: 'Apri LifeFinance', text: 'È una somma da parte per gli imprevisti: il dentista, l\'auto, un mese senza lavoro. Molti puntano a tre mesi di spese, ma anche una piccola cifra fa già la differenza. Tienila separata dai soldi di tutti i giorni e falla crescere con un versamento automatico, anche piccolo.' },
  { id: 'risparmiare', late: true, re: how('risparmiar\\w*|mettere via|mettere da parte|spendere (?:di )?meno'), page: 'lifefinance', button: 'Apri LifeFinance', text: 'Il trucco che funziona meglio: metti via i soldi appena arriva lo stipendio, non a fine mese. Poi guarda gli abbonamenti: quelli che non usi da un mese puoi disdirli. Per gli acquisti non necessari aspetta un giorno: tante volte la voglia passa. Nella pagina Finance vedi dove va la maggior parte dei tuoi soldi.' },
  { id: 'franchigia', re: what('franchigia'), page: 'lifefinance', button: 'Apri LifeFinance', text: 'La franchigia è la parte che paghi tu prima che paghi l\'assicurazione. Se è 300 e la spesa è 1.000, i primi 300 sono tuoi. Di solito una franchigia più alta vuol dire un premio mensile più basso: conviene a chi ha poche spese, ma devi avere quella cifra da parte. I dettagli esatti sono nella tua polizza.' },
  { id: 'lordo', re: what('(?:lord\\w*|nett\\w*)'), page: 'payroll', button: 'Apri le buste paga', text: 'Il lordo è lo stipendio scritto nel contratto. Il netto è quello che arriva sul conto, dopo aver tolto contributi e, a seconda di dove lavori, imposte e assicurazioni. Nella busta paga trovi ogni trattenuta riga per riga.' },
  // lavoro
  { id: 'colloquio', re: how('colloqui\\w*'), text: 'Prepara tre cose: due minuti su chi sei, tre esempi concreti di problemi che hai risolto, e due domande da fare tu a loro. Leggi bene l\'annuncio e collega ogni richiesta a un tuo esempio. Provalo ad alta voce almeno una volta: fa molta più differenza che ripassarlo in testa.' },
  { id: 'aumento', re: how('(?:chiedere|avere|ottenere) (?:un |l )?aumento'), text: 'Vai con i fatti, non con il bisogno: scrivi tre risultati dell\'ultimo anno, se puoi con dei numeri. Informati su quanto si guadagna per lo stesso ruolo nella tua zona. Chiedi un incontro apposta, di\' una cifra precisa e poi lascia parlare l\'altra persona. Se la risposta è «non ora», chiedi cosa serve e fissate una data.' },
  // casa
  { id: 'pulizie', re: how('(?:tenere|mantenere) (?:in ordine |pulita )?(?:la )?casa|(?:organizzare|dividere|fare) le (?:pulizie|faccende)'), page: 'lifetask', button: 'Apri i task', text: 'Meglio poco e spesso: dieci minuti al giorno invece di tutto il sabato. Una stanza al giorno, sempre lo stesso giorno. Se vivi con altre persone dividete per compito, non a voce: nella sezione Casa dei task vedete tutti chi fa cosa.' },
  // chi sei
  { id: 'ciao', re: /^ (?:ciao|salve|hey|ehi|buongiorno|buonasera|buon pomeriggio|hi|hello)(?: theia)?(?: come (?:stai|va))? $/, text: 'Ciao! Che bello sentirti. Dimmi pure: posso guardare la tua giornata, segnare qualcosa, controllare le spese, oppure possiamo semplicemente parlare un po\'.' },
  { id: 'notte', re: /^ (?:buonanotte|buona notte)(?: theia)? $/, page: 'mindfulness', button: 'Suoni per dormire', text: 'Buonanotte! Quello che è rimasto da fare può aspettare domani. Se vuoi, ti lascio i suoni per addormentarti.' },
  { id: 'grazie', re: /^ (?:grazie|grazie mille|ti ringrazio|thanks|thank you)(?: theia)? $/, text: 'Di niente, mi fa piacere! Sono qui quando ti servo.' },
  { id: 'offline', re: / (?:funzion\w*|rispond\w*|va|vai|lavor\w*|parl\w*) (?:\w+ ){0,3}(?:senza (?:internet|rete|connessione)|offline) /, text: 'Sì! Senza internet posso leggere i tuoi dati, creare impegni, task e promemoria, aggiornare la lista della spesa, cercare ricette e rispondere a tante domande comuni. Mi serve la rete solo per le domande molto aperte e per leggere foto e documenti.' },
];

export function readyAnswer(text: string, late = false): Ready | null {
  if (text.length > 160) return null; // un racconto lungo merita più di una frase già scritta
  const n = norm(text);
  if (/ (?:ospedale|pronto soccorso|farmacia|dottore|ambulanza|hotel|albergo|ristorante|prenot\w*) /.test(n)) return null; // cerca un posto o un aiuto vero: se ne occupa la ricerca
  return READY.find((r) => !!r.late === late && r.re.test(n)) ?? null;
}

/** Una domanda aperta («perché il cielo è blu?»), non un comando dell'app. */
export function isOpenQuestion(text: string): boolean {
  return /\?\s*$/.test(text) || /^ (?:spieg\w*|perche|cos|cosa|che cos|come|chi|quando|quanto|quale|quali|dove|parlami|raccontami|dimmi|traduci|scrivimi|consigliami) /.test(norm(text));
}

/** «aggiungi latte, uova e pane alla lista della spesa»: gli articoli. null = la frase chiede altro. */
export type ShopAdd = { name: string; qty?: number; unit?: 'g' | 'ml' | 'pz' };
const LIST = "(?:(?:al|nel|sul|per)la|la|in|a|nella mia|alla mia|sulla mia)?\\s*lista\\s+(?:(?:della|per la|di)\\s+)?spesa";
const VERB = '(?:aggiung\\w*|metti\\w*|mettere|inserisc\\w*|segna\\w*|scriv\\w*|aggiorna)';
const POLITE = "^(?:theia[,\\s]+)?(?:per favore[,\\s]+)?(?:(?:mi )?(?:puoi|potresti|vorrei|voglio|devo)\\s+)?";
const NOT_ITEMS = /\b(quello che|quel che|cio che|ciò che|tutto|ingredient\w*|piano|manca\w*|finend\w*|finit\w*|ricett\w*)\b/i;
const UNITS: Record<string, [number, 'g' | 'ml' | 'pz']> = { kg: [1000, 'g'], chilo: [1000, 'g'], chili: [1000, 'g'], g: [1, 'g'], gr: [1, 'g'], grammi: [1, 'g'], etto: [100, 'g'], etti: [100, 'g'], l: [1000, 'ml'], litro: [1000, 'ml'], litri: [1000, 'ml'], ml: [1, 'ml'], pz: [1, 'pz'], pezzi: [1, 'pz'] };
const WORDS: Record<string, number> = { un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, dieci: 10 };

function item(raw: string): ShopAdd | null {
  let s = raw.trim().replace(/^(?:anche|pure)\s+/i, '').replace(/^(?:dell'|l'|un po' di|un po di|dello|della|degli|delle|dei|del|gli|il|lo|la|le|i)\s*(?=\S)/i, (m) => (/'$/.test(m) || /\s$/.test(m) ? '' : m)).trim();
  if (!s) return null;
  const m = /^(\d+(?:[.,]\d+)?|un|uno|una|due|tre|quattro|cinque|sei|dieci)\s*(kg|chilo|chili|grammi|gr|g|etto|etti|litri|litro|l|ml|pezzi|pz)?\s+(?:(?:di|d')\s*)?(.+)$/i.exec(s);
  let qty: number | undefined, unit: ShopAdd['unit'];
  if (m) {
    const v = WORDS[m[1].toLowerCase()] ?? Number(m[1].replace(',', '.'));
    const u = m[2] ? UNITS[m[2].toLowerCase()] : ([1, 'pz'] as [number, 'pz']);
    if (v > 0 && v < 10000) { qty = Math.round(v * u[0]); unit = u[1]; s = m[3].trim(); }
  }
  s = s.replace(/[.!?]+$/, '').trim();
  if (!s || s.length > 60) return null;
  return { name: s[0].toUpperCase() + s.slice(1), ...(qty ? { qty, unit } : {}) };
}

export function parseShopAdd(text: string): ShopAdd[] | null {
  const s = text.trim().replace(/[’`]/g, "'").replace(/\s+/g, ' ');
  const a = new RegExp(`${POLITE}${VERB}\\s+(.+?)\\s+${LIST}[\\s.!?]*$`, 'i').exec(s);
  const b = a ? null : new RegExp(`${POLITE}${VERB}\\s+${LIST}\\s*[:,]?\\s+(.+)$`, 'i').exec(s);
  const body = (a ?? b)?.[1];
  if (!body || NOT_ITEMS.test(body)) return null;
  const out = body.split(/\s*[,;]\s*|\s+(?:e|ed)\s+/i).map(item).filter((x): x is ShopAdd => !!x);
  return out.length ? out.slice(0, 30) : null;
}
