/* Spotify dentro l'app: la musica esce da questa pagina con il lettore ufficiale
   (Web Playback SDK, serve Premium). Se il browser non lo supporta, si comanda l'app Spotify.
   Accesso con PKCE: nessuna password e nessuna chiave segreta passa da qui. */
"use strict";
const Spotify = (() => {
  const K = "sm-gym-spotify", API = "https://api.spotify.com/v1", CONTI = "https://accounts.spotify.com";
  /* Client ID pubblico dell'app "SM-Gym" su developer.spotify.com: non è un segreto */
  const ID = "a0719126264e46b7b1069ddccb427f8b";
  const RITORNO = location.origin + location.pathname.replace(/index\.html$/, "");
  const AMBITI = "streaming user-read-email user-read-private user-modify-playback-state user-read-playback-state playlist-read-private playlist-read-collaborative";
  const VERSIONE = 2; /* cambia quando cambiano i permessi: chiede un nuovo accesso */
  /* in un'anteprima dentro un'altra pagina Spotify non può rimandare qui */
  const possibile = window.top === window && (location.protocol === "https:" || location.hostname === "127.0.0.1");
  let d = { link: "", nome: "", pausa: true, caso: true, tok: null, attesa: null };
  try {
    const x = JSON.parse(localStorage.getItem(K));
    if (x && typeof x === "object") d = { link: leggiLink(x.link) ? x.link : "", nome: String(x.nome || "").slice(0, 100), pausa: x.pausa !== false, caso: x.caso !== false, tok: x.tok?.v === VERSIONE ? x.tok : null, attesa: x.attesa || null };
  } catch (e) { /* non collegato */ }
  function leggiLink(v) {
    const m = /(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?|spotify:)(playlist|album|artist|track)[/:]([A-Za-z0-9]{22})/.exec(String(v || ""));
    return m && { tipo: m[1], uri: `spotify:${m[1]}:${m[2]}` };
  }
  const salva = () => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) { /* solo per questa visita */ } };
  const err = c => Object.assign(Error(c), { codice: c });

  /* ---------- accesso ---------- */
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const casuale = n => b64(crypto.getRandomValues(new Uint8Array(n)));
  async function accedi() {
    const verifica = casuale(48), stato = casuale(16);
    const sfida = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifica)));
    d.attesa = { verifica, stato }; salva();
    location.assign(`${CONTI}/authorize?` + new URLSearchParams({ client_id: ID, response_type: "code", redirect_uri: RITORNO, scope: AMBITI, state: stato, code_challenge_method: "S256", code_challenge: sfida }));
  }
  async function chiediGettone(corpo) {
    let r; try { r = await fetch(`${CONTI}/api/token`, { method: "POST", body: new URLSearchParams({ client_id: ID, ...corpo }) }); } catch (e) { throw err("rete"); }
    if (!r.ok) { if (r.status === 400 || r.status === 401) { d.tok = null; salva(); throw err("accesso"); } throw err("rete"); }
    const t = await r.json();
    d.tok = { v: VERSIONE, a: t.access_token, r: t.refresh_token || d.tok?.r, fine: Date.now() + (t.expires_in - 60) * 1000 }; salva();
  }
  /* al ritorno da Spotify: null se non c'è nulla da fare, altrimenti true, o un errore */
  async function rientro() {
    const q = new URLSearchParams(location.search);
    if (!q.has("state") || !(q.has("code") || q.has("error"))) return null;
    const a = d.attesa; d.attesa = null; salva();
    history.replaceState(null, "", RITORNO + "#musica");
    if (!a || a.stato !== q.get("state")) throw err("accesso");
    if (q.has("error")) throw err("rifiutato");
    await chiediGettone({ grant_type: "authorization_code", code: q.get("code"), redirect_uri: RITORNO, code_verifier: a.verifica });
    prepara();
    return true;
  }
  let rinnovo = null;
  async function gettone() {
    if (!d.tok) throw err("accesso");
    if (Date.now() > d.tok.fine) await (rinnovo = rinnovo || chiediGettone({ grant_type: "refresh_token", refresh_token: d.tok.r }).finally(() => { rinnovo = null; }));
    return d.tok.a;
  }
  async function chiama(metodo, via, corpo, ancora = true) {
    const a = await gettone();
    let r; try { r = await fetch(API + via, { method: metodo, headers: { Authorization: `Bearer ${a}`, ...(corpo ? { "Content-Type": "application/json" } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined }); } catch (e) { throw err("rete"); }
    if (r.ok) return r.status === 204 ? null : r.json().catch(() => null);
    if (r.status === 401 && ancora) { if (d.tok) d.tok.fine = 0; return chiama(metodo, via, corpo, false); }
    const m = (await r.json().catch(() => null))?.error;
    if (r.status === 404) throw err("dispositivo");
    if (r.status === 403) throw err(m?.reason === "PREMIUM_REQUIRED" || /premium/i.test(m?.message || "") ? "premium" : "permesso");
    throw err(r.status === 429 ? "troppe" : r.status === 401 ? "accesso" : "rete");
  }

  /* ---------- lettore nella pagina ---------- */
  let lettore = null, dispositivo = null, remoto = false, pronto = null, stato = null, avvisa = () => {}, errore = () => {};
  function prepara() {
    if (pronto || !d.tok || !possibile) return pronto;
    pronto = new Promise(ok => {
      const rinuncia = () => { remoto = true; ok(); avvisa(); };
      window.onSpotifyWebPlaybackSDKReady = () => {
        lettore = new window.Spotify.Player({ name: "SM-Gym", volume: .8, enableMediaSession: true, getOAuthToken: cb => { gettone().then(cb, e => errore(e)); } });
        lettore.addListener("ready", x => { dispositivo = x.device_id; ok(); avvisa(); });
        lettore.addListener("not_ready", () => { dispositivo = null; avvisa(); });
        lettore.addListener("player_state_changed", s => { stato = s; avvisa(); });
        lettore.addListener("autoplay_failed", () => errore(err("tocca")));
        lettore.addListener("initialization_error", rinuncia);
        lettore.addListener("authentication_error", () => errore(err("accesso")));
        lettore.addListener("account_error", () => errore(err("premium")));
        lettore.addListener("playback_error", () => errore(err("brano")));
        lettore.connect();
      };
      const s = document.createElement("script"); s.src = "https://sdk.scdn.co/spotify-player.js"; s.async = true;
      s.onerror = () => { pronto = null; s.remove(); ok(); };
      document.head.append(s);
    });
    return pronto;
  }
  /* i telefoni lasciano partire l'audio solo se il lettore è sbloccato durante un tocco */
  document.addEventListener("click", () => { try { lettore?.activateElement(); } catch (e) { /* non necessario */ } }, true);

  let turno = 0;
  const vale = t => { if (t !== turno) throw err("superato"); };
  async function suona() {
    const mio = ++turno, l = leggiLink(d.link);
    if (!d.tok) throw err("accesso");
    if (!l) throw err("scelta");
    await Promise.race([prepara(), new Promise(r => setTimeout(r, 8000))]);
    vale(mio);
    const corpo = l.tipo === "track" ? { uris: [l.uri] } : { context_uri: l.uri };
    if (remoto) return suonaRemoto(mio, l, corpo);
    if (!dispositivo) throw err("lettore");
    /* stessa playlist già caricata qui: riprende da dove era */
    const s = await lettore.getCurrentState();
    vale(mio);
    if (s && caricato === l.uri) { if (s.paused) await lettore.resume(); return; }
    await chiama("PUT", `/me/player/play?device_id=${encodeURIComponent(dispositivo)}`, corpo);
    caricato = l.uri;
    if (mio !== turno) { lettore.pause(); return; }
    if (l.tipo !== "track") mischia();
  }
  let caricato = null, avviatoRemoto = false;
  const mischia = () => dispositivo && chiama("PUT", `/me/player/shuffle?state=${d.caso}&device_id=${encodeURIComponent(dispositivo)}`).catch(() => {});
  async function suonaRemoto(mio, l, corpo) {
    const dev = (await chiama("GET", "/me/player/devices"))?.devices?.filter(x => x.id && !x.is_restricted) || [];
    const t = dev.find(x => x.is_active) || dev.find(x => x.type === "Smartphone") || dev[0];
    if (!t) throw err("dispositivo");
    vale(mio);
    await chiama("PUT", `/me/player/play?device_id=${encodeURIComponent(t.id)}`, caricato === l.uri ? undefined : corpo);
    caricato = l.uri; avviatoRemoto = true;
    if (mio !== turno) await pausa();
  }
  async function pausa() {
    turno++;
    if (remoto) { if (avviatoRemoto) { avviatoRemoto = false; await chiama("PUT", "/me/player/pause"); } }
    else if (lettore) await lettore.pause();
  }
  async function playlist() {
    const r = await chiama("GET", "/me/playlists?limit=50");
    return (r?.items || []).filter(x => x && leggiLink(x.uri)).map(x => ({ uri: x.uri, nome: String(x.name || "Senza nome") }));
  }

  const MSG = {
    accesso: "Collega di nuovo Spotify dalla scheda Musica", rifiutato: "Accesso a Spotify annullato", scelta: "Scegli prima una playlist nella scheda Musica",
    lettore: "Il lettore Spotify non è ancora pronto: riprova tra poco", tocca: "Il telefono ha bloccato l'audio: tocca di nuovo per far partire la musica",
    brano: "Spotify non riesce a riprodurre questo brano", dispositivo: "Questo browser non riproduce Spotify: apri l'app Spotify e riprova", premium: "Serve un account Spotify Premium",
    permesso: "Spotify non permette questo comando", troppe: "Troppe richieste a Spotify: riprova tra poco", rete: "Spotify non risponde: controlla la connessione"
  };
  prepara();
  return {
    possibile, leggiLink, accedi, rientro, suona, pausa, playlist,
    messaggio: e => MSG[e?.codice] || "Spotify non disponibile",
    get collegato() { return !!d.tok; }, get link() { return d.link; }, get nome() { return d.nome; }, get conPausa() { return d.pausa; }, get casuale() { return d.caso; },
    get remoto() { return remoto; }, get pronto() { return !!dispositivo || remoto; }, get suonando() { return !!stato && !stato.paused; },
    get brano() { const b = stato?.track_window?.current_track; return b ? { titolo: b.name, chi: (b.artists || []).map(x => x.name).join(", ") } : null; },
    ascolta(f, g) { avvisa = f; errore = g; },
    avanti: () => lettore?.nextTrack(), dietro: () => lettore?.previousTrack(),
    scegli(link, nome) { d.link = link; d.nome = nome || ""; salva(); },
    imposta(x) { Object.assign(d, x); salva(); if ("caso" in x && caricato) mischia(); },
    scollega() { turno++; lettore?.disconnect(); lettore = dispositivo = stato = caricato = null; pronto = null; d.tok = d.attesa = null; salva(); }
  };
})();
