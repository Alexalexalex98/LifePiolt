# Kit per i reel
Ogni reel ha una cartella con `index.html` (animazione: `render(t)`), `words.js` (parole e tempi della voce), `audio.py` (musica ed effetti) e `voce.mp3`.
Per rifare un reel, dalla cartella `docs/reel`: creare `<reel>/f`, correggere i percorsi in `audio.py`, poi `python3 <reel>/audio.py`, `node kit/shoot.cjs <reel> all <secondi>` e unire i fotogrammi a 30 fps con `mix.wav` usando ffmpeg.
