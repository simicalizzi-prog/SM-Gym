# SM-Gym

Webapp per allenarsi in palestra: tre allenamenti (A, B, C), figure animate, spiegazioni semplici, registro di carico, ripetizioni e serie, timer di recupero e grafico dei progressi.

I dati inseriti restano nel browser del dispositivo e non vengono inviati a nessuno.

## Musica del recupero

Dalla schermata Musica si collega Spotify (serve Premium): la musica si ascolta dentro l'app con il lettore ufficiale di Spotify (Web Playback SDK). Il codice pubblico (Client ID) dell'app Spotify è in `spotify.js`; se cambia l'indirizzo del sito va aggiornato anche il Redirect URI su developer.spotify.com/dashboard.

Le tre basi in `musica/` (Fuoco, Vermiglio, Nero) sono composte apposta per questa app con uno script, senza campioni o brani di terzi. Dalla schermata Musica si può usare anche un brano proprio, che resta sul telefono.

## Pubblicarla

In GitHub: **Settings**, **Pages**, **Deploy from a branch**, ramo `main`, cartella `/ (root)`, **Save**. Dopo un paio di minuti il sito è all'indirizzo indicato nella stessa pagina.

## Calorie

A fine allenamento `calorie.js` stima le calorie dal peso registrato: equazioni ACSM per il tapis roulant, MET del Compendium of Physical Activities 2024 per il resto. È una stima, con un margine indicativo del 20%.

## Schede

Da Impostazioni, Le mie schede si carica una scheda in PDF, letta sul dispositivo con pdf.js (`vendor/pdfjs`, licenza Apache 2.0), oppure se ne crea una a mano. Ogni scheda si può modificare e quella in uso guida gli allenamenti.

- `data.js`: esercizi della prima scheda (`LIBRERIA`), ordine iniziale (`SCHEDA_BASE`) e termini della guida
- `esercizi.js`: altri esercizi comuni
- `programma.js`: lettura del PDF e nomi con cui riconoscere gli esercizi (`ALIAS`)

Dopo il primo avvio la scheda sta nei dati dell'app: per cambiarla si usa l'app, non `data.js`.

Non serve compilare nulla. Carattere: Rubik, licenza in `fonts/LICENSE-Rubik.txt`.
