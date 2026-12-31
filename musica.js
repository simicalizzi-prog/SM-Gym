/* Musica del recupero: basi incluse nell'app oppure un brano scelto dall'utente. */
"use strict";
const Musica = (() => {
  const BASI = {
    fuoco: { n: "Fuoco", d: "Veloce, cassa dritta", f: "musica/fuoco.mp3", s: 60 },
    vermiglio: { n: "Vermiglio", d: "Rilassata, per riprendere fiato", f: "musica/vermiglio.mp3", s: 54.54546 },
    nero: { n: "Nero", d: "Cupa e grintosa", f: "musica/nero.mp3", s: 54.85714 }
  };
  const K = "sm-gym-musica";
  let pref = { scelta: "giro", vol: 70, nome: null }, giro = 0;
  try {
    const p = JSON.parse(localStorage.getItem(K));
    if (p) {
      if (["spotify", "giro", "no", "mio", ...Object.keys(BASI)].includes(p.scelta)) pref.scelta = p.scelta;
      if (p.vol >= 0 && p.vol <= 100) pref.vol = p.vol;
      if (typeof p.nome === "string") pref.nome = p.nome.slice(0, 80);
    }
  } catch (e) { /* valori iniziali */ }
  const salva = () => { try { localStorage.setItem(K, JSON.stringify(pref)); } catch (e) { /* solo per questa visita */ } };

  let ctx = null, master = null, src = null, chiesta = 0, attuale = null, prova = null;
  const pronti = {};
  function contesto() {
    try {
      /* con musica si sente anche in modalità silenziosa; senza, non interrompe la musica di altre app */
      if (navigator.audioSession) navigator.audioSession.type = pref.scelta === "no" || (pref.scelta === "spotify" && Spotify.remoto) ? "ambient" : "playback";
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain(); master.connect(ctx.destination);
      }
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch (e) { ctx = null; }
    return ctx;
  }
  const livello = () => (pref.vol / 100) ** 1.6;
  async function carica(k) {
    if (!pronti[k]) pronti[k] = fetch(BASI[k].f).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(e => { delete pronti[k]; throw e; });
    return pronti[k];
  }

  /* brano personale, conservato solo sul dispositivo */
  const el = new Audio(); el.loop = true; el.preload = "auto";
  const archivio = modo => new Promise((ok, no) => {
    const r = indexedDB.open("sm-gym-brani", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("b");
    r.onerror = () => no(r.error);
    r.onsuccess = () => ok(r.result.transaction("b", modo).objectStore("b"));
  });
  const esito = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const monta = blob => { if (el.src) URL.revokeObjectURL(el.src); el.src = URL.createObjectURL(blob); };
  if (pref.nome) archivio("readonly").then(s => esito(s.get("mio"))).then(d => {
    if (d) monta(new Blob([d.dati], { type: d.tipo })); else throw Error("assente");
  }).catch(() => { pref.nome = null; if (pref.scelta === "mio") pref.scelta = "giro"; salva(); });
  async function aggiungi(file) {
    const url = URL.createObjectURL(file), t = new Audio();
    try { await new Promise((ok, no) => { t.onloadedmetadata = ok; t.onerror = no; setTimeout(no, 8000); t.src = url; }); }
    catch (e) { throw Error("formato"); } finally { URL.revokeObjectURL(url); }
    const dati = await file.arrayBuffer();
    try { const s = await archivio("readwrite"); await esito(s.put({ dati, tipo: file.type || "audio/mpeg" }, "mio")); }
    catch (e) { throw Error("spazio"); }
    ferma(); monta(file); pref.nome = file.name.replace(/\.[^.]+$/, "").slice(0, 80); pref.scelta = "mio"; salva();
  }

  function ferma(sfuma) {
    if (attuale === "spotify" && Spotify.conPausa) Spotify.pausa().catch(() => {});
    chiesta++; attuale = null; clearTimeout(prova); el.pause();
    if (src && ctx) {
      const { n, g } = src, t = ctx.currentTime, d = sfuma ? .5 : .05; src = null;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + d);
      try { n.stop(t + d + .02); } catch (e) { /* già fermo */ }
    }
  }
  async function suonaBrano(k) {
    ferma();
    if (k === "no") { contesto(); return; }
    contesto(); const mia = chiesta;
    attuale = k;
    if (k === "spotify") { try { await Spotify.suona(); } catch (e) { if (e.codice === "superato") return; if (mia === chiesta) attuale = null; throw e; } return; }
    if (k === "mio") { el.volume = livello(); el.currentTime = 0; try { await el.play(); } catch (e) { if (mia === chiesta) attuale = null; throw e; } return; }
    if (!ctx) { attuale = null; return; }
    let b; try { b = await carica(k); } catch (e) { if (mia === chiesta) attuale = null; throw e; }
    if (mia !== chiesta) return;
    const n = ctx.createBufferSource(), g = ctx.createGain();
    n.buffer = b; n.loop = true; n.loopStart = 0; n.loopEnd = Math.min(BASI[k].s, b.duration);
    g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(1, ctx.currentTime + .4);
    master.gain.value = livello(); n.connect(g).connect(master); n.start(); src = { n, g };
  }
  function avvia() {
    const l = Object.keys(BASI);
    return suonaBrano(pref.scelta === "giro" ? l[giro++ % l.length] : pref.scelta);
  }
  function bip(freq, quando = 0, dur = .16) {
    if (!contesto()) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + quando;
    o.frequency.value = freq; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
  }
  return {
    BASI, pref, contesto, avvia, ferma, bip, aggiungi,
    assaggio(k) { const p = suonaBrano(k); prova = setTimeout(() => ferma(true), 12000); return p; },
    scegli(k) { pref.scelta = k; salva(); },
    volume(v) { pref.vol = v; salva(); if (master) master.gain.value = livello(); el.volume = livello(); },
    async togliMio() { ferma(); try { (await archivio("readwrite")).delete("mio"); } catch (e) { /* niente da togliere */ } pref.nome = null; if (pref.scelta === "mio") pref.scelta = "giro"; salva(); },
    titolo: () => !attuale ? null : attuale === "spotify" ? (Spotify.brano ? `${Spotify.brano.titolo}, ${Spotify.brano.chi}` : "Spotify") : attuale === "mio" ? pref.nome : BASI[attuale].n
  };
})();
