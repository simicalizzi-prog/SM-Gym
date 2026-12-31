# SM-Gym

Webapp per allenarsi in palestra: tre allenamenti (A, B, C), figure animate, spiegazioni semplici, registro di carico, ripetizioni e serie, timer di recupero e grafico dei progressi.

I dati inseriti restano nel browser del dispositivo e non vengono inviati a nessuno.

## Musica del recupero

Dalla schermata Musica si collega Spotify (serve Premium): la musica si ascolta dentro l'app con il lettore ufficiale di Spotify (Web Playback SDK). Il codice pubblico (Client ID) dell'app Spotify è in `spotify.js`; se cambia l'indirizzo del sito va aggiornato anche il Redirect URI su developer.spotify.com/dashboard.

Le tre basi in `musica/` (Fuoco, Vermiglio, Nero) sono composte apposta per questa app con uno script, senza campioni o brani di terzi. Dalla schermata Musica si può usare anche un brano proprio, che resta sul telefono.

## Pubblicarla

In GitHub: **Settings**, **Pages**, **Deploy from a branch**, ramo `main`, cartella `/ (root)`, **Save**. Dopo un paio di minuti il sito è all'indirizzo indicato nella stessa pagina.

## Modificare la scheda

Tutto è in `data.js`:

- `SCHEDE`: ordine degli esercizi in ogni allenamento
- `ESERCIZI`: serie (`s`), ripetizioni (`r`), recupero in secondi (`rec`), spiegazioni
- `GLOSSARIO`: i termini della guida

Non serve compilare nulla. Carattere: Rubik, licenza in `fonts/LICENSE-Rubik.txt`.
