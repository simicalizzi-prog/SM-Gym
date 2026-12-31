"use strict";
(() => {
  const CHIAVE = "sm-gym-v1";
  const app = document.getElementById("app"), nav = document.getElementById("nav");
  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = v => {
    const s = String(v ?? "").trim().replace(",", ".");
    return /^\d{1,4}(\.\d{1,2})?$/.test(s) ? Number(s) : null;
  };
  const it = n => n === null || n === undefined ? "" : String(n).replace(".", ",");
  const minuti = s => s === 60 ? "1 minuto" : s % 60 ? `${Math.floor(s / 60)} minuto e ${s % 60} secondi` : `${s / 60} minuti`;
  const orologio = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const giorno = (t, o) => new Date(t).toLocaleDateString("it-IT", o || { weekday: "long", day: "numeric", month: "long" });
  const stessoGiorno = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
  const SPUNTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
  const FRECCIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  /* ---------- dati ---------- */
  let db = { sessioni: [], bozze: {} }, salvabile = true;
  function pulisci(d) {
    if (!d || !Array.isArray(d.sessioni)) return null;
    const n = v => typeof v === "number" && isFinite(v) && v >= 0 ? v : null;
    const sess = s => {
      if (!s || !Object.hasOwn(SCHEDE, s.w) || !n(s.t) || !s.es || typeof s.es !== "object") return null;
      const es = {};
      for (const k of Object.keys(s.es)) if (Object.hasOwn(ESERCIZI, k) && Array.isArray(s.es[k]))
        es[k] = s.es[k].slice(0, 30).map(r => ({ kg: n(r?.kg), r: n(r?.r), inc: n(r?.inc), ok: r?.ok === true }));
      return { w: s.w, t: s.t, es };
    };
    const bozze = {};
    for (const w of Object.keys(SCHEDE)) { const b = sess(d.bozze?.[w]); if (b) bozze[w] = b; }
    return { sessioni: d.sessioni.map(sess).filter(Boolean).sort((a, b) => a.t - b.t), bozze };
  }
  try { db = pulisci(JSON.parse(localStorage.getItem(CHIAVE))) || db; } catch (e) { /* si riparte da vuoto */ }
  function salva() {
    try { localStorage.setItem(CHIAVE, JSON.stringify(db)); }
    catch (e) { if (salvabile) toast("Il browser non salva i dati. Esci dalla navigazione privata."); salvabile = false; }
  }
  const vuota = e => e.cardio ? { kg: e.vel, r: e.cardio[0], inc: e.inc, ok: false } : { kg: null, r: null, inc: null, ok: false };
  const bozza = w => db.bozze[w] || (db.bozze[w] = { w, t: Date.now(), es: {} });
  const serie = (w, id) => {
    const e = ESERCIZI[id];
    return db.bozze[w]?.es[id] || Array.from({ length: e.s }, () => vuota(e));
  };
  const serieDaScrivere = (w, id) => { const b = bozza(w); return b.es[id] || (b.es[id] = serie(w, id)); };
  const fatte = (w, id) => serie(w, id).filter(r => r.ok).length;
  const completo = (w, id) => serie(w, id).every(r => r.ok);
  function precedente(id) {
    for (let i = db.sessioni.length - 1; i >= 0; i--) {
      const r = (db.sessioni[i].es[id] || []).filter(x => x.ok);
      if (r.length) return { t: db.sessioni[i].t, r };
    }
    return null;
  }
  const testoSerie = (e, r) => {
    if (e.stretch) return "fatto";
    if (e.cardio) return `${it(r.r)} min, pendenza ${it(r.inc)}, ${it(r.kg)} km/h`;
    const q = `${it(r.r)} ${e.tempo ? "s" : r.r === 1 ? "ripetizione" : "ripetizioni"}`;
    return r.kg ? `${it(r.kg)} kg, ${q}` : q;
  };

  /* ---------- avvisi ---------- */
  let tt;
  function toast(m) { const el = $("#toast"); el.textContent = m; clearTimeout(tt); tt = setTimeout(() => { el.textContent = ""; }, 4000); }
  function chiedi(titolo, testo, si, azione) {
    const d = $("#dlg");
    d.innerHTML = `<h2>${esc(titolo)}</h2><p>${esc(testo)}</p><div class="btns"><button class="btn" data-si>${esc(si)}</button><button class="btn linea" data-no>Annulla</button></div>`;
    $("[data-si]", d).onclick = () => { d.close(); azione(); };
    $("[data-no]", d).onclick = () => d.close();
    d.showModal();
  }

  /* ---------- timer ---------- */
  let T = null, tick = 0, blocco = null, ultimoSec = 0;
  const el = $("#timer");
  function suona() {
    if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
    [0, .2, .4].forEach(d => Musica.bip(1175, d));
  }
  async function schermoAcceso() { try { if (!blocco) { blocco = await navigator.wakeLock.request("screen"); blocco.onrelease = () => { blocco = null; }; } } catch (e) { blocco = null; } }
  function avvisoMusica(e) { toast(Musica.pref.scelta === "spotify" ? Spotify.messaggio(e) : "Musica non disponibile, il timer continua"); disegnaTimer(); }
  /* o: { nome, fine, poi, musica } */
  function avviaTimer(sec, o) {
    $("#toast").textContent = ""; Musica.contesto(); schermoAcceso();
    T = { ...o, fine: Date.now() + sec * 1000, tot: sec, msg: o.fine }; ultimoSec = 0;
    el.classList.toggle("grande", !!o.musica);
    if (o.musica) Musica.avvia().then(disegnaTimer, avvisoMusica); else Musica.ferma();
    clearInterval(tick); tick = setInterval(disegnaTimer, 250); disegnaTimer();
    if (o.musica) $("[data-stop]", el).focus({ preventScroll: true });
  }
  function fermaTimer() { T = null; clearInterval(tick); el.hidden = true; Musica.ferma(true); if (blocco) blocco.release().catch(() => {}); }
  function disegnaTimer() {
    if (!T) return;
    const ms = T.fine - Date.now(), sec = Math.ceil(ms / 1000);
    if (ms <= 0) { const m = T.msg; fermaTimer(); if (ms > -3000) suona(); toast(m); return; }
    if (sec <= 3 && sec !== ultimoSec) Musica.bip(780);
    ultimoSec = sec;
    el.hidden = false;
    $(".n", el).textContent = T.nome;
    $(".v", el).textContent = orologio(sec);
    $(".poi", el).textContent = T.poi || "";
    $(".brano", el).textContent = Musica.titolo() ? `Musica: ${Musica.titolo()}` : "Musica spenta";
    $("[data-musica]", el).textContent = Musica.titolo() ? "Spegni musica" : "Accendi musica";
    $("[data-riduci]", el).textContent = el.classList.contains("grande") ? "Riduci" : "Apri";
    el.classList.toggle("senza", !T.musica);
    $(".fondo", el).style.setProperty("--q", Math.min(1, ms / 1000 / T.tot));
  }
  const allunga = s => { if (T) { T.fine += s * 1000; T.tot = Math.max(T.tot + s, 1); disegnaTimer(); } };
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || !T) return;
    if (b.dataset.piu) allunga(+b.dataset.piu);
    else if ("stop" in b.dataset) fermaTimer();
    else if ("riduci" in b.dataset) { el.classList.toggle("grande"); disegnaTimer(); }
    else if ("musica" in b.dataset) {
      if (Musica.titolo()) { Musica.ferma(true); disegnaTimer(); }
      else { if (Musica.pref.scelta === "no") Musica.scegli("giro"); Musica.avvia().then(disegnaTimer, avvisoMusica); disegnaTimer(); }
    }
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && T) { Musica.contesto(); disegnaTimer(); if (T) schermoAcceso(); } });
  function recupero() {
    const { w, i, id } = qui, e = ESERCIZI[id], righe = serie(w, id), k = righe.findIndex(r => !r.ok), dopo = ESERCIZI[SCHEDE[w].es[i + 1]];
    avviaTimer(e.rec, k < 0
      ? { nome: "Esercizio finito, recupera", fine: "Passa al prossimo esercizio", poi: dopo ? `Poi: ${dopo.n}` : "", musica: true }
      : { nome: "Recupero", fine: "Vai con la prossima serie", poi: `Poi: serie ${k + 1} di ${righe.length}`, musica: true });
  }

  /* ---------- schermate ---------- */
  const ORDINE = ["A", "B", "C"];
  function prossimo() {
    const oggi = Object.values(db.bozze).filter(b => stessoGiorno(b.t, Date.now())).sort((a, b) => b.t - a.t)[0];
    if (oggi) return oggi.w;
    const u = db.sessioni[db.sessioni.length - 1];
    return u ? ORDINE[(ORDINE.indexOf(u.w) + 1) % 3] : "A";
  }
  const ultima = w => { const s = db.sessioni.filter(x => x.w === w).pop(); return s ? `Ultima volta ${giorno(s.t)}` : "Mai fatto finora"; };

  function home() {
    const w = prossimo(), s = SCHEDE[w], inCorso = !!db.bozze[w];
    const fig = ESERCIZI[{ A: "chest", B: "squat", C: "shoulder" }[w]].fig;
    return `<div class="marca">SM-Gym</div>
      <section class="oggi">${Figura.ferma(fig)}<div class="lettera" aria-hidden="true">${w}</div>
        <h1>Allenamento ${w}: ${s.titolo.toLowerCase()}</h1><p>${s.es.length} voci, tapis roulant compreso. ${ultima(w)}.</p>
        <a class="btn nero" href="#a-${w}">${inCorso ? "Continua" : "Inizia"} allenamento ${w}</a></section>
      <h2>Gli altri allenamenti</h2>
      ${ORDINE.filter(x => x !== w).map(x => `<a class="riga" href="#a-${x}"><span class="grande">${x}</span><span class="corpo"><strong>${SCHEDE[x].titolo}</strong>${ultima(x)}</span></a>`).join("")}
      <h2>Come funziona</h2>
      <p>Apri un esercizio, guarda il movimento e scrivi carico e ripetizioni di ogni serie. Quando premi la spunta parte da solo il timer di recupero, con la musica.</p>
      <div class="btns"><a class="btn linea" href="#guida">Cosa vuol dire 3x10?</a></div>`;
  }

  const obiettivo = e => e.stretch ? "5-10 minuti" : e.cardio ? `${e.cardio.join("-")} minuti, pendenza ${e.inc}, ${e.vel} km/h`
    : e.tempo ? `${e.s} serie da ${minuti(e.r)}` : `${e.s} serie da ${e.r}${e.lato ? ` per ${e.lato}` : ""}`;

  function allenamento(w) {
    const s = SCHEDE[w], b = db.bozze[w], tot = s.es.length, ok = s.es.filter(id => completo(w, id)).length;
    const vecchia = b && !stessoGiorno(b.t, Date.now());
    return `<div class="testa"><a class="indietro" href="#home">${FRECCIA}Allenamenti</a></div>
      <h1>Allenamento ${w}: ${s.titolo.toLowerCase()}</h1>
      <div class="avanz"><i style="width:${ok / tot * 100}%"></i></div><p>${ok} di ${tot} completati</p>
      ${vecchia ? `<p class="avviso">Questo allenamento è iniziato ${giorno(b.t)} e non è stato concluso. Concludilo in fondo alla pagina, oppure eliminalo per ricominciare.</p>` : ""}
      <div>${s.es.map((id, i) => {
        const e = ESERCIZI[id], n = serie(w, id).length, f = fatte(w, id);
        return `<a class="riga" href="#e-${w}-${i}">${Figura.ferma(e.fig)}<span class="corpo"><strong>${e.n}</strong>${obiettivo(e)}</span><span class="stato ${f === n ? "ok" : ""}" aria-label="${f} serie fatte su ${n}">${f}/${n}</span></a>`;
      }).join("")}</div>
      <div class="btns"><button class="btn" data-az="concludi" data-w="${w}">Concludi allenamento</button>
      ${b ? `<button class="btn linea" data-az="scarta" data-w="${w}">Elimina i dati inseriti</button>` : ""}</div>`;
  }

  function frase(e) {
    if (e.stretch) return "Fai gli allungamenti qui sotto con calma, 5-10 minuti in tutto.";
    if (e.cardio) return `Cammina per ${e.cardio.join("-")} minuti con pendenza ${e.inc} e velocità ${e.vel} km/h.`;
    const per = e.lato ? ` per ${e.lato}` : "";
    return e.tempo ? `Resta in posizione ${minuti(e.r)}, riposa ${minuti(e.rec)}. Ripeti ${e.s} volte in tutto.`
      : `Fai ${e.r} ripetizioni${per}, riposa ${minuti(e.rec)}. Ripeti ${e.s} volte in tutto.`;
  }

  function campo(i, k, r, ph, lab) {
    return `<td><input inputmode="decimal" autocomplete="off" enterkeyhint="done" data-i="${i}" data-k="${k}" value="${esc(it(r[k]))}" placeholder="${esc(ph)}" aria-label="${lab}, serie ${i + 1}"></td>`;
  }
  function registro(w, id) {
    const e = ESERCIZI[id], righe = serie(w, id), p = precedente(id);
    const sp = (r, i) => `<td><button class="spunta" data-az="spunta" data-i="${i}" aria-pressed="${r.ok}" aria-label="Serie ${i + 1} fatta">${SPUNTA}</button></td>`;
    if (e.stretch) return `<table class="reg"><tr><td colspan="2" style="width:auto">Stretching fatto</td>${sp(righe[0], 0)}</tr></table>`;
    const testa = e.cardio ? "<th></th><th>Minuti</th><th>Pendenza</th><th>Km/h</th><th>Fatto</th>"
      : `<th>Serie</th><th>${e.kg}</th><th>${e.tempo ? "Secondi" : "Ripetizioni" + (e.lato ? ` per ${e.lato}` : "")}</th><th>Fatta</th>`;
    const corpo = righe.map((r, i) => {
      const q = p && (p.r[i] || p.r[p.r.length - 1]);
      return `<tr class="${r.ok ? "fatta" : ""}"><td>${i + 1}</td>` + (e.cardio
        ? campo(i, "r", r, e.cardio[0], "Minuti") + campo(i, "inc", r, e.inc, "Pendenza") + campo(i, "kg", r, e.vel, "Velocità")
        : campo(i, "kg", r, q && q.kg !== null ? it(q.kg) : e.corpo || e.tempo ? "0" : "kg", "Carico in kg") + campo(i, "r", r, e.r, e.tempo ? "Secondi" : "Ripetizioni")) + sp(r, i) + "</tr>";
    }).join("");
    let sotto = "";
    if (e.cardio) sotto = `<div class="due">${e.cardio.map(m => `<button class="btn linea" data-az="durata" data-s="${m * 60}">Avvia ${m} minuti</button>`).join("")}</div>`;
    else sotto = (e.tempo ? `<div class="btns"><button class="btn" data-az="durata" data-s="${e.r}">Avvia ${minuti(e.r)} di plank</button></div>` : "")
      + `<div class="due"><button class="btn linea" data-az="piu">Aggiungi serie</button><button class="btn linea" data-az="meno">Togli serie</button></div>
      <div class="btns"><button class="btn" data-az="recupera">Avvia recupero di ${minuti(e.rec)}</button></div>`;
    const prima = p ? `<p class="prec"><strong>La volta scorsa</strong> (${giorno(p.t, { day: "numeric", month: "long" })}): ${p.r.map(r => testoSerie(e, r)).join("; ")}.</p>` : "";
    return `<table class="reg"><thead><tr>${testa}</tr></thead><tbody>${corpo}</tbody></table>${sotto}${prima}`;
  }

  function spiegazione(id, w) {
    const e = ESERCIZI[id], passi = e.stretch ? STRETCH[w] : e.passi;
    return `${e.sicurezza ? `<p class="avviso">${e.sicurezza}</p>` : ""}${e.nota ? `<p class="nota">${e.nota}</p>` : ""}
      <h2>Come si esegue</h2><ol class="passi">${passi.map(x => `<li>${x}</li>`).join("")}</ol>
      <h2>Errori da evitare</h2><ul class="punti">${e.err.map(x => `<li>${x}</li>`).join("")}</ul>
      ${e.libero ? `<h2>${e.tipo === "Corpo libero" ? "Per adattarlo" : "Se vuoi farlo a corpo libero"}</h2><p>${e.libero}</p>` : ""}
      <h2>Attrezzo e muscoli</h2><p>${e.tipo}. Lavorano: ${e.m.toLowerCase()}.</p>`;
  }
  const scena = e => `<div class="scena"><div class="qui"></div><span class="fase"></span><button class="pausa" data-az="pausa">Ferma</button></div>${e.vista ? `<p style="margin-top:8px">${e.vista}. In rosso il muscolo che lavora.</p>` : ""}`;

  function esercizio(w, i) {
    const id = SCHEDE[w].es[i], e = ESERCIZI[id];
    return `<div class="testa"><a class="indietro" href="#a-${w}">${FRECCIA}Allenamento ${w}, ${i + 1} di ${SCHEDE[w].es.length}</a></div>
      ${scena(e)}<h1 style="margin-top:14px">${e.n}</h1><p class="frase">${frase(e)}</p>
      <div id="reg">${registro(w, id)}</div>${spiegazione(id, w)}`;
  }

  function guida() {
    const visti = [...new Set(ORDINE.flatMap(w => SCHEDE[w].es))].filter(x => x !== "stretching" && x !== "tapis2");
    return `<h1 style="margin-top:10px">Guida</h1>
      <p class="avviso">Le spiegazioni sono indicazioni generali. Se un movimento ti fa male fermati, e la prima volta fatti controllare da un istruttore.</p>
      <h2>Le parole della scheda</h2><dl>${GLOSSARIO.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>
      <h2>Tutti gli esercizi</h2>${visti.map(id => `<a class="riga" href="#g-${id}">${Figura.ferma(ESERCIZI[id].fig)}<span class="corpo"><strong>${ESERCIZI[id].n}</strong>${ESERCIZI[id].m}</span></a>`).join("")}`;
  }
  const schedaGuida = id => `<div class="testa"><a class="indietro" href="#guida">${FRECCIA}Guida</a></div>${scena(ESERCIZI[id])}<h1 style="margin-top:14px">${ESERCIZI[id].n}</h1>${spiegazione(id, "A")}`;

  let scelto = null;
  function progressi() {
    if (!db.sessioni.length) return `<h1 style="margin-top:10px">Progressi</h1><p class="vuoto">Qui vedrai come cambiano i carichi. Concludi il primo allenamento per iniziare.</p><div class="btns"><a class="btn" href="#a-${prossimo()}">Vai all'allenamento ${prossimo()}</a></div>`;
    const usati = Object.keys(ESERCIZI).filter(id => id !== "stretching" && precedente(id));
    if (!usati.includes(scelto)) scelto = usati.find(id => !ESERCIZI[id].cardio) || usati[0];
    return `<h1 style="margin-top:10px">Progressi</h1>
      ${scelto ? `<label class="campo"><span>Esercizio</span><select id="sel">${usati.map(id => `<option value="${id}" ${id === scelto ? "selected" : ""}>${ESERCIZI[id].n}</option>`).join("")}</select></label><div id="graf">${grafico(scelto)}</div>` : ""}
      <h2>Allenamenti fatti: ${db.sessioni.length}</h2>
      ${db.sessioni.map((s, i) => `<a class="riga" href="#s-${s.t}"><span class="grande">${s.w}</span><span class="corpo"><strong>${giorno(s.t)}</strong>${Object.values(s.es).flat().filter(r => r.ok).length} serie fatte</span></a>`).reverse().join("")}`;
  }
  function grafico(id) {
    const e = ESERCIZI[id];
    const tutti = db.sessioni.map(s => ({ t: s.t, r: (s.es[id] || []).filter(x => x.ok) })).filter(x => x.r.length).slice(-12);
    const conKg = !e.cardio && tutti.some(x => x.r.some(r => r.kg));
    const pt = tutti.map(x => ({ t: x.t, v: Math.max(...x.r.map(r => (conKg ? r.kg : r.r) || 0)) }));
    const u = conKg ? "kg" : e.cardio ? "min" : e.tempo ? "s" : "rip.";
    const cosa = conKg ? "Carico più alto di ogni allenamento" : e.cardio ? "Minuti di ogni allenamento" : e.tempo ? "Tempo più lungo di ogni allenamento" : "Più ripetizioni in una serie";
    const max = Math.max(...pt.map(p => p.v)), min = Math.min(...pt.map(p => p.v));
    const X = i => pt.length === 1 ? 170 : 24 + i * (292 / (pt.length - 1)), Y = v => max === min ? 80 : 130 - (v - min) / (max - min) * 90;
    const gg = p => giorno(p.t, { day: "numeric", month: "short" });
    return `<p style="margin-top:14px">${cosa}. Ora: <strong>${it(pt[pt.length - 1].v)} ${u}</strong>.</p>
      <svg class="graf" viewBox="0 0 340 180" role="img" aria-label="${cosa}: ${pt.map(p => `${gg(p)} ${it(p.v)} ${u}`).join(", ")}"><line class="g" x1="10" x2="330" y1="150" y2="150"/>
      <polyline class="l" points="${pt.map((p, i) => `${X(i)},${Y(p.v)}`).join(" ")}"/>
      ${pt.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="5"/>${pt.length < 8 || i === 0 || i === pt.length - 1 ? `<text x="${X(i)}" y="${Y(p.v) - 13}" text-anchor="middle">${it(p.v)}</text>` : ""}`).join("")}
      <text x="${pt.length === 1 ? 170 : 10}" y="170" text-anchor="${pt.length === 1 ? "middle" : "start"}">${gg(pt[0])}</text>${pt.length > 1 ? `<text x="330" y="170" text-anchor="end">${gg(pt[pt.length - 1])}</text>` : ""}</svg>`;
  }
  function sessione(t) {
    const s = db.sessioni.find(x => x.t === t);
    if (!s) return progressi();
    return `<div class="testa"><a class="indietro" href="#progressi">${FRECCIA}Progressi</a></div><h1>Allenamento ${s.w}, ${giorno(s.t)}</h1>
      <dl>${SCHEDE[s.w].es.filter(id => (s.es[id] || []).some(r => r.ok)).map(id => `<dt>${ESERCIZI[id].n}</dt>${s.es[id].filter(r => r.ok).map((r, i) => `<dd>${ESERCIZI[id].cardio || ESERCIZI[id].stretch ? "" : `Serie ${i + 1}: `}${testoSerie(ESERCIZI[id], r)}</dd>`).join("")}`).join("")}</dl>
      <div class="btns"><button class="btn linea" data-az="elimina" data-t="${s.t}">Elimina questo allenamento</button></div>`;
  }
  function dati() {
    return `<h1 style="margin-top:10px">Dati e copia di sicurezza</h1>
      <p style="margin-top:12px">Carichi e ripetizioni restano solo su questo dispositivo: nessun altro li vede. Se cambi telefono o cancelli i dati del browser li perdi, quindi scarica ogni tanto una copia.</p>
      <div class="btns"><button class="btn" data-az="esporta">Scarica una copia</button><button class="btn linea" data-az="importa">Ripristina da una copia</button></div><input type="file" id="file" accept=".json,application/json" hidden>
      <h2>Mettila sulla schermata Home</h2>
      <ul class="punti"><li>iPhone: apri il sito in Safari, premi Condividi, poi «Aggiungi alla schermata Home».</li><li>Android: apri il sito in Chrome, premi i tre puntini, poi «Aggiungi a schermata Home».</li></ul>
      <p style="margin-top:10px">Fallo prima di registrare i primi carichi: su iPhone l'app sulla Home ha un archivio separato da Safari. Dopo la prima apertura funziona anche senza connessione.</p>`;
  }

  let liste = null;
  function opzioni() {
    const v = Spotify.link, l = liste || [], c = l.some(x => x.uri === v);
    return `${v ? "" : `<option value="">${liste ? "Scegli una playlist" : "Carico le tue playlist..."}</option>`}${v && !c ? `<option value="${esc(v)}" selected>${esc(Spotify.nome || "Link incollato")}</option>` : ""}${l.map(x => `<option value="${esc(x.uri)}" ${x.uri === v ? "selected" : ""}>${esc(x.nome)}</option>`).join("")}`;
  }
  function lettore() {
    const b = Spotify.brano, su = Spotify.suonando;
    const t = b ? `<strong>${esc(b.titolo)}</strong>${esc(b.chi)}` : Spotify.remoto ? "Questo browser non riproduce Spotify: la musica uscirà dall'app Spotify, tienila aperta." : Spotify.pronto ? "Pronto. Scegli una playlist e premi Ascolta." : "Preparo il lettore...";
    return `<p class="brano-ora">${t}</p><div class="comandi"><button data-az="dietro" aria-label="Brano precedente">Indietro</button><button class="pieno" data-az="suona">${su ? "Pausa" : "Ascolta"}</button><button data-az="avanti" aria-label="Brano successivo">Avanti</button></div>`;
  }
  function caricaListe() {
    if (liste || !Spotify.collegato || !$("#sp-lista")) return;
    Spotify.playlist().then(l => { liste = l; const s = $("#sp-lista"); if (s) s.innerHTML = opzioni(); }, e => toast(Spotify.messaggio(e)));
  }
  Spotify.ascolta(() => { const l = $("#lettore"); if (l) l.innerHTML = lettore(); disegnaTimer(); }, e => { toast(Spotify.messaggio(e)); if (e.codice === "accesso" && $("#lettore")) rotta(false); });

  function musica() {
    const p = Musica.pref, voce = (k, n, d, ascolta) => `<div class="voce"><label><input type="radio" name="musica" value="${k}" ${p.scelta === k ? "checked" : ""}><span><strong>${esc(n)}</strong>${d}</span></label>${ascolta ? `<button data-az="assaggio" data-k="${k}" aria-label="Ascolta ${esc(n)}">Ascolta</button>` : ""}</div>`;
    const spot = !Spotify.possibile ? `<p class="nota">Questa è l'anteprima: Spotify funziona dal sito definitivo su GitHub.</p>`
      : !Spotify.collegato ? `<p>Ascolti la tua musica direttamente qui, senza aprire l'app Spotify. Premi il pulsante, accedi e dai il permesso: serve Premium.</p>
        <div class="btns"><button class="btn" data-az="collega">Collega Spotify</button></div>`
      : `<div id="lettore">${lettore()}</div>
        <label class="campo"><span>Cosa ascoltare</span><select id="sp-lista">${opzioni()}</select></label>
        <label class="campo"><span>Oppure incolla un link di Spotify</span><input class="testo" id="sp-link" inputmode="url" autocomplete="off" autocapitalize="none" placeholder="https://open.spotify.com/playlist/..."></label>
        <div class="voce"><label><input type="checkbox" id="sp-caso" ${Spotify.casuale ? "checked" : ""}><span><strong>Riproduzione casuale</strong></span></label></div>
        <div class="voce"><label><input type="checkbox" id="sp-pausa" ${Spotify.conPausa ? "checked" : ""}><span><strong>Metti in pausa a fine recupero</strong>Togli la spunta per ascoltarla anche durante l'esercizio</span></label></div>
        <div class="btns"><button class="btn linea" data-az="scollega">Scollega Spotify</button></div>`;
    return `<h1 style="margin-top:10px">Musica del recupero</h1>
      <p style="margin-top:12px">Parte con il timer dopo ogni serie. Negli ultimi 3 secondi senti tre segnali: è ora di ripartire.</p>
      <h2>Spotify</h2>${spot}
      <fieldset><legend>Cosa vuoi sentire</legend>
      ${Spotify.collegato || p.scelta === "spotify" ? voce("spotify", "Spotify", Spotify.collegato ? "La tua musica" : "Da ricollegare qui sopra") : ""}
      ${voce("giro", "Basi dell'app a rotazione", "Una diversa a ogni recupero")}
      ${Object.entries(Musica.BASI).map(([k, b]) => voce(k, b.n, b.d, true)).join("")}
      ${p.nome ? voce("mio", p.nome, "Il tuo brano", true) : ""}
      ${voce("no", "Nessuna musica", "Solo i segnali finali")}</fieldset>
      <label class="campo"><span>Volume delle basi dell'app</span><input type="range" id="vol" min="0" max="100" value="${p.vol}"></label>
      <div class="btns"><button class="btn linea" data-az="brano">${p.nome ? "Cambia il tuo brano" : "Usa un tuo file audio"}</button>${p.nome ? `<button class="btn linea" data-az="togli">Togli il tuo brano</button>` : ""}</div>
      <input type="file" id="audio" accept="audio/*,.mp3,.m4a,.ogg,.wav" hidden>`;
  }

  /* ---------- navigazione ---------- */
  let qui = {}, fermo = false;
  function avviaFigura() {
    const host = $(".qui"); if (!host) return Figura.stop();
    const e = ESERCIZI[qui.id];
    fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    muovi(host, e);
  }
  function muovi(host, e) {
    const f = $(".fase"), b = $(".pausa");
    b.textContent = fermo ? "Avvia" : "Ferma";
    if (fermo) { Figura.stop(); host.innerHTML = Figura.ferma(e.fig); f.textContent = "In trasparenza la partenza"; }
    else Figura.anima(host, e, p => { f.textContent = e.fasi[p]; });
  }
  function rotta(sali = true) {
    if (!T) Musica.ferma();
    const h = location.hash.slice(1).split("-"), [a, b, c] = h;
    let html, tab = "home"; qui = {};
    if (a === "a" && Object.hasOwn(SCHEDE, b)) html = allenamento(b);
    else if (a === "e" && Object.hasOwn(SCHEDE, b) && SCHEDE[b].es[+c]) { qui = { w: b, i: +c, id: SCHEDE[b].es[+c] }; html = esercizio(b, +c); }
    else if (a === "guida") { tab = "guida"; html = guida(); }
    else if (a === "g" && Object.hasOwn(ESERCIZI, b)) { tab = "guida"; qui = { id: b }; html = schedaGuida(b); }
    else if (a === "progressi") { tab = "progressi"; html = progressi(); }
    else if (a === "s") { tab = "progressi"; html = sessione(+b); }
    else if (a === "musica") { tab = "musica"; html = musica(); }
    else if (a === "dati") { tab = "dati"; html = dati(); }
    else html = home();
    app.innerHTML = html;
    if (sali && el.classList.contains("grande")) { el.classList.remove("grande"); disegnaTimer(); }
    if (qui.w) {
      const n = SCHEDE[qui.w].es.length, fine = qui.i === n - 1;
      nav.className = "piede"; nav.setAttribute("aria-label", "Esercizi");
      nav.innerHTML = `<a href="${qui.i ? `#e-${qui.w}-${qui.i - 1}` : `#a-${qui.w}`}">${qui.i ? "Precedente" : "Elenco"}</a><a class="avanti" href="${fine ? `#a-${qui.w}` : `#e-${qui.w}-${qui.i + 1}`}">${fine ? "Torna all'elenco" : `Poi: ${ESERCIZI[SCHEDE[qui.w].es[qui.i + 1]].n}`}</a>`;
    } else {
      nav.className = "nav"; nav.setAttribute("aria-label", "Menu");
      nav.innerHTML = [["home", "#home", "Allenati", "M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"], ["progressi", "#progressi", "Progressi", "M3 19l6-7 4 4 8-10"], ["guida", "#guida", "Guida", "M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z"], ["musica", "#musica", "Musica", "M9 18V6l11-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z"], ["dati", "#dati", "Dati", "M12 3v12M7 10l5 5 5-5M4 20h16"]]
        .map(([k, l, n, d]) => `<a href="${l}" ${k === tab ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</a>`).join("");
    }
    avviaFigura(); caricaListe();
    if (sali) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
  }
  addEventListener("hashchange", () => rotta());
  const ridisegna = () => { $("#reg").innerHTML = registro(qui.w, qui.id); };

  /* ---------- azioni ---------- */
  app.addEventListener("input", ev => {
    const el = ev.target; if (el.id === "vol") return Musica.volume(+el.value); if (!el.dataset.k) return;
    const v = num(el.value);
    el.classList.toggle("errore", el.value.trim() !== "" && v === null);
    serieDaScrivere(qui.w, qui.id)[+el.dataset.i][el.dataset.k] = v; salva();
  });
  app.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.dataset.k) ev.target.blur(); });
  app.addEventListener("change", ev => {
    if (ev.target.id === "sel") { scelto = ev.target.value; $("#graf").innerHTML = grafico(scelto); }
    if (ev.target.id === "file") leggi(ev.target);
    if (ev.target.id === "sp-pausa") Spotify.imposta({ pausa: ev.target.checked });
    if (ev.target.id === "sp-caso") Spotify.imposta({ caso: ev.target.checked });
    if (ev.target.id === "sp-link") salvaLink(ev.target);
    if (ev.target.id === "sp-lista" && ev.target.value) { Spotify.scegli(ev.target.value, ev.target.selectedOptions[0].textContent); suonaSpotify(); }
    if (ev.target.name === "musica") { Musica.ferma(); Musica.scegli(ev.target.value); }
    if (ev.target.id === "audio" && ev.target.files[0]) Musica.aggiungi(ev.target.files[0]).then(() => { rotta(false); toast("Brano aggiunto e selezionato"); }, x => toast(x.message === "spazio" ? "Il telefono non ha spazio per salvare il brano" : "Questo file audio non si può riprodurre"));
  });

  function salvaLink(c) {
    const v = c.value.trim(); if (!v) return;
    const l = Spotify.leggiLink(v); c.classList.toggle("errore", !l);
    if (!l) return toast("Link non valido: in Spotify usa Condividi, poi Copia link");
    Spotify.scegli(l.uri, "Link incollato"); c.value = ""; $("#sp-lista").innerHTML = opzioni(); suonaSpotify();
  }
  function suonaSpotify() { if (!T) Musica.ferma(); Spotify.suona().catch(e => { if (e.codice !== "superato") toast(Spotify.messaggio(e)); }); }
  const azioni = {
    collega() { Spotify.accedi().catch(() => toast("Accesso a Spotify non riuscito")); },
    suona() { if (Spotify.suonando) Spotify.pausa(); else suonaSpotify(); },
    avanti() { Spotify.avanti(); }, dietro() { Spotify.dietro(); },
    scollega() { chiedi("Scollegare Spotify?", "Potrai ricollegarlo quando vuoi.", "Scollega", () => { Musica.ferma(); Spotify.scollega(); liste = null; if (Musica.pref.scelta === "spotify") Musica.scegli("giro"); rotta(false); }); },
    spunta(b) {
      const e = ESERCIZI[qui.id], i = +b.dataset.i, r = serieDaScrivere(qui.w, qui.id)[i];
      if (r.ok) { r.ok = false; salva(); return ridisegna(); }
      const tr = b.closest("tr"), brutto = $(".errore", tr);
      if (brutto) { brutto.focus(); return toast("Scrivi solo numeri, per esempio 22,5"); }
      if (!e.stretch) {
        const p = precedente(qui.id), q = p && (p.r[i] || p.r[p.r.length - 1]);
        if (r.kg === null) {
          if (q && q.kg !== null) r.kg = q.kg;
          else if (e.corpo || e.tempo) r.kg = 0;
          else if (e.cardio) r.kg = e.vel;
          else { $('[data-k="kg"]', tr).focus(); return toast("Scrivi prima il carico in kg"); }
        }
        if (r.r === null) r.r = e.cardio ? e.cardio[0] : e.r;
        if (e.cardio && r.inc === null) r.inc = e.inc;
      }
      r.ok = true; salva(); ridisegna();
      if (e.rec) recupero();
      else if (T) fermaTimer();
    },
    piu() { const s = serieDaScrivere(qui.w, qui.id); if (s.length < 30) s.push(vuota(ESERCIZI[qui.id])); salva(); ridisegna(); },
    meno() {
      const s = serieDaScrivere(qui.w, qui.id);
      if (s.length < 2) return toast("Serve almeno una serie");
      const u = s[s.length - 1], via = () => { s.pop(); salva(); ridisegna(); };
      u.ok || u.kg !== null || u.r !== null ? chiedi("Togliere l'ultima serie?", "Contiene dati già scritti.", "Togli serie", via) : via();
    },
    durata(b) { const e = ESERCIZI[qui.id]; avviaTimer(+b.dataset.s, { nome: e.cardio ? "Tapis roulant" : "Tieni la posizione", fine: e.cardio ? "Tempo finito: segna i minuti e premi la spunta" : "Tempo finito: premi la spunta" }); },
    recupera() { recupero(); },
    assaggio(b) { fermaTimer(); Musica.assaggio(b.dataset.k).catch(() => toast("Brano non disponibile")); },
    brano() { $("#audio").click(); },
    async togli() { await Musica.togliMio(); rotta(false); },
    pausa() { fermo = !fermo; muovi($(".qui"), ESERCIZI[qui.id]); },
    concludi(b) {
      const w = b.dataset.w, z = db.bozze[w], n = z ? Object.values(z.es).flat().filter(r => r.ok).length : 0;
      if (!n) return toast("Segna almeno una serie con la spunta");
      const manca = SCHEDE[w].es.filter(id => !completo(w, id)).length;
      chiedi("Concludere l'allenamento?", manca ? `Non completati: ${manca}. Verranno salvate solo le serie con la spunta.` : "Hai completato tutto.", "Concludi", () => {
        const es = {};
        for (const k in z.es) { const r = z.es[k].filter(x => x.ok); if (r.length) es[k] = r; }
        db.sessioni.push({ w, t: z.t, es }); db.sessioni.sort((a, c) => a.t - c.t); delete db.bozze[w]; salva(); fermaTimer();
        location.hash = "#progressi"; toast(`Allenamento ${w} salvato`);
      });
    },
    scarta(b) { chiedi("Eliminare i dati inseriti?", "Carichi e ripetizioni di questo allenamento non saranno salvati.", "Elimina", () => { delete db.bozze[b.dataset.w]; salva(); rotta(); }); },
    elimina(b) { chiedi("Eliminare questo allenamento?", "Non potrai recuperarlo, a meno che tu abbia una copia.", "Elimina", () => { db.sessioni = db.sessioni.filter(s => s.t !== +b.dataset.t); salva(); location.hash = "#progressi"; }); },
    async esporta() {
      const nome = `sm-gym-${new Date().toISOString().slice(0, 10)}.json`, testo = JSON.stringify(db, null, 1);
      const file = new File([testo], nome, { type: "application/json" });
      try { if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] }); }
      catch (e) { if (e.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = nome; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    },
    importa() { $("#file").click(); }
  };
  app.addEventListener("click", ev => { const b = ev.target.closest("[data-az]"); if (b) azioni[b.dataset.az](b); });
  async function leggi(inp) {
    const f = inp.files[0]; inp.value = ""; if (!f) return;
    let d = null; try { d = pulisci(JSON.parse(await f.text())); } catch (e) { d = null; }
    if (!d) return toast("Questo file non è una copia di SM-Gym");
    chiedi("Ripristinare questa copia?", `Contiene ${d.sessioni.length} allenamenti e sostituisce i dati presenti ora.`, "Ripristina", () => { db = d; salva(); location.hash = "#progressi"; toast("Copia ripristinata"); });
  }

  rotta();
  Spotify.rientro().then(ok => { if (ok) { Musica.scegli("spotify"); rotta(); toast("Spotify collegato"); } }, e => { rotta(); toast(Spotify.messaggio(e)); });
  navigator.storage?.persist?.().catch(() => {});
  if ("serviceWorker" in navigator && location.protocol === "https:" && location.hostname.endsWith("github.io")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
