# La vera app dentro il sito

La pagina `lifepilot.html` apre la vera app (esportata per il web) in `lifepilot-app/`. L'esportazione pesa circa 130 MB e non sta nel repository. Per rifarla, in una COPIA del progetto (mai nell'originale):

1. applicare `app.patch` (`patch -p1 < app.patch`): dati di esempio inventati, niente giro di benvenuto, apertura delle sezioni a comando (`src/lib/sito.ts`);
   poi `python3 chiusa.py` nella copia: persona inventata al posto dei dati di esempio, nessuna foto o video, solo le pagine delle funzioni del sito e nessun passaggio dall'una all'altra. Obbligatorio: senza, la prova mostra dati personali;
2. in `src/lib/aiServer.ts` svuotare gli indirizzi dei server: la prova non deve chiamare niente fuori;
3. in `app.json`, `expo.experiments.baseUrl` = `/lifepilot-app`;
4. `NODE_ENV=production npx expo export -p web --output-dir demo-web2`, senza variabili `EXPO_PUBLIC_*`;
5. `python3 pulisci.py` (toglie la foto profilo incorporata e azzera i dati a ogni apertura);
6. `python3 lingue.py demo-web2` (restano italiano e inglese), dando poi un nome nuovo al file `__common`;
7. copiare in `lifepilot-app/` solo `index.html`, `favicon.ico`, `_expo` e `assets`.

In `index.html` si aggiunge `<script>if(window.parent===window)location.replace("/lifepilot.html")</script>`: l'app non si apre da sola.
