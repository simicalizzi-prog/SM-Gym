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
  const minuti = s => { const m = Math.floor(s / 60), q = s % 60, a = m === 1 ? "1 minuto" : `${m} minuti`; return !m ? `${q} secondi` : q ? `${a} e ${q} secondi` : a; };
  const orologio = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const giorno = (t, o) => new Date(t).toLocaleDateString("it-IT", o || { weekday: "long", day: "numeric", month: "long" });
  const stessoGiorno = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
  const SPUNTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
  const FRECCIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  /* ---------- dati ---------- */
  const MISURE = {
    peso: ["Peso", "kg", 25, 300], grasso: ["Massa grassa", "%", 2, 70], muscoli: ["Massa muscolare", "kg", 10, 150], vita: ["Vita", "cm", 40, 200], petto: ["Petto", "cm", 50, 200], fianchi: ["Fianchi", "cm", 50, 200],
    braccio: ["Braccio", "cm", 15, 70], coscia: ["Coscia", "cm", 25, 110], polpaccio: ["Polpaccio", "cm", 18, 70], battiti: ["Battiti a riposo", "al minuto", 30, 150]
  };
  let db = { sessioni: [], bozze: {}, programmi: [Programma.base()], attivo: "base", miei: {}, corpo: [], altezza: null }, salvabile = true;
  /* tabelle del programma in uso: si rifanno con attiva() a ogni modifica */
  let ESERCIZI, SCHEDE, ORDINE;
  const idDi = k => k.split("~")[0];
  const attivo = () => db.programmi.find(p => p.id === db.attivo) || db.programmi[0];
  function attiva() { const m = Programma.monta(attivo(), db.miei); ESERCIZI = m.es; SCHEDE = m.sk; ORDINE = Object.keys(m.sk); }
  const def = k => ESERCIZI[k] || ESERCIZI[idDi(k)];
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  const iso = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  function pulisci(d) {
    if (!d || !Array.isArray(d.sessioni)) return null;
    const n = v => typeof v === "number" && isFinite(v) && v >= 0 ? v : null;
    const miei = {};
    for (const k of Object.keys(d.miei || {}).slice(0, 500)) if (/^x_[a-z0-9_]{1,40}$/.test(k) && d.miei[k]?.n) miei[k] = { n: Programma.testo(d.miei[k].n, 60) };
    const programmi = (Array.isArray(d.programmi) ? d.programmi : []).slice(0, 50).map(p => Programma.pulisci(p, miei)).filter(Boolean);
    if (!programmi.length) programmi.push(Programma.base());
    const noto = k => /^[a-z][a-z0-9_]*(~\d{1,2})?$/.test(k) && (Object.hasOwn(LIBRERIA, idDi(k)) || Object.hasOwn(miei, idDi(k)));
    const sess = s => {
      if (!s || !/^[A-J]$/.test(s.w) || !n(s.t) || !s.es || typeof s.es !== "object") return null;
      const es = {};
      for (const k of Object.keys(s.es)) if (noto(k) && Array.isArray(s.es[k]))
        es[k] = s.es[k].slice(0, 30).map(r => ({ kg: n(r?.kg), r: n(r?.r), inc: n(r?.inc), ok: r?.ok === true }));
      const p = typeof s.p === "string" && /^[a-z0-9]{1,20}$/.test(s.p) ? s.p : "base";
      return { w: s.w, t: s.t, p, ti: Programma.testo(s.ti, 50) || (p === "base" && SCHEDA_BASE[s.w]?.titolo) || "Allenamento", es, ...(n(s.mm) ? { mm: s.mm, min: n(s.min) || 0 } : {}) };
    };
    const bozze = {};
    for (const v of Object.values(d.bozze || {})) { const b = sess(v); if (b) bozze[`${b.p}.${b.w}`] = b; }
    const corpo = (Array.isArray(d.corpo) ? d.corpo : []).filter(c => c && ISO.test(c.g)).slice(-3000).map(c => { const o = { g: c.g }; for (const k in MISURE) if (n(c[k])) o[k] = c[k]; return o; }).filter(c => Object.keys(c).length > 1).sort((a, b) => a.g < b.g ? -1 : 1);
    return { sessioni: d.sessioni.map(sess).filter(Boolean).sort((a, b) => a.t - b.t), bozze, programmi, attivo: programmi.some(p => p.id === d.attivo) ? d.attivo : programmi[0].id, miei, corpo, altezza: n(d.altezza) || null };
  }
  try { db = pulisci(JSON.parse(localStorage.getItem(CHIAVE))) || db; } catch (e) { console.error(e); /* si riparte da vuoto */ }
  attiva();
  function salva() {
    try { localStorage.setItem(CHIAVE, JSON.stringify(db)); }
    catch (e) { if (salvabile) toast("Il browser non salva i dati. Esci dalla navigazione privata."); salvabile = false; }
  }
  const vuota = e => e.cardio ? { kg: e.vel ?? null, r: e.cardio[0], inc: e.inc ?? null, ok: false } : { kg: null, r: null, inc: null, ok: false };
  const kb = w => `${db.attivo}.${w}`;
  const bozza = w => db.bozze[kb(w)] || (db.bozze[kb(w)] = { w, p: db.attivo, ti: SCHEDE[w].titolo, t: Date.now(), es: {} });
  const serie = (w, id) => {
    const e = ESERCIZI[id];
    return db.bozze[kb(w)]?.es[id] || Array.from({ length: e.s }, () => vuota(e));
  };
  const serieDaScrivere = (w, id) => { const b = bozza(w); return b.es[id] || (b.es[id] = serie(w, id)); };
  const fatte = (w, id) => serie(w, id).filter(r => r.ok).length;
  const completo = (w, id) => serie(w, id).every(r => r.ok);
  const serieDi = (s, id) => Object.keys(s.es).filter(k => idDi(k) === id).flatMap(k => s.es[k]).filter(x => x.ok);
  function precedente(k) {
    for (let i = db.sessioni.length - 1; i >= 0; i--) {
      const s = db.sessioni[i], pari = (s.es[k] || []).filter(x => x.ok), r = pari.length ? pari : serieDi(s, idDi(k));
      if (r.length) return { t: s.t, r };
    }
    return null;
  }
  const testoSerie = (e, r) => {
    if (e.stretch) return "fatto";
    if (e.soloMin) return `${it(r.r)} min`;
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
  function prossimo() {
    const oggi = Object.values(db.bozze).filter(b => b.p === db.attivo && SCHEDE[b.w] && stessoGiorno(b.t, Date.now())).sort((a, b) => b.t - a.t)[0];
    if (oggi) return oggi.w;
    const u = db.sessioni.filter(s => s.p === db.attivo).pop();
    return u ? ORDINE[(ORDINE.indexOf(u.w) + 1) % ORDINE.length] : "A";
  }
  const ultima = w => { const s = db.sessioni.filter(x => x.w === w && x.p === db.attivo).pop(); return s ? `Ultima volta ${giorno(s.t)}` : "Mai fatto finora"; };

  function home() {
    const w = prossimo(), s = SCHEDE[w], inCorso = !!db.bozze[kb(w)];
    const k = s.es.find(x => ESERCIZI[x].fig && !ESERCIZI[x].cardio && !ESERCIZI[x].stretch), altri = ORDINE.filter(x => x !== w);
    return `<div class="marca">SM-Gym</div>
      <section class="oggi">${k ? Figura.ferma(ESERCIZI[k].fig) : ""}<div class="lettera" aria-hidden="true">${w}</div>
        <h1>Allenamento ${w}: ${esc(s.titolo.toLowerCase())}</h1><p>${s.es.length} ${s.es.length === 1 ? "voce" : "voci"} in elenco. ${ultima(w)}.</p>
        <a class="btn nero" href="#a-${w}">${inCorso ? "Continua" : "Inizia"} allenamento ${w}</a></section>
      ${altri.length ? `<h2>Gli altri allenamenti</h2>${altri.map(x => `<a class="riga" href="#a-${x}"><span class="grande">${x}</span><span class="corpo"><strong>${esc(SCHEDE[x].titolo)}</strong>${ultima(x)}</span></a>`).join("")}` : ""}
      <h2>Scheda in uso: ${esc(attivo().nome)}</h2>
      <p>Hai una scheda nuova? Carica il PDF e l'app aggiorna gli allenamenti.</p>
      <div class="btns"><a class="btn linea" href="#schede">Cambia o modifica la scheda</a></div>`;
  }

  const testoRip = e => e.rip === "max" ? "più ripetizioni possibili" : !e.rip ? String(e.r) : e.rip.split(/[-/]/).length > 2 ? e.rip.split(/[-/]/).join(", ") : e.rip.replace("/", "-");
  const obiettivo = e => e.stretch ? "5-10 minuti" : e.cardio ? `${e.cardio.join("-")} minuti${e.soloMin ? "" : `, pendenza ${e.inc}, ${e.vel} km/h`}`
    : e.tempo ? `${e.s} serie da ${minuti(e.r)}` : `${e.s} serie da ${testoRip(e)}${e.lato ? ` per ${e.lato}` : ""}`;

  function allenamento(w) {
    const s = SCHEDE[w], b = db.bozze[kb(w)], tot = s.es.length, ok = s.es.filter(id => completo(w, id)).length;
    const vecchia = b && !stessoGiorno(b.t, Date.now());
    return `<div class="testa"><a class="indietro" href="#home">${FRECCIA}Allenamenti</a></div>
      <h1>Allenamento ${w}: ${esc(s.titolo.toLowerCase())}</h1>
      <div class="avanz"><i style="width:${ok / tot * 100}%"></i></div><p>${ok} di ${tot} completati</p>
      ${vecchia ? `<p class="avviso">Questo allenamento è iniziato ${giorno(b.t)} e non è stato concluso. Concludilo in fondo alla pagina, oppure eliminalo per ricominciare.</p>` : ""}
      <div>${s.es.map((id, i) => {
        const e = ESERCIZI[id], n = serie(w, id).length, f = fatte(w, id);
        return `<a class="riga" href="#e-${w}-${i}">${Figura.ferma(e.fig)}<span class="corpo"><strong>${esc(e.n)}</strong>${obiettivo(e)}</span><span class="stato ${f === n ? "ok" : ""}" aria-label="${f} serie fatte su ${n}">${f}/${n}</span></a>`;
      }).join("")}</div>
      <div class="btns"><button class="btn" data-az="concludi" data-w="${w}">Concludi allenamento</button><a class="btn linea" href="#sk-${db.attivo}">Modifica la scheda</a>
      ${b ? `<button class="btn linea" data-az="scarta" data-w="${w}">Elimina i dati inseriti</button>` : ""}</div>`;
  }

  function frase(e) {
    if (e.stretch) return "Fai gli allungamenti qui sotto con calma, 5-10 minuti in tutto.";
    if (e.cardio) return e.soloMin ? `Continua per ${e.cardio.join("-")} minuti a ritmo costante.` : `Cammina per ${e.cardio.join("-")} minuti con pendenza ${e.inc} e velocità ${e.vel} km/h.`;
    const riposo = e.rec ? `, riposa ${minuti(e.rec)}` : "", volte = e.s === 1 ? "Una volta sola." : `Ripeti ${e.s} volte in tutto.`;
    if (e.tempo) return `Resta in posizione ${minuti(e.r)}${riposo}. ${volte}`;
    if (e.rip === "max") return `Fai più ripetizioni che riesci con buona tecnica${riposo}. ${volte}`;
    const per = e.lato ? ` per ${e.lato}` : "", q = (e.rip || "").split(/[-/]/);
    return q.length > 2 ? `Fai ${e.s} serie con queste ripetizioni${per}: ${Array.from({ length: e.s }, (_, i) => e.ripDi(i)).join(", ")}${e.rec ? `. Tra una e l'altra riposa ${minuti(e.rec)}` : ""}.` : `Fai ${testoRip(e)} ripetizioni${per}${riposo}. ${volte}`;
  }

  function campo(i, k, r, ph, lab) {
    return `<td><input inputmode="decimal" autocomplete="off" enterkeyhint="done" data-i="${i}" data-k="${k}" value="${esc(it(r[k]))}" placeholder="${esc(ph)}" aria-label="${lab}, serie ${i + 1}"></td>`;
  }
  function registro(w, id) {
    const e = ESERCIZI[id], righe = serie(w, id), p = precedente(id);
    const sp = (r, i) => `<td><button class="spunta" data-az="spunta" data-i="${i}" aria-pressed="${r.ok}" aria-label="Serie ${i + 1} fatta">${SPUNTA}</button></td>`;
    if (e.stretch) return `<table class="reg"><tr><td colspan="2" style="width:auto">Stretching fatto</td>${sp(righe[0], 0)}</tr></table>`;
    const testa = e.soloMin ? "<th></th><th>Minuti</th><th>Fatto</th>" : e.cardio ? "<th></th><th>Minuti</th><th>Pendenza</th><th>Km/h</th><th>Fatto</th>"
      : `<th>Serie</th><th>${e.kg}</th><th>${e.tempo ? "Secondi" : "Ripetizioni" + (e.lato ? ` per ${e.lato}` : "")}</th><th>Fatta</th>`;
    const corpo = righe.map((r, i) => {
      const q = p && (p.r[i] || p.r[p.r.length - 1]);
      return `<tr class="${r.ok ? "fatta" : ""}"><td>${i + 1}</td>` + (e.soloMin ? campo(i, "r", r, e.cardio[0], "Minuti") : e.cardio
        ? campo(i, "r", r, e.cardio[0], "Minuti") + campo(i, "inc", r, e.inc, "Pendenza") + campo(i, "kg", r, e.vel, "Velocità")
        : campo(i, "kg", r, q && q.kg !== null ? it(q.kg) : e.corpo || e.tempo ? "0" : "kg", "Carico in kg") + campo(i, "r", r, (e.ripDi ? e.ripDi(i) : e.r) ?? "max", e.tempo ? "Secondi" : "Ripetizioni")) + sp(r, i) + "</tr>";
    }).join("");
    let sotto = "";
    if (e.cardio) sotto = `<div class="due">${e.cardio.map(m => `<button class="btn linea" data-az="durata" data-s="${m * 60}">Avvia ${m} minuti</button>`).join("")}</div>`;
    else sotto = (e.tempo ? `<div class="btns"><button class="btn" data-az="durata" data-s="${e.r}">Avvia ${minuti(e.r)}</button></div>` : "")
      + `<div class="due"><button class="btn linea" data-az="piu">Aggiungi serie</button><button class="btn linea" data-az="meno">Togli serie</button></div>
${e.rec ? `<div class="btns"><button class="btn" data-az="recupera">Avvia recupero di ${minuti(e.rec)}</button></div>` : ""}`;
    const prima = p ? `<p class="prec"><strong>La volta scorsa</strong> (${giorno(p.t, { day: "numeric", month: "long" })}): ${p.r.map(r => testoSerie(e, r)).join("; ")}.</p>` : "";
    return `<table class="reg"><thead><tr>${testa}</tr></thead><tbody>${corpo}</tbody></table>${sotto}${prima}`;
  }

  const GRUPPI = { A: "Petto e braccia", B: "Gambe e addome", C: "Schiena e spalle" };
  function allunga_(w) {
    const g = [...new Set((SCHEDE[w]?.es || []).map(k => ESERCIZI[k].cardio ? null : ESERCIZI[k].g).filter(Boolean))].sort(), l = g.length ? g : ["A", "B", "C"];
    return l.map(x => `${l.length > 1 ? `<h3>${GRUPPI[x]}</h3>` : ""}<ol class="passi">${STRETCH[x].map(p => `<li>${p}</li>`).join("")}</ol>`).join("");
  }
  function spiegazione(e, w) {
    return `${e.sicurezza ? `<p class="avviso">${e.sicurezza}</p>` : ""}${e.nota ? `<p class="nota">${e.nota}</p>` : ""}
      <h2>Come si esegue</h2>${e.stretch ? allunga_(w) : `<ol class="passi">${e.passi.map(x => `<li>${x}</li>`).join("")}</ol>`}
      ${e.mio ? `<div class="btns"><a class="btn linea" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n + " esecuzione corretta")}">Cerca un video su YouTube</a></div>` : ""}
      ${e.err.length ? `<h2>Errori da evitare</h2><ul class="punti">${e.err.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
      ${e.libero ? `<h2>${e.tipo === "Corpo libero" ? "Per adattarlo" : "Se vuoi farlo a corpo libero"}</h2><p>${e.libero}</p>` : ""}
      ${e.m ? `<h2>Attrezzo e muscoli</h2><p>${e.tipo}. Lavorano: ${e.m.toLowerCase()}.</p>` : ""}`;
  }
  const scena = e => !e.fig ? "" : `<div class="scena"><div class="qui"></div><span class="fase"></span><button class="pausa" data-az="pausa">Ferma</button></div>${e.vista ? `<p style="margin-top:8px">${e.vista}. In rosso il muscolo che lavora.</p>` : ""}`;

  function esercizio(w, i) {
    const id = SCHEDE[w].es[i], e = ESERCIZI[id];
    return `<div class="testa"><a class="indietro" href="#a-${w}">${FRECCIA}Allenamento ${w}, ${i + 1} di ${SCHEDE[w].es.length}</a></div>
      ${scena(e)}<h1 style="margin-top:14px">${esc(e.n)}</h1><p class="frase">${frase(e)}</p>
      <div id="reg">${registro(w, id)}</div>${spiegazione(e, w)}`;
  }

  const capo = (titolo, su = "impostazioni", nome = "Impostazioni") => `<div class="testa"><a class="indietro" href="#${su}">${FRECCIA}${nome}</a></div><h1>${titolo}</h1>`;
  function guida() {
    const l = Object.keys(LIBRERIA).filter(x => !["stretching", "tapis2"].includes(x)).sort((a, b) => LIBRERIA[a].n.localeCompare(LIBRERIA[b].n, "it"));
    return `${capo("Guida")}
      <p class="avviso">Le spiegazioni sono indicazioni generali. Se un movimento ti fa male fermati, e la prima volta fatti controllare da un istruttore.</p>
      <h2>Le parole della scheda</h2><dl>${GLOSSARIO.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>
      <h2>Tutti gli esercizi</h2>${l.map(id => `<a class="riga" href="#g-${id}">${Figura.ferma(LIBRERIA[id].fig)}<span class="corpo"><strong>${LIBRERIA[id].n}</strong>${LIBRERIA[id].m}</span></a>`).join("")}`;
  }
  const schedaGuida = id => `<div class="testa"><a class="indietro" href="#guida">${FRECCIA}Guida</a></div>${scena(LIBRERIA[id])}<h1 style="margin-top:14px">${LIBRERIA[id].n}</h1>${spiegazione(LIBRERIA[id], "")}`;

  /* ---------- impostazioni ---------- */
  function impostazioni() {
    const u = db.corpo[db.corpo.length - 1];
    return `<h1 style="margin-top:10px">Impostazioni</h1><div style="margin-top:12px">${[
      ["schede", "Le mie schede", `In uso: ${esc(attivo().nome)}. Carica un PDF o modificala`],
      ["corpo", "Dati corporei", u ? `Ultima misura ${giorno(new Date(u.g + "T12:00"))}` : "Peso, circonferenze e altre misure"],
      ["guida", "Guida", "Parole della scheda ed esercizi spiegati"],
      ["dati", "Dati e copia di sicurezza", "Scarica o ripristina, e installa sulla Home"]
    ].map(([h, a, b]) => `<a class="riga" href="#${h}"><span class="corpo"><strong>${a}</strong>${b}</span><svg class="vai" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>`).join("")}</div>`;
  }

  /* ---------- schede ---------- */
  let modifica = null; /* copia di lavoro: { id, nome, giorni, miei, scartate, nuova } */
  function schede() {
    return `${capo("Le mie schede")}
      ${modifica ? `<p class="avviso">Hai modifiche non salvate a «${esc(modifica.nome)}».</p><div class="btns"><a class="btn" href="#sk-${modifica.id}">Riprendi le modifiche</a></div>` : ""}
      <div class="btns"><button class="btn" data-az="pdf">Carica una scheda in PDF</button><button class="btn linea" data-az="nuova">Crea una scheda a mano</button></div>
      <input type="file" id="pdf" accept="application/pdf,.pdf" hidden>
      <p style="margin-top:12px">Il PDF viene letto sul telefono e non viene inviato a nessuno. Prima di salvare controlli e correggi tutto.</p>
      <h2>Schede salvate</h2>${db.programmi.map(p => `<div class="scheda"><strong>${esc(p.nome)}</strong><p>${p.giorni.length} ${p.giorni.length === 1 ? "allenamento" : "allenamenti"}${p.id === db.attivo ? ". È quella in uso" : ""}</p>
        <div class="due"><a class="btn linea" href="#sk-${p.id}">Modifica</a>${p.id === db.attivo ? "" : `<button class="btn" data-az="usa" data-p="${p.id}">Usa questa</button>`}</div>${p.id === db.attivo ? "" : `<button class="testuale" data-az="viascheda" data-p="${p.id}">Elimina scheda</button>`}</div>`).join("")}`;
  }
  const defM = id => LIBRERIA[id] || modifica.miei[id] || db.miei[id];
  const breve = v => { const b = LIBRERIA[v.id] || {}; return b.stretch ? "5-10 minuti" : b.cardio ? `${v.r} minuti` : `${v.s} x ${v.r === "max" ? "max" : v.r}${v.tempo ? " secondi" : ""}, recupero ${v.rec ? orologio(v.rec) : "nessuno"}`; };
  const copiaDi = p => ({ ...structuredClone(p), miei: {}, scartate: [], nuova: false });
  function editor(id) {
    if (!modifica || modifica.id !== id) { const p = db.programmi.find(x => x.id === id); if (!p) return schede(); modifica = copiaDi(p); }
    const m = modifica, ignoti = m.giorni.flatMap(g => g.es).filter(v => v.id.startsWith("x_")).length;
    return `${capo(m.nuova ? "Controlla la scheda nuova" : "Modifica la scheda", "schede", "Le mie schede")}
      ${m.nuova && m.pdf ? `<p style="margin-top:10px">Ho letto ${m.giorni.reduce((a, g) => a + g.es.length, 0)} esercizi in ${m.giorni.length} ${m.giorni.length === 1 ? "allenamento" : "allenamenti"}. Confronta con il PDF e tocca un esercizio per correggerlo.</p>` : ""}
      ${ignoti ? `<p class="nota">${ignoti === 1 ? "Un esercizio non è nella guida: puoi tenerlo così o abbinarlo" : `${ignoti} esercizi non sono nella guida: puoi tenerli così o abbinarli`} a uno simile.</p>` : ""}
      ${m.scartate.length ? `<details><summary>Righe del PDF non usate (${m.scartate.length})</summary><ul class="punti">${m.scartate.slice(0, 40).map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
      <label class="campo"><span>Nome della scheda</span><input class="testo" data-m="nome" maxlength="60" value="${esc(m.nome)}"></label>
      ${m.giorni.map((g, i) => `<section class="giorno"><h2>Allenamento ${Programma.LETTERE[i]}</h2><label class="campo" style="margin-top:0"><span>Titolo</span><input class="testo" data-m="titolo" data-g="${i}" maxlength="50" placeholder="Lo scelgo in base agli esercizi" value="${esc(g.titolo)}"></label>
        ${g.es.map((v, j) => `<button class="riga" data-az="voce" data-g="${i}" data-j="${j}">${Figura.ferma(LIBRERIA[v.id]?.fig)}<span class="corpo"><strong>${esc(defM(v.id).n)}</strong>${breve(v)}${v.o && m.nuova ? `<small>Nel PDF: ${esc(v.o)}</small>` : ""}</span></button>`).join("")}
        <div class="due"><button class="btn linea" data-az="voce" data-g="${i}" data-j="-1">Aggiungi esercizio</button>${m.giorni.length > 1 ? `<button class="btn linea" data-az="viagiorno" data-g="${i}">Togli allenamento</button>` : ""}</div></section>`).join("")}
      <div class="btns">${m.giorni.length < 10 ? `<button class="btn linea" data-az="piugiorno">Aggiungi un allenamento</button>` : ""}<button class="btn linea" data-az="tapis">Metti il tapis roulant all'inizio e alla fine</button>
      <button class="btn" data-az="salvascheda">${m.id === db.attivo ? "Salva le modifiche" : "Salva e usa questa scheda"}</button><button class="btn linea" data-az="annullascheda">Annulla</button></div>`;
  }
  function apriVoce(g, j) {
    const es = modifica.giorni[g].es, nuova = j < 0, v = nuova ? { id: "chest", s: 3, r: "10", rec: 60 } : es[j], d = $("#dlg");
    const ids = Object.keys(LIBRERIA).sort((a, b) => LIBRERIA[a].n.localeCompare(LIBRERIA[b].n, "it")), suo = v.id.startsWith("x_");
    d.innerHTML = `<form method="dialog"><h2>${nuova ? "Aggiungi esercizio" : "Modifica esercizio"}</h2>
      <label class="campo"><span>Esercizio</span><select id="v-id"><option value="x_" ${suo ? "selected" : ""}>Altro (scrivo io il nome)</option>${ids.map(k => `<option value="${k}" ${k === v.id ? "selected" : ""}>${LIBRERIA[k].n}</option>`).join("")}</select></label>
      <label class="campo" id="v-nomec"><span>Nome</span><input class="testo" id="v-n" maxlength="60" value="${esc(suo ? defM(v.id).n : "")}"></label>
      <div id="v-num"><div class="due"><label class="campo" id="v-sc"><span>Serie</span><input class="testo" id="v-s" inputmode="numeric" value="${v.s}"></label><label class="campo"><span id="v-rt"></span><input class="testo" id="v-r" value="${esc(v.r)}"></label></div>
      <div id="v-solo"><div class="voce"><label><input type="checkbox" id="v-t" ${v.tempo ? "checked" : ""}><span><strong>Conta i secondi</strong>Per esercizi a tempo, come il plank</span></label></div>
      <label class="campo"><span>Recupero in secondi</span><input class="testo" id="v-rec" inputmode="numeric" value="${v.rec}"></label></div></div>
      <p id="v-err" role="alert"></p>
      <div class="btns"><button class="btn" value="ok" id="v-ok">${nuova ? "Aggiungi" : "Conferma"}</button>${nuova ? "" : `<div class="due" style="margin:0"><button type="button" class="btn linea" id="v-su" ${j ? "" : "disabled"}>Sposta su</button><button type="button" class="btn linea" id="v-giu" ${j < es.length - 1 ? "" : "disabled"}>Sposta giù</button></div><button type="button" class="btn linea" id="v-via">Togli dalla scheda</button>`}<button type="button" class="btn linea" id="v-no">Annulla</button></div></form>`;
    const q = s => $("#v-" + s, d), chiudi = () => { d.close(); rotta(false); };
    const mostra = () => { const b = LIBRERIA[q("id").value] || {}; q("nomec").hidden = q("id").value !== "x_"; q("num").hidden = !!b.stretch; q("sc").hidden = q("solo").hidden = !!b.cardio; q("rt").textContent = b.cardio ? "Minuti" : q("t").checked ? "Secondi" : "Ripetizioni"; };
    q("id").onchange = () => { const b = LIBRERIA[q("id").value]; if (b) { q("r").value = b.cardio ? b.cardio.join("-") : b.r; q("t").checked = !!b.tempo; q("rec").value = b.rec; q("s").value = b.s; } mostra(); };
    q("t").onchange = mostra; mostra();
    q("no").onclick = () => d.close();
    if (!nuova) {
      const sposta = k => { [es[j], es[j + k]] = [es[j + k], es[j]]; chiudi(); };
      q("su").onclick = () => sposta(-1); q("giu").onclick = () => sposta(1); q("via").onclick = () => { es.splice(j, 1); chiudi(); };
    }
    q("ok").onclick = ev => {
      ev.preventDefault(); let id = q("id").value; const b = LIBRERIA[id] || {}, no = t => { q("err").textContent = t; };
      if (id === "x_") { const n = Programma.testo(q("n").value, 60); if (n.length < 2) return no("Scrivi il nome dell'esercizio"); id = Programma.idMio(n); modifica.miei[id] = { n }; }
      const r = q("r").value.trim().toLowerCase().replace(/\s/g, "").replace(/,/g, "-"), s = +q("s").value, rec = +q("rec").value;
      if (!b.stretch && !Programma.ripOk(r)) return no("Scrivi un numero, un intervallo come 8-10, una serie come 12-10-8, oppure max");
      if ((q("t").checked || b.cardio) && r === "max") return no("Qui serve un numero");
      if (!b.stretch && !b.cardio && !(Number.isInteger(s) && s >= 1 && s <= 20)) return no("Le serie vanno da 1 a 20");
      if (!b.stretch && !b.cardio && !(Number.isInteger(rec) && rec >= 0 && rec <= 900)) return no("Il recupero va da 0 a 900 secondi");
      const x = Programma.voceOk({ id, s: b.cardio || b.stretch ? 1 : s, r: b.stretch ? "1" : r, rec: b.cardio || b.stretch ? 0 : rec, tempo: !b.cardio && !b.stretch && q("t").checked, o: v.o }, { ...db.miei, ...modifica.miei });
      if (nuova) es.push(x); else es[j] = x;
      chiudi();
    };
    d.showModal();
  }

  /* ---------- calendario ---------- */
  let mese = null, scelta = null; /* mese: primo giorno; scelta: data ISO */
  function calendario() {
    const oggi = iso(Date.now()), m = mese || new Date(new Date().getFullYear(), new Date().getMonth(), 1), a = m.getFullYear(), n = m.getMonth();
    const g = scelta || oggi, perGiorno = {};
    db.sessioni.forEach(s => (perGiorno[iso(s.t)] = perGiorno[iso(s.t)] || []).push(s));
    const vuoti = (m.getDay() + 6) % 7, quanti = new Date(a, n + 1, 0).getDate();
    const celle = Array.from({ length: quanti }, (_, i) => {
      const k = `${a}-${String(n + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`, f = perGiorno[k];
      return `<button data-az="giorno" data-g="${k}" class="${f ? "fatto" : ""} ${k === oggi ? "odierno" : ""} ${k === g ? "scelto" : ""}" aria-label="${i + 1} ${giorno(m, { month: "long" })}${f ? `, allenamento ${f.map(x => x.w).join(" e ")}` : ""}" aria-pressed="${k === g}"><span>${i + 1}</span>${f ? `<b>${f.slice(0, 3).map(x => x.w).join("")}</b>` : ""}</button>`;
    }).join("");
    const nel = db.sessioni.filter(s => { const d = new Date(s.t); return d.getFullYear() === a && d.getMonth() === n; }).length, f = perGiorno[g] || [], futuro = g > oggi;
    return `<h1 style="margin-top:10px">Calendario</h1>
      <div class="mese"><button data-az="mese" data-v="-1" aria-label="Mese precedente">${FRECCIA}</button><strong>${giorno(m, { month: "long", year: "numeric" })}</strong><button data-az="mese" data-v="1" aria-label="Mese successivo" class="dx">${FRECCIA}</button></div>
      <div class="cal"><i>lun</i><i>mar</i><i>mer</i><i>gio</i><i>ven</i><i>sab</i><i>dom</i>${"<span></span>".repeat(vuoti)}${celle}</div>
      <p style="margin-top:12px">${nel === 0 ? "Nessun allenamento in questo mese." : nel === 1 ? "1 allenamento in questo mese." : `${nel} allenamenti in questo mese.`} In rosso i giorni in cui ti sei allenato.</p>
      <h2>${giorno(new Date(g + "T12:00"))}</h2>
      ${f.map(s => { const c = Object.values(s.es).flat().filter(r => r.ok).length; return `<a class="riga" href="#s-${s.t}"><span class="grande">${s.w}</span><span class="corpo"><strong>${esc(s.ti)}</strong>${c ? (c === 1 ? "1 serie fatta" : `${c} serie fatte`) : "Segnato a mano"}${kcalDi([s]) ? `, circa ${kcalDi([s])} kcal` : ""}</span></a>`; }).join("") || `<p>${futuro ? "Questo giorno deve ancora arrivare." : "Nessun allenamento registrato."}</p>`}
      ${f.filter(calorie).length > 1 && kcalDi(f) ? `<p style="margin-top:10px"><strong>In tutta la giornata: circa ${kcalDi(f)} kcal</strong></p>` : ""}
      ${futuro ? "" : `<h3>Segna un allenamento a mano</h3><p>Se l'hai fatto senza usare l'app.</p><div class="lettere">${ORDINE.map(w => `<button data-az="segna" data-w="${w}" data-g="${g}" aria-label="Segna allenamento ${w}">${w}</button>`).join("")}</div>`}`;
  }

  /* ---------- corpo ---------- */
  let quale = null, giornoCorpo = null;
  const conMisure = () => Object.keys(MISURE).filter(k => db.corpo.some(c => c[k]));
  function corpo() {
    const g = giornoCorpo || iso(Date.now()), c = db.corpo.find(x => x.g === g) || {};
    const pesi = db.corpo.filter(x => x.peso), p = pesi[pesi.length - 1]?.peso, h = db.altezza;
    return `${capo("Dati corporei")}
      <p style="margin-top:10px">Compila solo quello che misuri. I dati restano su questo telefono e finiscono solo nella copia di sicurezza che scarichi tu.</p>
      <label class="campo"><span>Altezza (cm)</span><input class="testo" id="alt" inputmode="decimal" value="${esc(it(h))}"></label>
      ${p && h ? `<p style="margin-top:8px">Indice di massa corporea: <strong>${it(Math.round(p / (h / 100) ** 2 * 10) / 10)}</strong>. Non distingue muscoli e grasso, quindi per chi si allena è solo indicativo.</p>` : ""}
      <h2>Misure del giorno</h2>
      <label class="campo" style="margin-top:0"><span>Data</span><input class="testo" type="date" id="data" max="${iso(Date.now())}" value="${g}"></label>
      <form id="misure"><div class="griglia">${Object.entries(MISURE).map(([k, [n, u]]) => `<label class="campo"><span>${n} (${u})</span><input class="testo" data-c="${k}" inputmode="decimal" autocomplete="off" value="${esc(it(c[k]))}"></label>`).join("")}</div>
      <div class="btns"><button class="btn">Salva le misure</button></div></form>
      ${db.corpo.length ? `<h2>Misure salvate</h2>${db.corpo.slice().reverse().slice(0, 60).map(x => `<div class="misura"><button data-az="apricorpo" data-g="${x.g}"><strong>${giorno(new Date(x.g + "T12:00"), { day: "numeric", month: "long", year: "numeric" })}</strong>${Object.keys(MISURE).filter(k => x[k]).map(k => `${MISURE[k][0]} ${it(x[k])} ${MISURE[k][1]}`).join(", ")}</button><button class="testuale" data-az="viacorpo" data-g="${x.g}">Elimina</button></div>`).join("")}` : ""}`;
  }
  function salvaCorpo() {
    const o = { g: giornoCorpo || iso(Date.now()) }; let male = null;
    app.querySelectorAll("[data-c]").forEach(c => {
      const [n, , lo, hi] = MISURE[c.dataset.c], v = num(c.value), ko = c.value.trim() && (v === null || v < lo || v > hi);
      c.classList.toggle("errore", !!ko); if (ko && !male) male = [c, `${n}: scrivi un valore tra ${lo} e ${hi}`]; else if (v) o[c.dataset.c] = v;
    });
    if (male) { male[0].focus(); return toast(male[1]); }
    if (Object.keys(o).length < 2) return toast("Scrivi almeno una misura");
    db.corpo = db.corpo.filter(x => x.g !== o.g).concat(o).sort((a, b) => a.g < b.g ? -1 : 1); salva(); giornoCorpo = null; rotta(); toast("Misure salvate");
  }

  /* ---------- calorie ---------- */
  const vociDi = es => Object.keys(es).filter(def).map(k => ({ id: idDi(k), e: def(k), r: es[k].filter(r => r.ok) }));
  /* il peso più recente alla data dell'allenamento, altrimenti il primo registrato dopo */
  function pesoAl(t) { const p = db.corpo.filter(c => c.peso), g = iso(t); return (p.filter(c => c.g <= g).pop() || p[0])?.peso || null; }
  function calorie(s) {
    const l = s.mm ? s : Calorie.lavoro(vociDi(s.es)), kg = pesoAl(s.t);
    return l.mm ? { min: l.min, kg, v: kg ? Calorie.kcal(l.mm, kg) : null } : null;
  }
  const kcalDi = l => { const v = l.map(calorie).filter(c => c?.v).reduce((a, c) => a + c.v, 0); return v ? Calorie.tondo(v) : 0; };
  function pannelloCalorie(s) {
    const c = calorie(s); if (!c) return "";
    if (!c.kg) return `<section class="kcal"><h2>Calorie bruciate</h2><p>Scrivi il tuo peso per avere la stima. Lo salvo tra i dati corporei.</p><form id="pesokcal"><label class="campo"><span>Peso (kg)</span><input class="testo" id="pk" inputmode="decimal" autocomplete="off"></label><div class="btns"><button class="btn nero">Calcola</button></div></form></section>`;
    const stesso = db.sessioni.filter(x => stessoGiorno(x.t, s.t) && calorie(x));
    return `<section class="kcal"><h2>Calorie bruciate</h2><p class="grosso">circa ${Calorie.tondo(c.v)} kcal</p><p>Realisticamente tra ${Calorie.tondo(c.v * .8)} e ${Calorie.tondo(c.v * 1.2)}, in circa ${c.min} minuti di allenamento.</p>${stesso.length > 1 ? `<p><strong>In tutta la giornata: circa ${kcalDi(stesso)} kcal</strong> in ${stesso.length} allenamenti.</p>` : ""}</section>
      <details><summary>Come è calcolata</summary><p>È una stima basata sul tuo peso (${it(c.kg)} kg), sulle serie con la spunta e sui recuperi previsti.</p><ul class="punti">
      <li>Tapis roulant: formule dell'American College of Sports Medicine, con velocità e pendenza che hai scritto.</li>
      <li>Pesi, corpo libero e stretching: valori medi di intensità (MET) del Compendium of Physical Activities 2024.</li>
      <li>Ogni ripetizione conta 4 secondi.</li>
      <li>Comprende quello che avresti consumato a riposo in quei minuti, ma non il resto della giornata.</li>
      <li>Non conta i chili sollevati, l'intensità reale e il tempo perso tra gli attrezzi. Se ti reggi ai corrimano del tapis roulant, il consumo vero è più basso.</li></ul></details>`;
  }

  let scelto = null;
  function progressi() {
    const usati = Object.keys(ESERCIZI).filter(k => !k.includes("~") && k !== "stretching" && precedente(k));
    if (!usati.includes(scelto)) scelto = usati.find(id => !ESERCIZI[id].cardio) || usati[0];
    const mis = conMisure(); if (!mis.includes(quale)) quale = mis[0];
    return `<h1 style="margin-top:10px">Progressi</h1><h2 style="margin-top:20px">Esercizi</h2>
      ${scelto ? `<label class="campo" style="margin-top:0"><span>Esercizio</span><select id="sel">${usati.map(id => `<option value="${id}" ${id === scelto ? "selected" : ""}>${esc(ESERCIZI[id].n)}</option>`).join("")}</select></label><div id="graf">${grafico(scelto)}</div>`
        : `<p>Concludi un allenamento e qui vedrai come cambiano i carichi.</p><div class="btns"><a class="btn" href="#a-${prossimo()}">Vai all'allenamento ${prossimo()}</a></div>`}
      <h2>Corpo</h2>
      ${quale ? `<label class="campo" style="margin-top:0"><span>Misura</span><select id="selc">${mis.map(k => `<option value="${k}" ${k === quale ? "selected" : ""}>${MISURE[k][0]}</option>`).join("")}</select></label><div id="grafc">${graficoCorpo(quale)}</div>` : "<p>Segna peso e misure per vederne l'andamento.</p>"}
      <div class="btns"><a class="btn linea" href="#corpo">Aggiungi misure</a></div>`;
  }
  const graficoCorpo = k => linea(db.corpo.filter(c => c[k]).slice(-20).map(c => ({ t: new Date(c.g + "T12:00").getTime(), v: c[k] })), MISURE[k][1], MISURE[k][0]);
  function grafico(id) {
    const e = ESERCIZI[id];
    const tutti = db.sessioni.map(s => ({ t: s.t, r: serieDi(s, id) })).filter(x => x.r.length).slice(-12);
    const conKg = !e.cardio && tutti.some(x => x.r.some(r => r.kg));
    const pt = tutti.map(x => ({ t: x.t, v: Math.max(...x.r.map(r => (conKg ? r.kg : r.r) || 0)) }));
    const u = conKg ? "kg" : e.cardio ? "min" : e.tempo ? "s" : "rip.";
    const cosa = conKg ? "Carico più alto di ogni allenamento" : e.cardio ? "Minuti di ogni allenamento" : e.tempo ? "Tempo più lungo di ogni allenamento" : "Più ripetizioni in una serie";
    return linea(pt, u, cosa);
  }
  function linea(pt, u, cosa) {
    const max = Math.max(...pt.map(p => p.v)), min = Math.min(...pt.map(p => p.v));
    const X = i => pt.length === 1 ? 170 : 24 + i * (292 / (pt.length - 1)), Y = v => max === min ? 80 : 130 - (v - min) / (max - min) * 90;
    const gg = p => giorno(p.t, { day: "numeric", month: "short" });
    return `<p style="margin-top:14px">${cosa}. Ora: <strong>${it(pt[pt.length - 1].v)} ${u}</strong>.</p>
      <svg class="graf" viewBox="0 0 340 180" role="img" aria-label="${cosa}: ${pt.map(p => `${gg(p)} ${it(p.v)} ${u}`).join(", ")}"><line class="g" x1="10" x2="330" y1="150" y2="150"/>
      <polyline class="l" points="${pt.map((p, i) => `${X(i)},${Y(p.v)}`).join(" ")}"/>
      ${pt.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="5"/>${pt.length < 8 || i === 0 || i === pt.length - 1 ? `<text x="${X(i)}" y="${Y(p.v) - 13}" text-anchor="middle">${it(p.v)}</text>` : ""}`).join("")}
      <text x="${pt.length === 1 ? 170 : 10}" y="170" text-anchor="${pt.length === 1 ? "middle" : "start"}">${gg(pt[0])}</text>${pt.length > 1 ? `<text x="330" y="170" text-anchor="end">${gg(pt[pt.length - 1])}</text>` : ""}</svg>`;
  }
  let appena = null; /* allenamento appena concluso */
  function sessione(t) {
    const s = db.sessioni.find(x => x.t === t);
    if (!s) return calendario();
    const c = Object.keys(s.es).filter(k => def(k) && s.es[k].some(r => r.ok));
    return `<div class="testa"><a class="indietro" href="#calendario">${FRECCIA}Calendario</a></div><h1>Allenamento ${s.w}: ${esc(s.ti.toLowerCase())}</h1><p style="margin-top:6px">${giorno(s.t, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      ${appena === s.t ? `<p style="margin-top:12px"><strong>Allenamento concluso e segnato nel calendario. Ottimo lavoro!</strong></p>` : ""}${pannelloCalorie(s)}
      ${c.length ? `<h2>Cosa hai fatto</h2><dl>${c.map(k => { const e = def(k); return `<dt>${esc(e.n)}</dt>${s.es[k].filter(r => r.ok).map((r, i) => `<dd>${e.cardio || e.stretch ? "" : `Serie ${i + 1}: `}${testoSerie(e, r)}</dd>`).join("")}`; }).join("")}</dl>` : `<p style="margin-top:14px">Segnato a mano, senza carichi.</p>`}
      <div class="btns"><button class="btn linea" data-az="elimina" data-t="${s.t}">Elimina questo allenamento</button></div>`;
  }
  function dati() {
    return `${capo("Dati e copia di sicurezza")}
      <p style="margin-top:12px">Schede, carichi, calendario e misure restano solo su questo dispositivo: nessun altro li vede. Se cambi telefono o cancelli i dati del browser li perdi, quindi scarica ogni tanto una copia.</p>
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
    const e = def(qui.id);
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
    if (a === "a" && SCHEDE[b]) html = allenamento(b);
    else if (a === "e" && SCHEDE[b]?.es[+c]) { qui = { w: b, i: +c, id: SCHEDE[b].es[+c] }; html = esercizio(b, +c); }
    else if (a === "calendario") { tab = a; html = calendario(); }
    else if (a === "s") { tab = "calendario"; html = sessione(+b); }
    else if (a === "progressi") { tab = a; html = progressi(); }
    else if (a === "musica") { tab = a; html = musica(); }
    else if (a === "g" && Object.hasOwn(LIBRERIA, b)) { tab = "impostazioni"; qui = { id: b }; html = schedaGuida(b); }
    else if (["impostazioni", "schede", "sk", "corpo", "guida", "dati"].includes(a)) { tab = "impostazioni"; html = { impostazioni, schede, sk: () => editor(b), corpo, guida, dati }[a](); }
    else html = home();
    app.innerHTML = html;
    if (sali && el.classList.contains("grande")) { el.classList.remove("grande"); disegnaTimer(); }
    if (qui.w) {
      const n = SCHEDE[qui.w].es.length, fine = qui.i === n - 1;
      nav.className = "piede"; nav.setAttribute("aria-label", "Esercizi");
      nav.innerHTML = `<a href="${qui.i ? `#e-${qui.w}-${qui.i - 1}` : `#a-${qui.w}`}">${qui.i ? "Precedente" : "Elenco"}</a><a class="avanti" href="${fine ? `#a-${qui.w}` : `#e-${qui.w}-${qui.i + 1}`}">${fine ? "Torna all'elenco" : `Poi: ${esc(ESERCIZI[SCHEDE[qui.w].es[qui.i + 1]].n)}`}</a>`;
    } else {
      nav.className = "nav"; nav.setAttribute("aria-label", "Menu");
      nav.innerHTML = [["home", "#home", "Allenati", "M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"], ["calendario", "#calendario", "Calendario", "M4 6h16v14H4zM4 11h16M8 3v5M16 3v5"], ["progressi", "#progressi", "Progressi", "M3 19l6-7 4 4 8-10"], ["musica", "#musica", "Musica", "M9 18V6l11-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z"], ["impostazioni", "#impostazioni", "Impostazioni", "M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6"]]
        .map(([k, l, n, d]) => `<a href="${l}" ${k === tab ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</a>`).join("");
    }
    avviaFigura(); caricaListe();
    if (sali) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
  }
  addEventListener("hashchange", () => rotta());
  const ridisegna = () => { $("#reg").innerHTML = registro(qui.w, qui.id); };

  /* ---------- azioni ---------- */
  app.addEventListener("input", ev => {
    const el = ev.target; if (el.id === "vol") return Musica.volume(+el.value);
    if (el.dataset.m && modifica) { if (el.dataset.m === "nome") modifica.nome = el.value; else modifica.giorni[+el.dataset.g].titolo = el.value; return; }
    if (!el.dataset.k) return;
    const v = num(el.value);
    el.classList.toggle("errore", el.value.trim() !== "" && v === null);
    serieDaScrivere(qui.w, qui.id)[+el.dataset.i][el.dataset.k] = v; salva();
  });
  app.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.dataset.k) ev.target.blur(); });
  app.addEventListener("change", ev => {
    if (ev.target.id === "sel") { scelto = ev.target.value; $("#graf").innerHTML = grafico(scelto); }
    if (ev.target.id === "selc") { quale = ev.target.value; $("#grafc").innerHTML = graficoCorpo(quale); }
    if (ev.target.id === "file") leggi(ev.target);
    if (ev.target.id === "pdf") leggiPdf(ev.target);
    if (ev.target.id === "data" && ISO.test(ev.target.value)) { giornoCorpo = ev.target.value > iso(Date.now()) ? null : ev.target.value; rotta(false); }
    if (ev.target.id === "alt") { const v = num(ev.target.value), ok = !ev.target.value.trim() || (v >= 100 && v <= 250); ev.target.classList.toggle("errore", !ok); if (!ok) return toast("Altezza in centimetri, per esempio 178"); db.altezza = v; salva(); rotta(false); }
    if (ev.target.id === "sp-pausa") Spotify.imposta({ pausa: ev.target.checked });
    if (ev.target.id === "sp-caso") Spotify.imposta({ caso: ev.target.checked });
    if (ev.target.id === "sp-link") salvaLink(ev.target);
    if (ev.target.id === "sp-lista" && ev.target.value) { Spotify.scegli(ev.target.value, ev.target.selectedOptions[0].textContent); suonaSpotify(); }
    if (ev.target.name === "musica") { Musica.ferma(); Musica.scegli(ev.target.value); }
    if (ev.target.id === "audio" && ev.target.files[0]) Musica.aggiungi(ev.target.files[0]).then(() => { rotta(false); toast("Brano aggiunto e selezionato"); }, x => toast(x.message === "spazio" ? "Il telefono non ha spazio per salvare il brano" : "Questo file audio non si può riprodurre"));
  });

  app.addEventListener("submit", ev => { ev.preventDefault(); if (ev.target.id === "misure") salvaCorpo();
    if (ev.target.id === "pesokcal") {
      const c = $("#pk"), v = num(c.value), [, , lo, hi] = MISURE.peso;
      if (v === null || v < lo || v > hi) { c.classList.add("errore"); c.focus(); return toast(`Scrivi un peso tra ${lo} e ${hi} kg`); }
      const g = iso(Date.now()), x = db.corpo.find(y => y.g === g); if (x) x.peso = v; else db.corpo.push({ g, peso: v });
      salva(); rotta(false);
    }
  });
  async function leggiPdf(c) {
    const f = c.files[0]; c.value = ""; if (!f) return;
    toast("Leggo il PDF...");
    try { const r = await Programma.daPdf(f, db.miei); modifica = { id: "p" + Date.now().toString(36), ...r, nuova: true, pdf: true }; $("#toast").textContent = ""; location.hash = `#sk-${modifica.id}`; }
    catch (e) { toast(Programma.messaggio(e)); }
  }
  function salvaLink(c) {
    const v = c.value.trim(); if (!v) return;
    const l = Spotify.leggiLink(v); c.classList.toggle("errore", !l);
    if (!l) return toast("Link non valido: in Spotify usa Condividi, poi Copia link");
    Spotify.scegli(l.uri, "Link incollato"); c.value = ""; $("#sp-lista").innerHTML = opzioni(); suonaSpotify();
  }
  function suonaSpotify() { if (!T) Musica.ferma(); Spotify.suona().catch(e => { if (e.codice !== "superato") toast(Spotify.messaggio(e)); }); }
  const azioni = {
    pdf() { if (modifica) chiedi("Caricare un'altra scheda?", "Le modifiche non salvate andranno perse.", "Continua", () => { modifica = null; $("#pdf").click(); }); else $("#pdf").click(); },
    nuova() { modifica = { id: "p" + Date.now().toString(36), nome: "Scheda nuova", giorni: [{ titolo: "", es: [] }], miei: {}, scartate: [], nuova: true }; location.hash = `#sk-${modifica.id}`; },
    usa(b) { db.attivo = b.dataset.p; attiva(); salva(); rotta(); toast(`Ora usi «${attivo().nome}»`); },
    viascheda(b) { chiedi("Eliminare questa scheda?", "Gli allenamenti già fatti restano nel calendario.", "Elimina", () => { const id = b.dataset.p; db.programmi = db.programmi.filter(p => p.id !== id); for (const k in db.bozze) if (db.bozze[k].p === id) delete db.bozze[k]; if (modifica?.id === id) modifica = null; salva(); rotta(false); }); },
    voce(b) { apriVoce(+b.dataset.g, +b.dataset.j); },
    piugiorno() { modifica.giorni.push({ titolo: "", es: [] }); rotta(false); },
    viagiorno(b) { chiedi("Togliere questo allenamento?", "Gli allenamenti dopo cambieranno lettera.", "Togli", () => { modifica.giorni.splice(+b.dataset.g, 1); rotta(false); }); },
    tapis() { for (const g of modifica.giorni) g.es = [Programma.voceOk({ id: "tapis1" }, {}), ...g.es.filter(v => v.id !== "tapis1" && v.id !== "tapis2"), Programma.voceOk({ id: "tapis2" }, {})]; rotta(false); toast("Tapis roulant aggiunto a tutti gli allenamenti"); },
    annullascheda() { chiedi("Annullare le modifiche?", "Quello che hai cambiato non sarà salvato.", "Annulla modifiche", () => { modifica = null; location.hash = "#schede"; }); },
    salvascheda() {
      const m = modifica; if (m.giorni.some(g => !g.es.length)) return toast("C'è un allenamento senza esercizi: aggiungine uno o toglilo");
      for (const g of m.giorni) if (!g.titolo.trim()) g.titolo = Programma.titolo(g.es);
      const miei = { ...db.miei, ...m.miei }, p = Programma.pulisci(m, miei); if (!p) return toast("Scheda non valida");
      const usate = new Set(p.giorni.flatMap(g => g.es.map(v => v.id))); for (const k in m.miei) if (usate.has(k)) db.miei[k] = m.miei[k];
      const i = db.programmi.findIndex(x => x.id === p.id), prima = db.programmi[i];
      if (i < 0) db.programmi.push(p); else db.programmi[i] = p;
      /* le bozze seguono la lettera: se gli allenamenti sono cambiati di numero non valgono più */
      if (prima && prima.giorni.length !== p.giorni.length) for (const k in db.bozze) if (db.bozze[k].p === p.id && !Object.values(db.bozze[k].es).flat().some(r => r.ok)) delete db.bozze[k];
      db.attivo = p.id; modifica = null; attiva(); salva(); location.hash = "#home"; toast("Scheda salvata");
    },
    mese(b) { const m = mese || new Date(); mese = new Date(m.getFullYear(), m.getMonth() + +b.dataset.v, 1); scelta = iso(mese); const o = new Date(); if (mese.getFullYear() === o.getFullYear() && mese.getMonth() === o.getMonth()) scelta = null; rotta(false); },
    giorno(b) { scelta = b.dataset.g; rotta(false); },
    segna(b) { const [a, m, g] = b.dataset.g.split("-").map(Number), w = b.dataset.w; let t = new Date(a, m - 1, g, 12).getTime(); while (db.sessioni.some(s => s.t === t)) t += 60000; db.sessioni.push({ w, p: db.attivo, ti: SCHEDE[w].titolo, t, es: {} }); db.sessioni.sort((x, y) => x.t - y.t); salva(); rotta(false); toast(`Allenamento ${w} segnato`); },
    apricorpo(b) { giornoCorpo = b.dataset.g; rotta(); },
    viacorpo(b) { chiedi("Eliminare queste misure?", "Non potrai recuperarle, a meno che tu abbia una copia.", "Elimina", () => { db.corpo = db.corpo.filter(x => x.g !== b.dataset.g); salva(); rotta(false); }); },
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
          else if (e.cardio) r.kg = e.vel ?? null;
          else { $('[data-k="kg"]', tr).focus(); return toast("Scrivi prima il carico in kg"); }
        }
        if (r.r === null) r.r = e.cardio ? e.cardio[0] : e.ripDi ? e.ripDi(i) : e.r;
        if (r.r === null) { $('[data-k="r"]', tr).focus(); return toast("Scrivi quante ripetizioni hai fatto"); }
        if (e.cardio && !e.soloMin && r.inc === null) r.inc = e.inc;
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
    durata(b) { const e = ESERCIZI[qui.id]; avviaTimer(+b.dataset.s, { nome: e.cardio ? e.n.split(",")[0] : "Tieni la posizione", fine: e.cardio ? "Tempo finito: segna i minuti e premi la spunta" : "Tempo finito: premi la spunta" }); },
    recupera() { recupero(); },
    assaggio(b) { fermaTimer(); Musica.assaggio(b.dataset.k).catch(() => toast("Brano non disponibile")); },
    brano() { $("#audio").click(); },
    async togli() { await Musica.togliMio(); rotta(false); },
    pausa() { fermo = !fermo; muovi($(".qui"), def(qui.id)); },
    concludi(b) {
      const w = b.dataset.w, z = db.bozze[kb(w)], n = z ? Object.values(z.es).flat().filter(r => r.ok).length : 0;
      if (!n) return toast("Segna almeno una serie con la spunta");
      const manca = SCHEDE[w].es.filter(id => !completo(w, id)).length;
      chiedi("Concludere l'allenamento?", manca ? `Non completati: ${manca}. Verranno salvate solo le serie con la spunta.` : "Hai completato tutto.", "Concludi", () => {
        const es = {};
        for (const k in z.es) { const r = z.es[k].filter(x => x.ok); if (r.length) es[k] = r; }
        const { min, mm } = Calorie.lavoro(vociDi(es));
        db.sessioni.push({ w, p: z.p, ti: SCHEDE[w].titolo, t: z.t, es, min, mm }); db.sessioni.sort((a, c) => a.t - c.t); delete db.bozze[kb(w)]; salva(); fermaTimer();
        mese = null; scelta = iso(z.t); if (!stessoGiorno(z.t, Date.now())) { const d = new Date(z.t); mese = new Date(d.getFullYear(), d.getMonth(), 1); } appena = z.t; location.hash = `#s-${z.t}`;
      });
    },
    scarta(b) { chiedi("Eliminare i dati inseriti?", "Carichi e ripetizioni di questo allenamento non saranno salvati.", "Elimina", () => { delete db.bozze[kb(b.dataset.w)]; salva(); rotta(); }); },
    elimina(b) { chiedi("Eliminare questo allenamento?", "Non potrai recuperarlo, a meno che tu abbia una copia.", "Elimina", () => { db.sessioni = db.sessioni.filter(s => s.t !== +b.dataset.t); salva(); location.hash = "#calendario"; }); },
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
    chiedi("Ripristinare questa copia?", `Contiene ${d.sessioni.length} allenamenti e sostituisce i dati presenti ora.`, "Ripristina", () => { db = d; modifica = null; attiva(); salva(); location.hash = "#calendario"; toast("Copia ripristinata"); });
  }

  rotta();
  Spotify.rientro().then(ok => { if (ok) { Musica.scegli("spotify"); rotta(); toast("Spotify collegato"); } }, e => { rotta(); toast(Spotify.messaggio(e)); });
  navigator.storage?.persist?.().catch(() => {});
  if ("serviceWorker" in navigator && location.protocol === "https:" && location.hostname.endsWith("github.io")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
