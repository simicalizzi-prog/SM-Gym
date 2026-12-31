/* Collegamento a Spotify: comanda l'app Spotify del telefono (serve Premium).
   Accesso con PKCE: nessuna password e nessuna chiave segreta passa da qui. */
"use strict";
const Spotify = (() => {
  const K = "sm-gym-spotify", API = "https://api.spotify.com/v1/me/player", CONTI = "https://accounts.spotify.com";
  const RITORNO = location.origin + location.pathname.replace(/index\.html$/, "");
  const AMBITI = "user-modify-playback-state user-read-playback-state";
  /* in un'anteprima dentro un'altra pagina Spotify non può rimandare qui */
  const possibile = window.top === window && (location.protocol === "https:" || location.hostname === "127.0.0.1");
  let d = { id: "", link: "", pausa: true, tok: null, attesa: null };
  try {
    const x = JSON.parse(localStorage.getItem(K));
    if (x && typeof x === "object") d = { ...d, id: idOk(x.id) ? x.id : "", link: leggiLink(x.link) ? x.link : "", pausa: x.pausa !== false, tok: x.tok || null, attesa: x.attesa || null };
  } catch (e) { /* non collegato */ }
  function idOk(v) { return typeof v === "string" && /^[0-9a-f]{32}$/i.test(v.trim()); }
  function leggiLink(v) {
    const m = /(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?|spotify:)(playlist|album|artist|track)[/:]([A-Za-z0-9]{22})/.exec(String(v || ""));
    return m && { tipo: m[1], uri: `spotify:${m[1]}:${m[2]}`, url: `https://open.spotify.com/${m[1]}/${m[2]}` };
  }
  const salva = () => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) { /* solo per questa visita */ } };
  const err = c => Object.assign(Error(c), { codice: c });
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const caso = n => b64(crypto.getRandomValues(new Uint8Array(n)));

  async function accedi() {
    const verifica = caso(48), stato = caso(16);
    const sfida = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifica)));
    d.attesa = { verifica, stato }; salva();
    location.assign(`${CONTI}/authorize?` + new URLSearchParams({ client_id: d.id, response_type: "code", redirect_uri: RITORNO, scope: AMBITI, state: stato, code_challenge_method: "S256", code_challenge: sfida }));
  }
  async function gettone(corpo) {
    let r; try { r = await fetch(`${CONTI}/api/token`, { method: "POST", body: new URLSearchParams({ client_id: d.id, ...corpo }) }); } catch (e) { throw err("rete"); }
    if (!r.ok) { if (r.status === 400 || r.status === 401) { d.tok = null; salva(); throw err("accesso"); } throw err("rete"); }
    const t = await r.json();
    d.tok = { a: t.access_token, r: t.refresh_token || d.tok?.r, fine: Date.now() + (t.expires_in - 60) * 1000 }; salva();
  }
  /* al ritorno da Spotify: null se non c'è nulla da fare, altrimenti true, o un errore */
  async function rientro() {
    const q = new URLSearchParams(location.search);
    if (!q.has("state") || !(q.has("code") || q.has("error"))) return null;
    const a = d.attesa; d.attesa = null; salva();
    history.replaceState(null, "", RITORNO + "#musica");
    if (!a || a.stato !== q.get("state")) throw err("accesso");
    if (q.has("error")) throw err("rifiutato");
    await gettone({ grant_type: "authorization_code", code: q.get("code"), redirect_uri: RITORNO, code_verifier: a.verifica });
    return true;
  }
  let rinnovo = null;
  async function chiama(metodo, via, corpo, ancora = true) {
    if (!d.tok) throw err("accesso");
    if (Date.now() > d.tok.fine) await (rinnovo = rinnovo || gettone({ grant_type: "refresh_token", refresh_token: d.tok.r }).finally(() => { rinnovo = null; }));
    let r; try { r = await fetch(API + via, { method: metodo, headers: { Authorization: `Bearer ${d.tok.a}`, ...(corpo ? { "Content-Type": "application/json" } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined }); } catch (e) { throw err("rete"); }
    if (r.ok) return r.status === 204 ? null : r.json().catch(() => null);
    if (r.status === 401 && ancora) { d.tok.fine = 0; return chiama(metodo, via, corpo, false); }
    const m = (await r.json().catch(() => null))?.error;
    if (r.status === 404) throw err("dispositivo");
    if (r.status === 403) throw err(m?.reason === "PREMIUM_REQUIRED" || /premium/i.test(m?.message || "") ? "premium" : "permesso");
    throw err(r.status === 429 ? "troppe" : r.status === 401 ? "accesso" : "rete");
  }

  let turno = 0, avviato = false, coda = Promise.resolve();
  /* i comandi vanno uno alla volta, così una pausa non supera l'avvio */
  const fila = f => { const p = coda.then(f); coda = p.catch(() => {}); return p; };
  function suona() {
    const mio = ++turno;
    return fila(async () => {
      if (mio !== turno) return;
      const st = await chiama("GET", ""), l = leggiLink(d.link);
      if (mio !== turno) return;
      if (st?.is_playing && (!l || st.context?.uri === l.uri)) { avviato = true; return; }
      /* stessa playlist già aperta: riprende da dove era, altrimenti la fa partire */
      const corpo = !l || st?.context?.uri === l.uri ? undefined : l.tipo === "track" ? { uris: [l.uri] } : { context_uri: l.uri };
      try { await chiama("PUT", "/play", corpo); }
      catch (e) {
        if (e.codice !== "dispositivo") throw e;
        const dev = (await chiama("GET", "/devices"))?.devices?.filter(x => x.id && !x.is_restricted) || [];
        const t = dev.find(x => x.type === "Smartphone") || dev[0];
        if (!t) throw e;
        await chiama("PUT", `/play?device_id=${encodeURIComponent(t.id)}`, corpo);
      }
      avviato = true;
    });
  }
  function pausa() {
    turno++;
    return fila(async () => { if (!avviato) return; avviato = false; await chiama("PUT", "/pause"); });
  }
  const MSG = {
    accesso: "Collegamento a Spotify scaduto: ricollegalo dalla scheda Musica", rifiutato: "Accesso a Spotify annullato",
    dispositivo: "Apri Spotify, fai partire un brano qualsiasi e poi torna qui", premium: "Per comandare la musica serve Spotify Premium",
    permesso: "Spotify non permette questo comando al tuo account", troppe: "Troppe richieste a Spotify: riprova tra poco", rete: "Spotify non risponde: controlla la connessione"
  };
  return {
    possibile, RITORNO, idOk, leggiLink, accedi, rientro, suona, pausa,
    messaggio: e => MSG[e?.codice] || "Spotify non disponibile",
    get collegato() { return !!d.tok; }, get id() { return d.id; }, get link() { return d.link; }, get conPausa() { return d.pausa; },
    imposta(x) { Object.assign(d, x); salva(); },
    scollega() { turno++; avviato = false; d.tok = null; d.attesa = null; salva(); }
  };
})();
