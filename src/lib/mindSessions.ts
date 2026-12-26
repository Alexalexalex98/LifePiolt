/**
 * Sessioni guidate e programmi di benessere mentale (testi originali di LifePilot, modulo PURO).
 * Ogni sessione riproduce nei passaggi essenziali un protocollo descritto nella letteratura (MBSR, MBCT, respirazione lenta, rilassamento muscolare progressivo,
 * terapia cognitivo-comportamentale dell'insonnia, compassione verso di sé…); le fonti sono indicate. Sono strumenti di autoaiuto: non sostituiscono una terapia
 * e non curano disturbi. Se i sintomi sono forti o durano da settimane, il primo passo è parlarne con un medico o uno psicologo.
 */
import type { VoiceStyle } from './mindLibrary.ts';
import { GUIDE_SEC } from './mindGuideSec.ts';
import { VARIANTS, type Ref } from './guideVariants.ts';
import { SCRIPTS } from './guideScripts.ts';

export type Beat = { say?: string; pause?: number; /** durata vera della registrazione, in secondi */ sec?: number; /** silenzio che non si allunga */ hold?: boolean; };
/** Quanto si racconta: cambiano le frasi (vedi guideVariants.ts), non le pause. */
export type Length = 'breve' | 'normale' | 'lunga';
export const LENGTHS: Length[] = ['breve', 'normale', 'lunga'];
export type Pace = { in: number; hold1?: number; out: number; hold2?: number };
export type Kind = 'respiro' | 'corpo' | 'mente' | 'sonno' | 'cuore' | 'lavoro' | 'focus';
export type Session = { id: string; title: string; minutes: number; kind: Kind; style: VoiceStyle; /** ritmo del cerchio che respira */ pace?: Pace; beats: Beat[]; why: string; ambient?: 'natura' | 'musica' | 'meditazione' | 'rumori'; /** voce registrata; senza, la sessione si legge */ voice?: 'giulia' | 'livio'; /** secondi di breve, normale, lunga */ lengths?: [number, number, number] };
export type Program = { id: string; title: string; subtitle: string; color: string; level: 'Base' | 'Intermedio'; sessions: string[]; basedOn: string[] };

const CPS = 13.5; // caratteri al secondo della voce, calma
/** Scala le pause in modo che la sessione duri davvero `minutes`: le frasi restano, il silenzio fa la differenza. */
const talk = (b: Beat): number => (b.say ? b.sec ?? b.say.length / CPS : 0);
export function fit(beats: Beat[], minutes: number): Beat[] {
  const say = beats.reduce((a, b) => a + talk(b) + (b.hold ? b.pause ?? 0 : 0), 0);
  const pauses = beats.reduce((a, b) => a + (b.hold ? 0 : b.pause ?? 0), 0);
  const free = Math.max(0, minutes * 60 - say);
  const k = pauses > 0 ? free / pauses : 1;
  return beats.map((b) => (b.pause != null && !b.hold ? { pause: Math.max(1, Math.round(b.pause * k)) } : b));
}
const S = (say: string, pause = 6): Beat[] => [{ say }, { pause }];
const lines = (arr: string[], pause = 6): Beat[] => arr.flatMap((l) => S(l, pause));

function breathing(o: { id: string; title: string; minutes: number; kind?: Kind; style?: VoiceStyle; pace: Pace; intro: string[]; cues: string[]; outro: string[]; why: string; ambient?: Session['ambient'] }): Session {
  const mid: Beat[] = []; const total = o.minutes * 60;
  const introT = o.intro.reduce((a, l) => a + l.length / CPS + 5, 0); const outroT = o.outro.reduce((a, l) => a + l.length / CPS + 5, 0);
  const slot = Math.max(25, (total - introT - outroT) / o.cues.length);
  o.cues.forEach((c) => { mid.push({ say: c }, { pause: Math.max(8, slot - c.length / CPS) }); });
  return { id: o.id, title: o.title, minutes: o.minutes, kind: o.kind ?? 'respiro', style: o.style ?? 'calma', pace: o.pace, ambient: o.ambient, why: o.why, beats: fit([...lines(o.intro, 5), ...mid, ...lines(o.outro, 5)], o.minutes) };
}

const BODY = ['i piedi: le dita, la pianta, i talloni', 'le caviglie e i polpacci', 'le ginocchia e le cosce', 'il bacino e la parte bassa della schiena', 'la pancia, che si muove con il respiro', 'il petto e le costole', 'la schiena, fino tra le scapole', 'le mani: le dita, i palmi, i polsi', 'le braccia e le spalle', 'il collo e la gola', 'la mandibola, la lingua, le guance', 'gli occhi e la fronte', 'tutta la testa'];
function bodyScan(o: { id: string; title: string; minutes: number; sleep?: boolean; why: string }): Session {
  const intro = o.sleep
    ? ['Sdraiati comodo, al buio o con la luce molto bassa. Non devi fare niente: ti accompagno io.', 'Fai due respiri lenti, e lascia che il peso del corpo vada tutto nel materasso.']
    : ['Sdraiati o siediti in modo che il corpo sia ben sostenuto. Chiudi gli occhi, o abbassa lo sguardo.', 'Per i prossimi minuti porterai l\'attenzione, una parte alla volta, alle sensazioni del corpo. Non devi cambiare niente né sentire qualcosa di speciale: è sufficiente notare quello che c\'è, anche se è poco o è neutro.'];
  const mid = BODY.flatMap((p) => S(o.sleep ? `Porta l'attenzione a ${p}. Lascia che si faccia pesante e morbida.` : `Porta l'attenzione a ${p}. Nota le sensazioni che ci sono: contatto, calore, pressione, formicolio, oppure niente. Va bene qualunque cosa.`, o.sleep ? 14 : 12));
  const outro = o.sleep
    ? ['Ora senti il corpo intero, pesante e sostenuto. Non c\'è nient\'altro da fare. Lascia che il sonno arrivi quando vuole.']
    : ['Ora allarga l\'attenzione al corpo intero, come un unico respiro.', 'Se la mente è andata altrove, è normale e succede a tutti. Ogni volta che te ne accorgi e torni, stai allenando proprio questa abilità.', 'Quando sei pronto, muovi le dita, fai un respiro profondo e riapri gli occhi.'];
  return { id: o.id, title: o.title, minutes: o.minutes, kind: o.sleep ? 'sonno' : 'corpo', style: o.sleep ? 'sonno' : 'calma', ambient: o.sleep ? 'musica' : 'natura', why: o.why, beats: fit([...lines(intro, 6), ...mid, ...lines(outro, 8)], o.minutes) };
}

const GROUPS: [string, string][] = [['le mani e gli avambracci: stringi i pugni', 'mani e braccia'], ['la parte alta delle braccia: piega i gomiti e contrai i bicipiti', 'i bicipiti'], ['la fronte: aggrottala, alzando le sopracciglia', 'la fronte'], ['gli occhi e le guance: stringi gli occhi e arriccia il naso', 'occhi e naso'], ['la mandibola: stringi piano i denti', 'la mandibola'], ['il collo e le spalle: alzale verso le orecchie', 'collo e spalle'], ['il petto e la schiena: porta indietro le scapole, inspirando', 'petto e schiena'], ['la pancia: contrai i muscoli addominali', 'la pancia'], ['i glutei e le cosce: stringi', 'glutei e cosce'], ['i polpacci e i piedi: punta le dita dei piedi verso di te', 'polpacci e piedi']];
function pmr(o: { id: string; title: string; minutes: number; sleep?: boolean; why: string }): Session {
  const intro = ['Questo esercizio si chiama rilassamento muscolare progressivo. Per ogni gruppo di muscoli li contrai per cinque secondi, con una tensione decisa ma non dolorosa, e poi li lasci andare di colpo, notando la differenza.', 'Se un punto ti fa male o ha avuto un infortunio, salta la contrazione e limitati a rilassarlo. Mettiti comodo. Fai un respiro lento.'];
  const mid = GROUPS.flatMap(([cue, name]) => [{ say: `Ora, ${cue}. Contrai… tieni… cinque secondi.` }, { pause: 5 }, { say: `E rilascia. Lascia andare ${name}. Nota il calore, la differenza tra teso e sciolto.` }, { pause: o.sleep ? 14 : 12 }] as Beat[]);
  const outro = ['Ora senti tutto il corpo pesante e sciolto. Fai tre respiri lenti, espirando più a lungo di quanto inspiri.', o.sleep ? 'Resta così. Non devi fare niente: il sonno arriva da solo.' : 'Quando sei pronto, riapri gli occhi, e muoviti piano.'];
  return { id: o.id, title: o.title, minutes: o.minutes, kind: o.sleep ? 'sonno' : 'corpo', style: o.sleep ? 'sonno' : 'calma', ambient: 'musica', why: o.why, beats: fit([...lines(intro, 5), ...mid, ...lines(outro, 8)], o.minutes) };
}

function scripted(o: { id: string; title: string; minutes: number; kind: Kind; style?: VoiceStyle; ambient?: Session['ambient']; why: string; lines: string[] }): Session {
  return { id: o.id, title: o.title, minutes: o.minutes, kind: o.kind, style: o.style ?? 'calma', ambient: o.ambient, why: o.why, beats: fit(lines(o.lines, 8), o.minutes) };
}

const FIN = 'Aprendo gli occhi, porta con te la calma che hai trovato.';

const BASE: Session[] = [
  /* ---- Iniziare a meditare (MBSR / MBCT) ---- */
  breathing({ id: 'm1-respiro', title: 'Ancorarsi al respiro', minutes: 5, pace: { in: 4, out: 6 }, why: 'La respirazione consapevole è la pratica di base di MBSR e MBCT: si usa il respiro come punto di appoggio per l\'attenzione.', ambient: 'natura',
    intro: ['Siediti con la schiena dritta ma non rigida, i piedi a terra. Chiudi gli occhi o abbassa lo sguardo.', 'Per qualche minuto porterai l\'attenzione al respiro, dove lo senti di più: alle narici, al petto o alla pancia. Non devi respirare in modo speciale: lascia che il respiro sia come è.'],
    cues: ['Nota la sensazione dell\'aria che entra e quella che esce.', 'La mente andrà altrove: è normale, è quello che fanno le menti. Quando te ne accorgi, torna al respiro, senza giudicarti.', 'Ogni volta che torni, stai rafforzando l\'attenzione. Non esiste una meditazione sbagliata.', 'Segui ancora il respiro: dentro, e fuori.'], outro: ['Allarga l\'attenzione ai suoni nella stanza e al corpo seduto.', FIN] }),
  bodyScan({ id: 'm2-corpo', title: 'Il corpo, un pezzo alla volta', minutes: 10, why: 'La scansione del corpo è il cuore dell\'MBSR: allena a notare le sensazioni invece di reagire subito.' }),
  scripted({ id: 'm3-suoni', title: 'Suoni e pensieri', minutes: 7, kind: 'mente', ambient: 'natura', why: 'Nella meditazione a consapevolezza aperta si osserva ciò che arriva (suoni, pensieri) senza inseguirlo, come nell\'MBCT.', lines: [
    'Siediti comodo e fai qualche respiro lento. Per questa pratica non c\'è niente da seguire in particolare.', 'Apri l\'attenzione ai suoni. Non cercare di capire cosa sono: ascolta come se fossero musica, con le loro altezze, i loro volumi, le pause.', 'Nota i suoni lontani e quelli vicini, e i silenzi tra uno e l\'altro.', 'Quando arriva un pensiero, nota che c\'è, dagli un nome semplice (per esempio: progetto, ricordo, preoccupazione) e torna a sentire i suoni.', 'I pensieri sono eventi della mente, come i suoni: arrivano e passano.', 'Resta ancora un momento in ascolto, senza far niente.', 'Quando sei pronto, riporta l\'attenzione al respiro e al corpo seduto.'] }),
  scripted({ id: 'm4-cammino', title: 'Camminare con attenzione', minutes: 6, kind: 'corpo', style: 'vivace', ambient: 'natura', why: 'La camminata consapevole è una pratica formale di MBSR: porta l\'attenzione alle sensazioni del movimento.', lines: [
    'Scegli un tratto di dieci o quindici passi, dentro casa o fuori. Parti in piedi, fermo, e senti il peso sui piedi.', 'Inizia a camminare lentamente. Nota il tallone che si appoggia, il peso che passa sulla pianta, le dita che si staccano.', 'Senti le gambe che si muovono e le braccia che accompagnano. Se la mente va altrove, torna alla sensazione dei piedi.', 'Alla fine del tratto fermati, respira, gira lentamente e riparti.', 'Continua così, con curiosità, come se camminassi per la prima volta.'] }),
  breathing({ id: 'm5-spazio3', title: 'Spazio di respiro di tre minuti', minutes: 3, pace: { in: 4, out: 5 }, why: 'È la mini-pratica dell\'MBCT (Segal, Williams, Teasdale): tre passi per fermarsi nei momenti difficili.',
    intro: ['Primo passo: accorgersi. Siediti dritto e chiediti: cosa c\'è adesso? Quali pensieri, quali emozioni, quali sensazioni nel corpo? Nominale, senza cambiarle.'], cues: ['Secondo passo: raccogliersi. Porta tutta l\'attenzione al respiro, alla pancia che si alza e si abbassa. Dentro, e fuori.', 'Resta con il respiro. È un punto fermo nel presente.'], outro: ['Terzo passo: allargare. Estendi l\'attenzione al corpo intero, alla postura, al viso, come se il respiro avesse uno spazio intorno.', 'Porta questa apertura nel prossimo momento della giornata.'] }),
  scripted({ id: 'm6-mangiare', title: 'Mangiare con attenzione', minutes: 5, kind: 'mente', why: 'L\'esercizio dell\'uvetta, usato in MBSR, allena l\'attenzione ai sensi con un gesto quotidiano.', lines: [
    'Prendi un piccolo pezzo di cibo: un\'uvetta, una nocciola, un quadratino di cioccolato. Guardalo come se non l\'avessi mai visto: colori, forma, luce.', 'Prendilo in mano. Senti il peso, la consistenza. Avvicinalo al naso e nota l\'odore.', 'Portalo alla bocca, senza masticare. Senti come reagisce la bocca, la lingua, la saliva.', 'Ora mastica lentamente. Nota il sapore, come cambia, la consistenza che si trasforma.', 'Quando senti che è il momento, ingoia, e segui la sensazione finché scompare.', 'Cosa hai notato che di solito ti sfugge?'] }),
  bodyScan({ id: 'm7-corpo15', title: 'Scansione del corpo completa', minutes: 15, why: 'La versione lunga della scansione del corpo, come nel corso MBSR di otto settimane.' }),

  /* ---- Calmare l'ansia ---- */
  breathing({ id: 'a1-sei', title: 'Respiro lento: sei respiri al minuto', minutes: 5, pace: { in: 5, out: 5 }, why: 'Respirare a circa sei atti al minuto è il ritmo usato nella biofeedback della variabilità cardiaca (Lehrer & Gevirtz, 2014) e tende a calmare.', ambient: 'musica',
    intro: ['Siediti comodo. Inspira dal naso e segui il cerchio: si espande mentre inspiri, si restringe mentre espiri.', 'Il ritmo è semplice: cinque secondi dentro, cinque secondi fuori. Respira piano, senza forzare.'], cues: ['Lascia che la pancia si muova con il respiro.', 'Spalle morbide. Mandibola sciolta.', 'Se perdi il ritmo, riparti dal prossimo respiro.', 'Continua così. Il corpo sa farlo.'], outro: ['Lascia andare il ritmo e respira come viene.', 'Nota come ti senti adesso rispetto a prima.'] }),
  breathing({ id: 'a2-sospiro', title: 'Il sospiro ciclico', minutes: 3, pace: { in: 2, hold1: 1, out: 6 }, why: 'In uno studio con respirazioni brevi giornaliere (Balban et al., 2023), il sospiro ciclico ha migliorato l\'umore più della meditazione.',
    intro: ['Il sospiro ciclico ha due inspirazioni dal naso e una lunga espirazione dalla bocca.', 'Inspira profondamente dal naso. Poi, subito, una seconda piccola inspirazione per riempire ancora i polmoni. Poi espira lentamente dalla bocca, finché sei vuoto.'], cues: ['Segui il cerchio: dentro, ancora un po\', e fuori lentamente.', 'Lascia che l\'espirazione sia la parte più lunga e più morbida.', 'Ripeti, senza fretta.'], outro: ['Torna a respirare normalmente. Senti il petto, le spalle, il viso.'] }),
  scripted({ id: 'a3-54321', title: 'Torna al presente: 5-4-3-2-1', minutes: 4, kind: 'mente', why: 'Una tecnica di radicamento usata nella pratica clinica: riporta l\'attenzione dai pensieri ai sensi.', lines: [
    'Fermati. Appoggia i piedi a terra e senti il pavimento. Fai un respiro più lento.', 'Guardati intorno e nomina, a voce alta o dentro di te, cinque cose che vedi.', 'Ora quattro cose che puoi toccare: la stoffa, il tavolo, la tua mano. Toccale davvero.', 'Tre suoni che senti, vicini o lontani.', 'Due odori. Se non ne senti, ricordane due.', 'Un sapore, o un respiro profondo.', 'Sei qui, adesso. Nota come si sente il corpo rispetto a pochi minuti fa.'] }),
  scripted({ id: 'a4-onda', title: 'Cavalcare l\'onda', minutes: 6, kind: 'mente', ambient: 'natura', why: 'Nell\'approccio di accettazione (ACT) e nel surfing delle voglie (Bowen & Marlatt) si osservano le sensazioni come onde che salgono e scendono.', lines: [
    'Siediti con i piedi a terra. Porta l\'attenzione a ciò che senti ora nel corpo, quello che ti sembra ansia: dove la senti?', 'Descrivila con curiosità: che forma ha, quanto è grande, ha un peso, una temperatura?', 'Immagina che sia un\'onda. Le onde salgono, raggiungono un picco, e scendono. Non devi fermarla: puoi stare sopra, come su una tavola.', 'Respira lentamente intorno alla sensazione, lasciandole spazio.', 'Nota cosa succede mentre la osservi: cambia? Si sposta? Resta uguale?', 'Anche se resta, tu non sei la sensazione: sei chi la osserva.', 'Quando sei pronto, torna con lo sguardo nella stanza.'] }),
  pmr({ id: 'a5-pmr', title: 'Rilassamento muscolare progressivo', minutes: 14, why: 'Contrarre e rilasciare i gruppi muscolari (Jacobson, 1938; Bernstein & Borkovec, 1973) è un metodo classico per ridurre la tensione e l\'ansia.' }),
  scripted({ id: 'a6-preoccupazioni', title: 'Il tempo delle preoccupazioni', minutes: 8, kind: 'mente', why: 'Il controllo dello stimolo per la preoccupazione (Borkovec et al., 1983) concentra le preoccupazioni in un momento scelto della giornata.', lines: [
    'Questa tecnica funziona così: scegli ogni giorno un momento fisso, di quindici minuti, per preoccuparti, non a ridosso del sonno.', 'Durante il resto della giornata, quando arriva una preoccupazione, non la combatti: la annoti in due parole e le dici: ci penso nel mio tempo.', 'Ora, adesso, prendi un foglio o le note del telefono. Scrivi le preoccupazioni che hai in testa, una per riga.', 'Accanto a ognuna, scrivi se c\'è un piccolo passo che puoi fare. Se c\'è, segnalo. Se non dipende da te, scrivi: non dipende da me.', 'Ora scegli a che ora sarà il tuo tempo delle preoccupazioni di domani, e mettilo in agenda.', 'Quando una preoccupazione tornerà, ricorda: l\'ho annotata, ci penso alle sei.'] }),
  scripted({ id: 'a7-pensiero', title: 'Un pensiero non è un fatto', minutes: 6, kind: 'mente', why: 'La defusione cognitiva (ACT) e la ristrutturazione (CBT) aiutano a guardare un pensiero come un\'ipotesi.', lines: [
    'Pensa a un pensiero che ti preoccupa, e scrivilo in una frase, per esempio: andrà male.', 'Ora ripetilo aggiungendo: ho il pensiero che andrà male. E poi: mi accorgo di avere il pensiero che andrà male. Senti la distanza?', 'Chiediti: quali prove ho a favore? E quali contro? Cosa direi a un amico che avesse lo stesso pensiero?', 'Qual è una lettura più equilibrata, che tenga conto di tutto?', 'Nota quanto ci credi adesso rispetto a prima.'] }),

  /* ---- Dormire meglio (CBT-I) ---- */
  scripted({ id: 's1-winddown', title: 'Wind Down: prepararsi a dormire', minutes: 10, kind: 'sonno', style: 'sonno', ambient: 'musica', why: 'Una routine costante e rilassante prima di dormire fa parte dell\'igiene del sonno nella terapia cognitivo-comportamentale dell\'insonnia.', lines: [
    'La giornata sta finendo. Per qualche minuto puoi mettere da parte tutto. Abbassa le luci e metti lo schermo lontano.', 'Fai un respiro lento dal naso, ed espira piano dalla bocca. Un altro.', 'Pensa a una cosa piccola che è andata bene oggi. Anche minuscola.', 'Ora immagina di appoggiare sul tavolo le cose ancora aperte. Le riprenderai domani, con più energia.', 'Rilassa la fronte, gli occhi, la mandibola. Sciogli le spalle, le braccia, le mani.', 'Senti il respiro che rallenta da solo. Non devi cercare di dormire: ti basta riposare.', 'Buonanotte.'] }),
  pmr({ id: 's2-pmr', title: 'Rilassamento muscolare per dormire', minutes: 12, sleep: true, why: 'Il rilassamento progressivo è una delle componenti del trattamento cognitivo-comportamentale dell\'insonnia.' }),
  bodyScan({ id: 's3-corpo', title: 'Scansione del corpo per dormire', minutes: 15, sleep: true, why: 'Una scansione lenta, pesante e calda, pensata per accompagnare l\'addormentamento.' }),
  scripted({ id: 's4-svuotare', title: 'Svuotare la mente prima di dormire', minutes: 6, kind: 'sonno', style: 'sonno', why: 'Scrivere ciò che gira in testa riduce l\'attivazione mentale prima di dormire.', lines: [
    'Prima di spegnere la luce, prendi un foglio. Scrivi tutto quello che ti passa per la testa, senza ordine.', 'Poi scrivi, accanto a ciascuna cosa, il primo piccolo passo per domani. Basta una parola.', 'Ora chiudi il foglio. Quello che c\'è dentro è al sicuro: non devi più tenerlo a mente.', 'Fai tre respiri lenti. Il resto aspetta domani.'] }),
  breathing({ id: 's5-letto', title: 'Respiro lento a letto', minutes: 8, kind: 'sonno', style: 'sonno', pace: { in: 4, out: 6 }, why: 'Un\'espirazione più lunga dell\'inspirazione favorisce il rilassamento prima del sonno.', ambient: 'natura',
    intro: ['Sdraiato, senza cercare di dormire, porta l\'attenzione al respiro.', 'Inspira contando quattro. Espira contando sei. Segui il cerchio.'], cues: ['Lascia che il corpo pesi sul letto.', 'Spalle e mandibola morbide.', 'Se arrivano pensieri, lasciali passare come nuvole.', 'Resta con il ritmo, senza sforzo.'], outro: ['Lascia andare il conteggio. Il sonno arriva quando vuole.'] }),
  scripted({ id: 's6-sos', title: 'SOS notturno: mi sono svegliato', minutes: 8, kind: 'sonno', style: 'sonno', ambient: 'natura', why: 'Quando ci si sveglia di notte, ridurre l\'agitazione e non controllare l\'ora aiuta a non alimentare l\'allerta.', lines: [
    'Ti sei svegliato, e va bene. Non guardare l\'ora e non prendere il telefono.', 'Non devi riaddormentarti subito: ti basta riposare il corpo.', 'Rilassa la mandibola, la lingua, le spalle. Lascia che il corpo pesi sul materasso.', 'Fai un respiro dal naso e un\'espirazione lunga dalla bocca. Un altro, più lento.', 'Se arrivano pensieri, dai loro un nome e lasciali passare.', 'Immagina un posto tranquillo che conosci bene. Muoviti piano dentro quel posto.', 'Se dopo un po\' ti senti ancora agitato e sveglio, alzati, fai qualcosa di calmo con la luce bassa, e torna a letto quando hai sonno.'] }),
  scripted({ id: 's7-regole', title: 'Le regole del sonno', minutes: 5, kind: 'sonno', style: 'calda', why: 'Il controllo dello stimolo (Bootzin, 1972) è un cardine della terapia cognitivo-comportamentale dell\'insonnia.', lines: [
    'Alcune regole semplici, tra le più studiate per dormire meglio.', 'Vai a letto solo quando hai sonno, e usa il letto solo per dormire.', 'Se dopo circa venti minuti sei ancora sveglio, alzati, fai qualcosa di tranquillo con luce bassa, e torna a letto quando hai sonno.', 'Alzati ogni giorno alla stessa ora, anche dopo una notte brutta.', 'Evita caffeina nel pomeriggio e schermi luminosi nell\'ultima ora.', 'Se l\'insonnia dura da più di qualche settimana, parlane con il medico: esistono terapie efficaci.'] }),

  /* ---- Stress al lavoro ---- */
  breathing({ id: 'l1-micro', title: 'Micro pausa di un minuto', minutes: 2, pace: { in: 4, out: 6 }, kind: 'lavoro', why: 'Anche una pausa breve interrompe il pilota automatico e abbassa la tensione.', intro: ['Fermati e stacca le mani dalla tastiera. Appoggia i piedi a terra.'], cues: ['Inspira dal naso, ed espira più a lungo.', 'Lascia cadere le spalle.'], outro: ['Torna a quello che stavi facendo, con un po\' più di spazio.'] }),
  scripted({ id: 'l2-reset', title: 'Dopo una riunione difficile', minutes: 4, kind: 'lavoro', why: 'Un breve reset aiuta a non portarsi addosso la tensione.', lines: ['Fermati un momento. Nota cosa senti nel corpo: spalle, stomaco, mandibola.', 'Dai un nome a quello che c\'è: rabbia, fastidio, preoccupazione. Non devi giustificarlo.', 'Fai tre respiri lenti, con l\'espirazione lunga.', 'Chiediti: c\'è qualcosa che posso fare ora, anche piccolo? Se sì, annotalo. Se no, lascialo qui.', 'Ora riparti dal prossimo compito.'] }),
  scripted({ id: 'l3-chiudere', title: 'Staccare dal lavoro', minutes: 5, kind: 'lavoro', why: 'Un rito di chiusura aiuta a staccare mentalmente dal lavoro (psychological detachment).', lines: ['Chiudi quello che hai aperto. Scrivi la prima cosa da fare domani, così non la porti a casa in testa.', 'Fai un respiro lento e scuoti le mani.', 'Immagina di appendere il lavoro a una gruccia, fuori dalla porta.', 'Ora sei fuori dal lavoro. Pensa a cosa ti fa stare bene stasera.'] }),
  scripted({ id: 'l4-camminata', title: 'Camminata di pausa', minutes: 8, kind: 'lavoro', style: 'vivace', ambient: 'natura', why: 'Una breve camminata con attenzione riduce tensione e affaticamento mentale.', lines: ['Esci, anche solo per qualche minuto. Lascia il telefono in tasca.', 'Cammina a passo normale e nota il contatto dei piedi, l\'aria sul viso, i suoni.', 'Se la mente torna al lavoro, riportala ai passi, senza rimproverarti.', 'Guarda lontano, ogni tanto: aiuta gli occhi.', 'Rientra con un respiro profondo.'] }),

  /* ---- Gentilezza e gratitudine ---- */
  scripted({ id: 'g1-pausa-compassione', title: 'Pausa di auto-compassione', minutes: 6, kind: 'cuore', style: 'calda', why: 'La pausa di auto-compassione (Neff & Germer) ha tre momenti: attenzione, umanità condivisa, gentilezza.', lines: [
    'Pensa a un momento che ti pesa. Senti dove lo senti nel corpo.', 'Prima: attenzione. Dì a te stesso: questo è un momento di sofferenza. È difficile.', 'Poi: umanità condivisa. Ricorda: la sofferenza fa parte della vita; anche altre persone si sentono così.', 'Infine: gentilezza. Appoggia una mano sul cuore, senti il calore, e dì: che io possa essere gentile con me stesso.', 'Resta un momento con la mano sul petto e il respiro lento.'] }),
  scripted({ id: 'g2-amorevole', title: 'Gentilezza amorevole', minutes: 10, kind: 'cuore', style: 'calda', why: 'La meditazione della gentilezza amorevole (studiata da Fredrickson et al., 2008) coltiva emozioni positive e connessione.', lines: [
    'Siediti comodo, mano sul cuore se ti va. Respira lentamente.', 'Inizia da te. Ripeti dentro di te: che io possa stare bene, che io possa essere al sicuro, che io possa essere gentile con me stesso.', 'Ora pensa a una persona che ami. Vedila vicina. Ripeti per lei: che tu possa stare bene, che tu possa essere al sicuro.', 'Ora pensa a una persona che vedi spesso ma non conosci bene. Ripeti anche per lei le stesse parole.', 'Se te la senti, pensa a qualcuno con cui hai difficoltà, e augurale anche solo un po\' di pace.', 'Infine apri il pensiero a tutti gli esseri: che tutti possano stare bene.', 'Senti il calore nel petto, e quando vuoi, riapri gli occhi.'] }),
  scripted({ id: 'g3-tre-cose', title: 'Tre cose belle', minutes: 5, kind: 'cuore', style: 'calda', why: 'Annotare tre cose positive ogni sera e la loro causa (Seligman et al., 2005) ha migliorato il benessere in uno studio controllato.', lines: ['Ripensa alla giornata e trova tre cose che sono andate bene, anche piccole.', 'Per ognuna, scrivi perché è andata bene: cosa l\'ha resa possibile?', 'Soffermati su quella che ti ha fatto stare meglio, e assapora la sensazione per qualche respiro.'] }),
  scripted({ id: 'g4-lettera', title: 'Lettera di gratitudine', minutes: 10, kind: 'cuore', style: 'calda', why: 'Scrivere e consegnare una lettera di gratitudine è uno degli esercizi più studiati in psicologia positiva (Seligman et al., 2005).', lines: ['Pensa a una persona che ti ha aiutato e a cui non hai mai detto bene grazie.', 'Scrivile una lettera: cosa ha fatto, come ti ha aiutato, cosa è cambiato nella tua vita.', 'Rileggila lentamente. Come ti senti?', 'Se puoi, consegnala o leggila a voce alta. Altrimenti, tienila: scriverla fa già bene.'] }),

  /* ---- Concentrazione ---- */
  scripted({ id: 'f1-attenzione', title: 'Attenzione concentrata', minutes: 10, kind: 'focus', style: 'vivace', ambient: 'musica', why: 'La meditazione ad attenzione focalizzata allena l\'attenzione sostenuta: si sceglie un oggetto (il respiro) e si torna a lui ogni volta.', lines: [
    'Siediti dritto. Scegli un unico punto di attenzione: il respiro alle narici.', 'Conta mentalmente le espirazioni da uno a dieci. Arrivato a dieci, riparti da uno.', 'Quando perdi il conto o ti accorgi di pensare ad altro, noti dove è andata la mente, e torni a uno.', 'Ogni ritorno è una ripetizione dell\'esercizio, come in palestra.', 'Continua. Più semplice è l\'oggetto, più chiara diventa la distrazione.', 'Per finire, lascia il conteggio e osserva un respiro naturale.'] }),
  scripted({ id: 'f2-una-cosa', title: 'Una cosa alla volta', minutes: 4, kind: 'focus', style: 'vivace', why: 'Fare una cosa alla volta riduce il costo di cambiare compito.', lines: ['Scegli il compito più importante adesso e scrivilo in una frase.', 'Chiudi le schede inutili e metti il telefono fuori dalla vista.', 'Imposta un timer di venticinque minuti. Per quel tempo fai solo quello.', 'Se ti viene voglia di fare altro, annota la distrazione in una parola e torna al compito.'] }),
  scripted({ id: 'f3-aperta', title: 'Consapevolezza aperta', minutes: 12, kind: 'focus', style: 'calma', ambient: 'natura', why: 'Nel monitoraggio aperto si osserva ciò che sorge, senza scegliere un oggetto.', lines: ['Siediti comodo. Questa volta non c\'è un punto fisso.', 'Lascia che l\'attenzione si posi su ciò che è più evidente adesso: un suono, una sensazione, un pensiero.', 'Quando cambia, lascia che l\'attenzione segua il cambiamento, senza inseguire né scacciare.', 'Nota come ogni cosa sorge, resta un po\', e passa.', 'Resta con questa apertura per qualche minuto.', 'Per finire, torna al respiro e al corpo seduto.'] }),
];

/** Gli esercizi con voce registrata: testi in guideScripts.ts, durate vere in mindGuideSec.ts. */
const NEW: Omit<Session, 'title' | 'minutes' | 'beats'>[] = [
  { id: 'm8-quadrato', kind: 'respiro', style: 'calma', ambient: 'natura', pace: { in: 4, hold1: 4, out: 4, hold2: 4 }, why: 'Quattro tempi uguali danno alla mente un ritmo semplice da seguire. Se hai problemi di cuore o di respiro, o sei incinta, salta le pause a polmoni pieni e vuoti.' },
  { id: 'm9-mattino', kind: 'corpo', style: 'vivace', ambient: 'natura', why: 'Pochi movimenti lenti appena svegli: sciolgono la rigidità della notte e ti danno un inizio tranquillo.' },
  { id: 'a8-rabbia', kind: 'mente', style: 'calma', ambient: 'natura', why: 'Fermarsi prima di rispondere lascia al corpo il tempo di calmarsi, e a te quello di scegliere le parole.' },
  { id: 'a9-foglie', kind: 'mente', style: 'calma', ambient: 'natura', why: 'Un esercizio dell\'Acceptance and Commitment Therapy (Hayes): guardi passare i pensieri invece di seguirli.' },
  { id: 'a10-panico', kind: 'respiro', style: 'calma', ambient: 'natura', pace: { in: 4, out: 6 }, why: 'Ti accompagna finché l\'ondata scende. Se senti dolore al petto, svenimento o non sai cosa ti sta succedendo, chiama il 144 (Svizzera) o il 112.' },
  { id: 's8-bosco', kind: 'sonno', style: 'sonno', ambient: 'natura', why: 'Una storia lenta dà alla mente un posto tranquillo dove stare, invece dei pensieri della giornata.' },
  { id: 'l5-spalle', kind: 'corpo', style: 'calma', ambient: 'natura', why: 'Una pausa per la parte del corpo che si irrigidisce di più quando si sta seduti a lungo.' },
  { id: 's9-auguri', kind: 'sonno', style: 'sonno', ambient: 'natura', why: 'Augurare il bene a qualcuno sposta l\'attenzione dalle preoccupazioni a qualcosa di caldo, proprio prima di dormire.' },
  { id: 's10-fiume', kind: 'sonno', style: 'sonno', ambient: 'natura', why: 'Seguire una storia lenta occupa la mente quanto basta per lasciar andare la giornata.' },
  { id: 'm10-risveglio', kind: 'mente', style: 'calma', ambient: 'natura', why: 'Qualche minuto prima del telefono: scegli tu il tono della giornata, invece di lasciarlo alle notifiche.' },
  { id: 'a11-critico', kind: 'mente', style: 'calma', ambient: 'natura', why: 'Riconoscere la voce critica e risponderle come faresti con un amico è uno dei passi dell\'auto-compassione (Neff).' },
  { id: 'l6-discussione', kind: 'mente', style: 'calma', ambient: 'natura', why: 'Riguardare la scena da lontano aiuta a capire cosa volevi dire, prima di scrivere o di rispondere. Se non ti senti al sicuro con qualcuno, chiama il 117 (Svizzera) o il 112.' },
  { id: 'a12-posto', kind: 'mente', style: 'calma', ambient: 'natura', why: 'Immaginare con i sensi un luogo tranquillo dà al corpo un segnale di calma, e puoi tornarci quando vuoi.' },
  { id: 'm11-riposo', kind: 'corpo', style: 'calma', ambient: 'natura', why: 'Una pausa vera a metà giornata, senza schermo, ti aiuta a ripartire con più energia.' },
  { id: 'l7-viso', kind: 'corpo', style: 'calma', ambient: 'natura', why: 'Occhi, tempie e mandibola si irrigidiscono davanti allo schermo: qui li sciogli con le tue mani.' },
  { id: 'f4-quadrato', kind: 'focus', style: 'calma', ambient: 'natura', pace: { in: 4, hold1: 4, out: 4, hold2: 4 }, why: 'Un ritmo semplice da seguire raccoglie l\'attenzione prima di cominciare. Se hai problemi di cuore o di respiro, o aspetti un bambino, salta le pause senza aria.' },
];
/**
 * Lo spazio tra due frasi, in secondi. Le pause ci devono essere, ma mai lunghissime (regola di Alex), e sotto c'è sempre la musica.
 * Uguale nelle tre durate: 4-5 secondi mentre si racconta, circa 10 dopo un invito («senti il respiro»), fino a 18 dove si resta un po'.
 * Le eccezioni sono i passaggi in cui si scrive o si cammina, dove il tempo serve a fare la cosa.
 */
export const gap = (raw: number): number => Math.round(Math.min(18, 4 + (Math.max(5, raw) - 5) * 0.6) * 10) / 10;
const secs = (beats: Beat[]): number => Math.round(beats.reduce((a, b) => a + talk(b) + (b.pause ?? 0), 0));
const minutesOf = (beats: Beat[]): number => Math.round(secs(beats) / 6) / 10;

/** Le frasi da dire: le proprie (numero) o quelle di un altro esercizio con la stessa voce ('id:n'), tutte già registrate. */
function told(id: string, len: Length, kind: Kind): Beat[] {
  const refs: Ref[] = VARIANTS[id]![len] ?? SCRIPTS[id]!.lines.map((_, i) => i + 1);
  const said = refs.flatMap((r, i): Beat[] => {
    const [from, n] = typeof r === 'number' ? [id, r] : [r.split(':')[0]!, Number(r.split(':')[1])];
    const l = SCRIPTS[from]!.lines[n - 1]!; const [say, pause, fisso] = typeof l === 'string' ? [l, 5, undefined] : l;
    const last = i === refs.length - 1; // alla fine la musica resta ancora un po' e sfuma, più a lungo per il sonno
    return [{ say, sec: GUIDE_SEC[from]?.[n - 1] }, last ? { pause: kind === 'sonno' ? 20 : 8 } : fisso ? { pause, hold: true } : { pause: gap(pause) }];
  });
  return [{ pause: 3 }, ...said]; // prima la musica, poi la voce
}
function guided(meta: Omit<Session, 'title' | 'minutes' | 'beats'>): Session {
  const sc = SCRIPTS[meta.id]!; const beats = told(meta.id, 'normale', meta.kind);
  return { ...meta, title: sc.title, voice: sc.voice, lengths: LENGTHS.map((l) => secs(told(meta.id, l, meta.kind))) as [number, number, number], minutes: minutesOf(beats), beats };
}
/** Gli esercizi non ancora registrati: stesso principio, spazi corti. Più lunghi solo dove c'è da camminare, scrivere o assaggiare. */
const GAP: Record<string, number> = { 'm4-cammino': 18, 'l4-camminata': 20, 'm6-mangiare': 12, 'g3-tre-cose': 25, 'g4-lettera': 30, 's7-regole': 4 };
function read(s: Session): Session {
  const g = GAP[s.id] ?? 10;
  const beats: Beat[] = [{ pause: 3 }, ...s.beats.map((b) => (b.pause != null ? { pause: Math.min(b.pause, g) } : b))];
  return { ...s, beats, minutes: minutesOf(beats) };
}
export const SESSIONS: Session[] = [...BASE.map((s) => (SCRIPTS[s.id] ? guided(s) : read(s))), ...NEW.map(guided)];

/** La stessa sessione raccontata con meno frasi, o con di più. */
export function atLength(s: Session, len: Length): Session {
  if (!s.lengths) return s;
  const beats = told(s.id, len, s.kind);
  return { ...s, minutes: minutesOf(beats), beats };
}
/** Per l'elenco: «2 min», «2-3 min». */
export function durationLabel(s: Session): string {
  if (!s.lengths) return `${Math.max(1, Math.round(s.minutes))} min`;
  const [a, b] = [Math.max(1, Math.round(s.lengths[0] / 60)), Math.max(1, Math.round(s.lengths[2] / 60))];
  return a === b ? `${a} min` : `${a}-${b} min`;
}

export const SESSION_BY_ID: Record<string, Session> = Object.fromEntries(SESSIONS.map((s) => [s.id, s]));

export const PROGRAMS: Program[] = [
  { id: 'iniziare', title: 'Iniziare a meditare', subtitle: 'Le basi, un passo alla volta', color: '#ffb84f', level: 'Base', sessions: ['m1-respiro', 'm5-spazio3', 'm9-mattino', 'm2-corpo', 'm10-risveglio', 'm3-suoni', 'm4-cammino', 'm6-mangiare', 'm7-corpo15'], basedOn: ['Kabat-Zinn, J. (1990). Full Catastrophe Living (MBSR).', 'Segal, Williams & Teasdale (2002). Mindfulness-Based Cognitive Therapy for Depression.', 'Goyal et al. (2014). JAMA Internal Medicine: meditation programs for psychological stress.'] },
  { id: 'ansia', title: 'Calmare l\'ansia quotidiana', subtitle: 'Respiro, corpo e pensieri', color: '#8fa4ff', level: 'Base', sessions: ['a3-54321', 'a10-panico', 'a2-sospiro', 'a1-sei', 'a4-onda', 'a8-rabbia', 'a5-pmr', 'a9-foglie', 'a12-posto', 'a7-pensiero', 'a11-critico', 'a6-preoccupazioni'], basedOn: ['Lehrer & Gevirtz (2014). Heart rate variability biofeedback. Frontiers in Psychology.', 'Balban et al. (2023). Brief structured respiration practices. Cell Reports Medicine.', 'Bernstein & Borkovec (1973). Progressive Relaxation Training.', 'Borkovec et al. (1983). Stimulus control applications to the treatment of worry.', 'Hayes, Strosahl & Wilson. Acceptance and Commitment Therapy.'] },
  { id: 'sonno', title: 'Dormire meglio', subtitle: 'Dalla sera al risveglio di notte', color: '#6e7cff', level: 'Base', sessions: ['s1-winddown', 's2-pmr', 's5-letto', 's3-corpo', 's8-bosco', 's9-auguri', 's10-fiume', 's4-svuotare', 's6-sos', 's7-regole'], basedOn: ['Trauer et al. (2015). Cognitive behavioral therapy for chronic insomnia. Annals of Internal Medicine.', 'Bootzin (1972). Stimulus control treatment for insomnia.', 'Morin et al. Cognitive-behavioral therapy for insomnia (CBT-I).'] },
  { id: 'lavoro', title: 'Stress al lavoro', subtitle: 'Pause brevi nel mezzo della giornata', color: '#5fd39a', level: 'Base', sessions: ['l1-micro', 'l5-spalle', 'l2-reset', 'l7-viso', 'm11-riposo', 'l3-chiudere', 'l4-camminata'], basedOn: ['Segal, Williams & Teasdale (2002). MBCT: spazio di respiro di tre minuti.', 'Sonnentag & Fritz (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology.'] },
  { id: 'gentilezza', title: 'Gentilezza e gratitudine', subtitle: 'Più calore verso di te e gli altri', color: '#ff9d6e', level: 'Base', sessions: ['g1-pausa-compassione', 'g2-amorevole', 'l6-discussione', 'g3-tre-cose', 'g4-lettera'], basedOn: ['Neff & Germer (2013). Mindful Self-Compassion program. Journal of Clinical Psychology.', 'Fredrickson et al. (2008). Open hearts build lives. Journal of Personality and Social Psychology.', 'Seligman et al. (2005). Positive psychology progress. American Psychologist.'] },
  { id: 'focus', title: 'Concentrazione', subtitle: 'Alleniamo l\'attenzione', color: '#6ec9dd', level: 'Intermedio', sessions: ['f1-attenzione', 'm8-quadrato', 'f4-quadrato', 'f2-una-cosa', 'f3-aperta'], basedOn: ['Lutz et al. (2008). Attention regulation and monitoring in meditation. Trends in Cognitive Sciences.'] },
];

export const sessionsOf = (p: Program): Session[] => p.sessions.map((id) => SESSION_BY_ID[id]!).filter(Boolean);
/** Durata reale (secondi) calcolata dai passi. */
export const sessionSeconds = (s: Session): number => Math.round(s.beats.reduce((a, b) => a + talk(b) + (b.pause ?? 0), 0));
