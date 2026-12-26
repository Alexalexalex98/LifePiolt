/**
 * Breve, normale e lunga si distinguono per QUANTO si racconta, non per le pause (regola di Alex): modulo PURO.
 * normale = tutte le frasi del copione. breve = le sue frasi essenziali. lunga = tutto il copione, più altre frasi della STESSA voce.
 * Nei nove esercizi misti anche breve e normale prendono frasi da altri: lì `normale` è scritta per intero.
 * I numeri sono le frasi dell'esercizio (da 1); 'altro:n' è la frase n di un altro esercizio, già registrata.
 */
export type Ref = number | string;
export const VARIANTS: Record<string, { breve: Ref[]; normale?: Ref[]; lunga: Ref[] }> = {
  /* ---------- Giulia ---------- */
  'm1-respiro': { breve: [1, 3, 4, 5, 6, 8, 10], lunga: [1, 2, 's1-winddown:7', 3, 4, 'm5-spazio3:6', 5, 6, 7, 'a2-sospiro:6', 'm5-spazio3:5', 8, 'g1-pausa-compassione:9', 9, 10] },
  'm5-spazio3': { breve: [1, 2, 3, 5, 6, 9], lunga: [1, 'l1-micro:3', 2, 3, 4, 's1-winddown:7', 5, 6, 'm1-respiro:5', 'm1-respiro:6', 'l1-micro:5', 7, 8, 9] },
  'm9-mattino': { breve: [1, 2, 4, 6, 8, 9], lunga: [1, 's4-svuotare:7', 2, 3, 4, 5, 6, 'l2-reset:5', 7, 'l1-micro:4', 'a3-54321:8', 8, 9] },
  'a2-sospiro': { breve: [1, 2, 3, 4, 7, 8], lunga: [1, 'l1-micro:2', 2, 3, 4, 5, 6, 's1-winddown:7', 'm1-respiro:8', 'l1-micro:5', 7, 'm5-spazio3:7', 8] },
  'a3-54321': { breve: [1, 2, 3, 4, 5, 6, 8], lunga: [1, 'l1-micro:3', 2, 3, 4, 5, 6, 7, 'g1-pausa-compassione:2', 'm5-spazio3:6', 'l2-reset:5', 8, 9] },
  'a6-preoccupazioni': { breve: [1, 2, 3, 4, 5, 9], lunga: [1, 's4-svuotare:7', 2, 's4-svuotare:3', 3, 4, 5, 's4-svuotare:5', 6, 7, 8, 'l1-micro:2', 'g1-pausa-compassione:9', 9] },
  'a7-pensiero': { breve: [1, 2, 3, 4, 7, 9], lunga: [1, 'a3-54321:7', 2, 'm5-spazio3:4', 3, 4, 'l1-micro:5', 5, 6, 7, 'g1-pausa-compassione:8', 8, 'g1-pausa-compassione:9', 9] },
  'a9-foglie': { breve: [1, 2, 4, 5, 8, 10, 11], lunga: [1, 's1-winddown:2', 2, 3, 's8-bosco:5', 4, 5, 6, 7, 8, 'm1-respiro:7', 's1-winddown:8', 9, 10, 11] },
  's1-winddown': { breve: [1, 2, 3, 7, 8, 10], lunga: [1, 2, 3, 4, 5, 6, 7, 8, 'm5-spazio3:5', 'm1-respiro:8', 'a2-sospiro:6', 9, 'g2-amorevole:4', 'g2-amorevole:5', 10] },
  's4-svuotare': { breve: [1, 2, 4, 5, 6, 8], lunga: [1, 2, 3, 4, 5, 6, 7, 'g1-pausa-compassione:2', 'm5-spazio3:6', 's1-winddown:7', 's1-winddown:8', 's1-winddown:9', 8] },
  's8-bosco': { breve: [1, 2, 3, 6, 7, 8, 9, 12], lunga: [1, 's1-winddown:2', 2, 3, 4, 5, 6, 'a9-foglie:4', 'a9-foglie:5', 'a9-foglie:9', 7, 8, 9, 's1-winddown:8', 's1-winddown:9', 10, 11, 12] },
  'l1-micro': { breve: [1, 2, 3, 6], lunga: [1, 2, 3, 'm9-mattino:4', 'm9-mattino:5', 'm9-mattino:6', 4, 5, 'a3-54321:8', 6] },
  'l2-reset': { breve: [1, 2, 3, 4, 8], lunga: [1, 2, 3, 'g1-pausa-compassione:5', 'g1-pausa-compassione:6', 4, 5, 'm9-mattino:4', 6, 7, 'l1-micro:4', 'l1-micro:5', 8] },
  'g1-pausa-compassione': { breve: [1, 2, 3, 5, 7, 8, 11], lunga: [1, 'a3-54321:7', 2, 3, 4, 's1-winddown:7', 5, 6, 7, 8, 'g2-amorevole:6', 'g2-amorevole:7', 9, 'm1-respiro:8', 10, 11] },
  'g2-amorevole': { breve: [1, 2, 3, 5, 6, 11, 12], lunga: [1, 'a3-54321:7', 'g1-pausa-compassione:2', 2, 3, 4, 5, 6, 7, 'g1-pausa-compassione:9', 8, 9, 'm5-spazio3:6', 10, 11, 12] },
  'm3-suoni': { breve: [1, 2, 3, 4, 7, 8, 11], lunga: [1, 's1-winddown:2', 2, 3, 4, 5, 6, 'm1-respiro:5', 'm1-respiro:6', 7, 8, 9, 10, 'l2-reset:4', 11] },
  'm6-mangiare': { breve: [1, 2, 5, 6, 7, 8, 11], lunga: [1, 'l1-micro:2', 'l1-micro:3', 2, 3, 4, 5, 6, 7, 8, 9, 'l1-micro:5', 10, 11] },
  'm7-corpo15': { breve: [1, 2, 3, 5, 6, 7, 9, 11, 13, 14, 15, 18, 19, 20, 22, 24], lunga: [1, 's1-winddown:2', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'm1-respiro:5', 'm1-respiro:6', 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 's1-winddown:9', 23, 24] },
  's2-pmr': { breve: [1, 2, 3, 4, 9, 10, 11, 12, 13, 14, 15, 17], lunga: [1, 's1-winddown:2', 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 'm7-corpo15:17', 15, 16, 's1-winddown:9', 17] },
  'l4-camminata': { breve: [1, 2, 3, 4, 7, 10], lunga: [1, 2, 'l2-reset:5', 3, 4, 5, 6, 7, 8, 'm3-suoni:3', 'm3-suoni:6', 9, 10] },
  'g4-lettera': { breve: [1, 2, 3, 4, 5, 8, 10], lunga: [1, 'g1-pausa-compassione:2', 2, 's1-winddown:5', 3, 4, 5, 6, 'l1-micro:3', 7, 8, 9, 10] },
  /* ---------- Livio ---------- */
  'm2-corpo': { breve: [1, 3, 5, 7, 9, 11, 12, 14], lunga: [1, 2, 's5-letto:3', 3, 4, 5, 6, 7, 8, 9, 10, 11, 'a5-pmr:17', 12, 's5-letto:9', 's5-letto:8', 13, 14] },
  'm8-quadrato': { breve: [1, 2, 3, 4, 8, 9], lunga: [1, 2, 3, 4, 5, 'a1-sei:7', 6, 'f1-attenzione:6', 7, 8, 's5-letto:8', 'm2-corpo:12', 9] },
  'a1-sei': { breve: [1, 2, 3, 4, 9, 10], lunga: [1, 2, 3, 4, 's5-letto:4', 5, 6, 7, 'f1-attenzione:6', 8, 'm2-corpo:13', 9, 'm2-corpo:12', 10] },
  'a4-onda': { breve: [1, 2, 4, 5, 8, 10], lunga: [1, 2, 'a10-panico:3', 3, 4, 5, 'a1-sei:6', 6, 'a10-panico:4', 7, 8, 'a8-rabbia:9', 9, 10] },
  'a5-pmr': { breve: [1, 2, 3, 4, 7, 8, 9, 10, 18], lunga: [1, 2, 's5-letto:3', 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 'm2-corpo:12', 's5-letto:9', 's5-letto:8', 18] },
  'a8-rabbia': { breve: [1, 2, 3, 4, 9, 10], lunga: [1, 2, 3, 4, 5, 6, 'a5-pmr:7', 'a5-pmr:8', 7, 'a10-panico:6', 'a10-panico:3', 8, 9, 'l3-chiudere:5', 10] },
  'a10-panico': { breve: [1, 2, 3, 4, 7, 10, 11], lunga: [1, 2, 3, 4, 5, 'a1-sei:6', 6, 7, 'a4-onda:4', 8, 'a1-sei:8', 9, 'a8-rabbia:9', 10, 11] },
  's3-corpo': { breve: [1, 2, 3, 4, 7, 11, 13], lunga: [1, 2, 's5-letto:3', 3, 4, 5, 6, 7, 8, 9, 10, 11, 's5-letto:8', 's5-letto:9', 's6-sos:5', 12, 13] },
  's5-letto': { breve: [1, 2, 3, 7, 9, 11], lunga: [1, 2, 3, 4, 5, 6, 7, 's3-corpo:7', 's3-corpo:3', 's3-corpo:4', 'm2-corpo:7', 8, 9, 10, 11] },
  's6-sos': { breve: [1, 2, 3, 4, 5, 10], lunga: [1, 2, 3, 4, 's5-letto:4', 5, 6, 7, 8, 's3-corpo:6', 's5-letto:8', 's3-corpo:11', 9, 10] },
  'l3-chiudere': { breve: [1, 2, 4, 5, 8], lunga: [1, 2, 3, 4, 5, 'a5-pmr:7', 'a5-pmr:8', 'l5-spalle:4', 's5-letto:3', 6, 7, 8] },
  'l5-spalle': { breve: [1, 2, 3, 5, 6, 9, 10], lunga: [1, 's5-letto:3', 2, 3, 4, 5, 6, 'm2-corpo:10', 7, 8, 'a5-pmr:5', 'a5-pmr:6', 'a5-pmr:9', 'a5-pmr:10', 9, 10] },
  'f1-attenzione': { breve: [1, 2, 3, 4, 8, 9, 10], lunga: [1, 2, 'm8-quadrato:4', 3, 4, 'm2-corpo:13', 5, 6, 7, 'm8-quadrato:6', 8, 'm2-corpo:12', 9, 10] },
  'm4-cammino': { breve: [1, 3, 4, 5, 7, 10, 11], lunga: [1, 2, 'm8-quadrato:6', 3, 4, 5, 6, 7, 'f3-aperta:4', 8, 'f1-attenzione:5', 9, 10, 'm2-corpo:12', 11] },
  's7-regole': { breve: [1, 2, 3, 4, 8, 9], lunga: [1, 2, 3, 4, 5, 6, 'l3-chiudere:2', 's6-sos:5', 's6-sos:3', 7, 8, 9] },
  'g3-tre-cose': { breve: [1, 2, 3, 4, 6, 7, 9], lunga: [1, 'f3-aperta:2', 2, 3, 4, 5, 'm8-quadrato:6', 6, 7, 8, 'l3-chiudere:3', 9] },
  'f2-una-cosa': { breve: [1, 2, 3, 4, 8, 9], lunga: [1, 'f3-aperta:2', 2, 3, 4, 'l3-chiudere:5', 5, 6, 7, 's5-letto:6', 8, 9] },
  'f3-aperta': { breve: [1, 2, 3, 4, 6, 7, 10, 12], lunga: [1, 'm8-quadrato:6', 2, 'm8-quadrato:4', 3, 4, 5, 6, 7, 'f1-attenzione:5', 8, 9, 10, 11, 12] },
  /* ---------- i nove misti (frasi nuove + frasi già registrate) ---------- */
  's9-auguri': { breve: [1, 2, 'g2-amorevole:4', 5, 6, 7], normale: [1, 'g1-pausa-compassione:2', 2, 'g2-amorevole:4', 3, 4, 5, 'g2-amorevole:7', 's1-winddown:8', 6, 7], lunga: [1, 'g1-pausa-compassione:2', 2, 'g2-amorevole:4', 'g2-amorevole:5', 3, 4, 'g2-amorevole:10', 5, 'g2-amorevole:7', 's1-winddown:8', 6, 's2-pmr:16', 7] },
  's10-fiume': { breve: [1, 2, 3, 5, 6, 7], normale: [1, 2, 3, 's8-bosco:5', 4, 5, 'a9-foglie:4', 'a9-foglie:5', 6, 7], lunga: [1, 2, 'm7-corpo15:17', 3, 's8-bosco:5', 4, 5, 'a9-foglie:4', 'a9-foglie:5', 'a9-foglie:9', 6, 's2-pmr:16', 7] },
  'm10-risveglio': { breve: [1, 2, 4, 5, 6, 7], normale: [1, 2, 'm9-mattino:7', 3, 'm5-spazio3:4', 'm9-mattino:6', 4, 5, 6, 7], lunga: [1, 2, 'm9-mattino:7', 'm1-respiro:8', 3, 'm5-spazio3:4', 'm9-mattino:3', 'm9-mattino:6', 4, 5, 6, 'g2-amorevole:7', 7] },
  'a11-critico': { breve: [1, 2, 3, 4, 6, 7], normale: [1, 2, 'g1-pausa-compassione:5', 'g1-pausa-compassione:6', 3, 'a7-pensiero:7', 'g1-pausa-compassione:8', 4, 5, 6, 7], lunga: [1, 'l1-micro:3', 2, 'a7-pensiero:5', 'a7-pensiero:6', 'g1-pausa-compassione:5', 'g1-pausa-compassione:6', 3, 'a7-pensiero:7', 'g1-pausa-compassione:8', 4, 5, 'm1-respiro:8', 6, 7] },
  'l6-discussione': { breve: [1, 2, 3, 4, 6, 7, 8], normale: [1, 'l2-reset:5', 2, 'l2-reset:3', 'l2-reset:4', 3, 4, 5, 6, 7, 8], lunga: [1, 'l2-reset:5', 2, 'l2-reset:3', 'l2-reset:4', 'l1-micro:4', 3, 4, 5, 'm5-spazio3:6', 'g1-pausa-compassione:9', 6, 7, 8] },
  'a12-posto': { breve: [1, 2, 4, 5, 6, 7], normale: [1, 2, 3, 4, 's6-sos:8', 'a1-sei:6', 5, 6, 'a4-onda:9', 7], lunga: [1, 'f3-aperta:2', 2, 3, 4, 's6-sos:8', 'a1-sei:6', 5, 's5-letto:4', 'm2-corpo:13', 6, 'a4-onda:9', 7] },
  'm11-riposo': { breve: [1, 2, 3, 4, 5, 6, 7], normale: [1, 2, 's5-letto:6', 3, 4, 's3-corpo:7', 'm2-corpo:7', 5, 6, 7], lunga: [1, 2, 'f3-aperta:2', 's5-letto:6', 'm2-corpo:10', 3, 4, 's3-corpo:7', 'm2-corpo:7', 5, 'a5-pmr:17', 6, 7] },
  'l7-viso': { breve: [1, 2, 3, 5, 6, 7], normale: [1, 2, 3, 'a5-pmr:9', 'a5-pmr:10', 4, 5, 'm2-corpo:10', 6, 7], lunga: [1, 2, 3, 's5-letto:9', 'a5-pmr:9', 'a5-pmr:10', 4, 5, 'm2-corpo:10', 'm2-corpo:11', 6, 'a1-sei:10', 7] },
  'f4-quadrato': { breve: [1, 2, 'm8-quadrato:5', 3, 5, 6, 7], normale: [1, 'f1-attenzione:6', 2, 'm8-quadrato:5', 3, 4, 'm8-quadrato:7', 5, 6, 7], lunga: [1, 'f1-attenzione:6', 2, 'm8-quadrato:5', 'a1-sei:5', 3, 4, 'm2-corpo:13', 'f1-attenzione:5', 'm8-quadrato:7', 5, 6, 7] },
};
