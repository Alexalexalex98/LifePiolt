# Pilota reel v3
- `pilota_v3.mp4`: video finito (1080x1920, 29 s) con voce Enea, musica ed effetti generati dal codice (nessun brano di terzi).
- `sorgente/index.html`: l'animazione; `render(t)` disegna l'istante t. `words.js` = parole e tempi della voce.
- Per rifarlo: copiare `../schermate/*.png` in `sorgente/img/` e la voce in `../` rispetto a sorgente, creare la cartella `f/`, poi `python3 audio.py`, `node shoot.cjs all` e unire i fotogrammi con ffmpeg a 30 fps insieme a `mix.wav`.
