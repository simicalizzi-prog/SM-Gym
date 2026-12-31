/* Schede: lettura da PDF, riconoscimento degli esercizi, controllo dei dati. Tutto avviene sul dispositivo. */
"use strict";
const Programma = (() => {
  const ALIAS = {
    tapis1: ["tapis roulant", "treadmill", "camminata", "corsa", "tappeto"], chest: ["chest press"], croci: ["croci manubri", "croci panca piana", "aperture manubri", "spread manubri"], pectoral: ["pectoral machine", "pec deck", "pek dek", "butterfly", "pectoral machine 5 secondi"],
    panca: ["panca piana", "panca piana bilanciere", "distensioni panca piana", "bench press", "panca piana negativa", "spinte manubri panca piana"], stretta: ["tricipiti panca piana presa stretta", "panca presa stretta", "panca stretta"],
    pushdown: ["push down inverso cavo alto", "push up inverso cavo alto", "push down presa inversa"], curl: ["curl manubri", "curl alternato manubri", "bicipiti manubri"], martello: ["curl manubri martello", "curl martello", "hammer curl"], concentrato: ["concentrato manubrio", "curl concentrato"],
    plank: ["plank"], hyper: ["hyperextension", "iperestensioni", "back extension", "lombari panca"], crunch: ["crunch classico", "crunch", "addominali crunch"], legext: ["leg extension"], squat: ["squat bilanciere", "squat", "back squat"], affondi: ["affondi", "affondi manubri", "lunges"],
    pressa: ["pressa orizzontale monopodalica", "leg press monopodalica", "pressa monopodalica"], legprono: ["leg curl prono", "leg curl sdraiato", "lying leg curl", "leg curl"], legseduto: ["leg curl seduto", "seated leg curl"], polpacci: ["polpacci pressa orizzontale", "calf pressa", "polpacci pressa"],
    lat: ["lat machine", "lat machine avanti", "lat pulldown"], pulley: ["pulley maniglia", "pulley", "pulley basso", "low row"], rematore: ["rematore bilanciere presa larga", "rematore bilanciere"], trazioni: ["trazioni controllate", "trazioni sbarra", "trazioni", "pull up"],
    shoulder: ["shoulder press", "lento avanti", "military press", "lento manubri"], laterali: ["alzate laterali cavi", "alzate laterali cavi un braccio"], arnold: ["arnold press"], deltpost: ["pek dek deltoide posteriore", "reverse fly machine", "deltoide posteriore machine", "pec deck inverso"], frontali: ["alzate frontali disco", "alzate frontali", "alzate frontali manubri"],
    abdominal: ["abdominal machine", "crunch machine", "ab machine"], stretching: ["stretching", "allungamento", "defaticamento stretching"],
    inclinata: ["panca inclinata", "panca inclinata manubri", "panca inclinata bilanciere", "spinte manubri panca inclinata", "incline press"], crocicavi: ["croci cavi", "cable crossover", "cavi incrociati"], pushup: ["piegamenti", "push up", "flessioni", "piegamenti braccia"], dip: ["dip", "dips parallele", "dip parallele"],
    french: ["french press", "skull crusher", "french press bilanciere"], corda: ["push down", "push down corda", "tricipiti corda", "tricipiti cavo", "pushdown"], curlbil: ["curl bilanciere", "curl bilanciere ez"], stacco: ["stacco terra", "stacco", "deadlift"], rumeno: ["stacco rumeno", "stacco gambe tese", "romanian deadlift"],
    legpress: ["leg press", "pressa", "pressa 45", "pressa orizzontale"], hipthrust: ["hip thrust", "ponte glutei", "glute bridge"], goblet: ["goblet squat"], abductor: ["abductor machine", "abductor", "abduttori"], adductor: ["adductor machine", "adductor", "adduttori"], calf: ["calf in piedi", "calf raise", "polpacci", "calf", "calf machine"],
    rematoreman: ["rematore manubrio", "rematore manubri"], facepull: ["face pull"], lateraliman: ["alzate laterali", "alzate laterali manubri"], posteriori: ["alzate posteriori", "alzate 90", "alzate posteriori 90"], legraise: ["leg raise", "sollevamento gambe", "crunch inverso", "alzate gambe"], russian: ["russian twist"], mountain: ["mountain climber"],
    cyclette: ["cyclette", "bike", "spinning"], ellittica: ["ellittica", "elliptical"], vogatore: ["vogatore", "rower"]
  };
  const VIA = new Set("con ai al alla allo alle su di a la il lo le i gli per e da in the con un una".split(" "));
  const SINONIMI = { p: "presa", br: "braccio", bil: "bilanciere", man: "manubri", manubrio: "manubri", manubri: "manubri", manubrii: "manubri", db: "manubri", bb: "bilanciere", cavo: "cavi", cavi: "cavi", pec: "pek", deck: "dek", pushdown: "push", crunches: "crunch", dips: "dip", squats: "squat", leg: "leg", tapis: "tapis", pushup: "push" };
  /* parole che cambiano l'esercizio: se compaiono solo da una parte, non è lo stesso */
  const DECISIVE = new Set(["inclinat", "declinat", "strett", "rumen", "monopodalic", "invers", "sedut", "pron", "lateral", "frontal", "posterior", "martell", "cav", "bilancier", "manubr", "machine", "concentrat", "bulgar", "front", "hack", "sumo", "down", "up", "tes", "orizzontal"]);
  const radice = t => { t = SINONIMI[t] || t; return t.length > 3 ? t.replace(/[aeiou]$/, "") : t; };
  const parole = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/pushdown/g, "push down").replace(/p\.\s*piana/g, "panca piana").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(t => t && !VIA.has(t)).map(radice);
  const INDICE = Object.entries(ALIAS).flatMap(([id, l]) => l.map(a => ({ id, t: new Set(parole(a)) })));
  function riconosci(nome) {
    const t = new Set(parole(nome)); let meglio = { id: null, v: 0 };
    if (!t.size) return meglio;
    for (const a of INDICE) {
      let com = 0; for (const x of a.t) if (t.has(x)) com++;
      if (!com) continue;
      let v = 2 * com / (t.size + a.t.size);
      for (const x of new Set([...t, ...a.t])) if (DECISIVE.has(x) && t.has(x) !== a.t.has(x)) v *= .72;
      if (v > meglio.v) meglio = { id: a.id, v };
    }
    return meglio.v >= .6 ? meglio : { id: null, v: meglio.v };
  }

  /* ---------- controllo dei dati ---------- */
  const LETTERE = "ABCDEFGHIJ";
  const testo = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const intero = (v, a, b, d) => { const x = Math.round(Number(v)); return isFinite(x) && x >= a && x <= b ? x : d; };
  const ripOk = r => /^(\d{1,4}([-/]\d{1,4}){0,9}|max)$/.test(r);
  function voceOk(x, miei) {
    const id = String(x?.id || "");
    if (!Object.hasOwn(LIBRERIA, id) && !Object.hasOwn(miei, id)) return null;
    const b = LIBRERIA[id] || {}, v = { id, s: intero(x.s, 1, 20, b.s || 3), r: ripOk(String(x.r)) ? String(x.r) : b.cardio ? b.cardio.join("-") : String(b.r || 10), rec: intero(x.rec, 0, 900, b.rec ?? 60) };
    if (x.tempo === true || (x.tempo === undefined && b.tempo)) v.tempo = true;
    if (x.o) v.o = testo(x.o, 80);
    return v;
  }
  function pulisci(p, miei) {
    if (typeof p?.id !== "string" || !/^[a-z0-9]{1,20}$/.test(p.id) || !Array.isArray(p.giorni)) return null;
    const giorni = p.giorni.slice(0, 10).map(g => ({ titolo: testo(g?.titolo, 50) || "Allenamento", es: (Array.isArray(g?.es) ? g.es : []).slice(0, 40).map(x => voceOk(x, miei)).filter(Boolean) }));
    return giorni.length ? { id: p.id, nome: testo(p.nome, 60) || "Scheda", giorni } : null;
  }
  const base = () => ({ id: "base", nome: "La mia scheda", giorni: Object.values(SCHEDA_BASE).map(g => ({ titolo: g.titolo, es: g.es.map(id => voceOk({ id }, {})) })) });

  /* dalla scheda alle due tabelle usate dalle schermate */
  function monta(p, miei) {
    const es = Object.create(null), sk = Object.create(null), viste = {};
    for (const id in LIBRERIA) es[id] = LIBRERIA[id];
    for (const id in miei) es[id] = mio(miei[id]);
    p.giorni.forEach((g, i) => {
      sk[LETTERE[i]] = { titolo: g.titolo, es: g.es.map(v => {
        const n = viste[v.id] = (viste[v.id] || 0) + 1, k = n > 1 ? `${v.id}~${n}` : v.id, b = es[v.id];
        const e = { ...(LIBRERIA[v.id] || mio(miei[v.id])), s: v.s, rec: v.rec, tempo: !!v.tempo, rip: v.r, o: v.o };
        const num = v.r === "max" ? [] : v.r.split(/[-/]/).map(Number);
        e.r = num[0] ?? null;
        e.ripDi = j => num.length > 2 ? num[Math.min(j, num.length - 1)] : num[0] ?? null;
        if (b.cardio) e.cardio = num.length ? num.slice(0, 2) : b.cardio;
        es[k] = e; return k;
      }) };
    });
    return { es, sk };
  }
  function mio(m) {
    return { n: m.n, mio: true, s: 3, r: 10, rec: 60, tipo: "Dalla tua scheda", m: "", kg: "Kg", corpo: true, fig: null, fasi: ["", ""], err: [],
      passi: ["Regola attrezzo e carico prima di iniziare.", "Fai il movimento lentamente e senza slancio, soprattutto al ritorno.", "Butta fuori l'aria mentre fai lo sforzo, inspira mentre torni."],
      nota: "Per questo esercizio l'app non ha una spiegazione dedicata: qui trovi solo regole generali. Chiedi all'istruttore di mostrartelo." };
  }
  const idMio = nome => "x_" + (parole(nome).join("_").replace(/[^a-z0-9_]/g, "").slice(0, 40) || "esercizio");
  const frase = s => { s = testo(s, 60); return s.charAt(0).toUpperCase() + (s === s.toUpperCase() ? s.slice(1).toLowerCase() : s.slice(1)); };
  function titolo(voci) {
    const c = { A: 0, B: 0, C: 0 }; let n = 0;
    voci.forEach(v => { const g = LIBRERIA[v.id]?.g; if (g && !LIBRERIA[v.id].cardio) { c[g]++; n++; } });
    const [g, q] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    return n && q / n >= .6 ? SCHEDA_BASE[g].titolo : "Tutto il corpo";
  }

  /* ---------- lettura del testo ---------- */
  function recupero(s) {
    s = String(s || "").toLowerCase().replace(/[′’`]/g, "'").replace(/[″”“]/g, '"').replace(/''/g, '"').replace(/rec\w*\.?|pausa|rest|riposo|:$/g, "").trim();
    if (!/\d/.test(s) || /kg|%|rpe/.test(s)) return null;
    let m = /^(\d{1,2})[.:](\d{2})[.:](\d{2})$/.exec(s); if (m) return +m[1] ? +m[1] * 60 + +m[2] : +m[2] * 60 + +m[3];
    m = /^(\d{1,2})\s*(?:[.:']|min\w*\.?\s*e?)\s*(\d{2})\s*(?:"|s\w*)?$/.exec(s); if (m) return +m[1] * 60 + +m[2];
    m = /^(\d{1,2})[.,](\d)\s*(?:'|m\w*)?$/.exec(s); if (m) return Math.round(+`${m[1]}.${m[2]}` * 60);
    m = /^(\d{1,3})(?:\s*[-\/]\s*\d{1,3})?\s*("|s\w*|'|m\w*)?\.?$/.exec(s); if (!m) return null;
    const v = +m[1], u = m[2] || "";
    return u === "'" || u.startsWith("m") ? v * 60 : u ? v : v <= 10 ? v * 60 : v;
  }
  const GIORNO = /^(?:(?:allenamento|scheda|giorno|workout|seduta|sessione|day|training|sett\w*\s+giorno)\s*(?:n[.°]?\s*)?([a-j]|\d{1,2}|lun\w*|mar\w*|mer\w*|gio\w*|ven\w*|sab\w*|dom\w*)|(luned[iì]'?|marted[iì]'?|mercoled[iì]'?|gioved[iì]'?|venerd[iì]'?|sabato|domenica))(?=\s*(?:$|[-–:(,.]))\s*[-–:(,.]*\s*(.*)$/i;
  const SERIE = /(\d{1,2})\s*(?:(?:serie|sets?)\s*(?:x|×|da|per|di)?|x|×|\*)\s*((?:\d{1,3}|max|amrap|cedimento)(?:[-–\/]\d{1,3}|\s*[,\/]\s*\d{1,3})*)\s*(minut[oi]|min\b|sec\w*|s\b|''|"|″|”|'|′)?/i;
  const COLONNE = [["s", /^(?:n[.°]?\s*)?(serie|sets?)$/i], ["r", /^(rip\w*\.?|reps?)$/i], ["sr", /serie.*rip|sets?.*reps?|serie\s*x/i], ["rec", /^(rec\w*\.?|pausa|rest|riposo)/i], ["kg", /^(carico|kg|peso)/i], ["n", /^(esercizi\w*|exercise|nome)/i]];
  const rip = t => { t = String(t).toLowerCase().replace(/–/g, "-").replace(/\s*[,\/]\s*/g, "/").replace(/\s/g, ""); return /max|amrap|cediment/.test(t) ? "max" : ripOk(t) ? t : null; };
  const unita = u => !u ? 0 : /^(m|'|′)/i.test(u) && u !== "''" ? 60 : 1;

  /* righe: [{ y, c: [{ x, x2, t }] }] nell'ordine di lettura */
  function interpreta(righe) {
    const giorni = [], scartate = []; let g = null, col = null, ult = null;
    const passi = righe.slice(1).map((r, i) => r.y - righe[i].y).filter(d => d > 0 && d < 80).sort((a, b) => a - b);
    const medio = passi[Math.floor(passi.length / 2)] || 20;
    const apri = t => { g = { titolo: t || "", es: [] }; giorni.push(g); ult = null; };
    const metti = (nome, d) => { if (!g) apri(""); nome = testo(nome.replace(/^[\s•\-–*\d.)]+(?=[a-zà-ù])/i, "").replace(/[\s:;,\-–|]+$/, ""), 80); if (!nome) return; ult = { nome, ...d }; g.es.push(ult); };
    righe.forEach((r, i) => {
      const c = r.c, t = c.map(x => x.t).join("  "), dy = i ? r.y - righe[i - 1].y : 99;
      const capo = GIORNO.exec(c[0].t);
      const tipi = c.map(x => (COLONNE.find(k => k[1].test(x.t.trim())) || [])[0]);
      const testa = tipi.filter(Boolean).length >= 2 || (capo && tipi.some(Boolean));
      if (testa) { col = c.map((x, j) => ({ k: tipi[j], x: x.x, x2: x.x2 })).filter(x => x.k); }
      if (capo) return apri(testo(capo[3], 50));
      if (testa) return;
      const vicina = k => { const z = col?.find(x => x.k === k); if (!z) return null; const m = (z.x + z.x2) / 2; let b = null, bd = 1e9; c.forEach(x => { const d = x.x <= z.x2 + 4 && x.x2 >= z.x - 4 ? 0 : Math.abs((x.x + x.x2) / 2 - m); if (d < bd) { bd = d; b = x; } }); return bd < 45 ? b : null; };
      const m = SERIE.exec(t);
      if (m) {
        const prima = t.slice(0, m.index).trim(), dopo = t.slice(m.index + m[0].length), u = unita(m[3]), q = rip(m[2]);
        let rec = recupero(vicina("rec")?.t); const resti = dopo.split(/\s{2,}|\|/).map(x => x.trim()).filter(Boolean);
        if (rec === null) for (const x of resti.slice().reverse()) if ((rec = recupero(x)) !== null) break;
        if (rec === null) { const z = /(?:rec\w*\.?|pausa|rest|riposo)\s*:?\s*([\d.,:'"′″]+\s*(?:sec\w*|min\w*|s\b)?)/i.exec(dopo); if (z) rec = recupero(z[1]); }
        const nome = prima || resti.find(x => /[a-z]{3}/i.test(x)) || "";
        return metti(nome, { s: +m[1], r: u && q !== "max" ? q.split(/[-/]/).map(x => x * u).join("-") : q || "10", tempo: u > 0, rec });
      }
      const cs = vicina("s"), cr = vicina("r");
      if (cs && cr && cs !== cr && cs !== c[0] && /^\d{1,2}$/.test(cs.t.trim())) {
        const z = /^(.*?)\s*(minut\w*|min\w*|sec\w*|s|''|"|″|'|′)?$/i.exec(cr.t.trim()), q = rip(z[1]), u = unita(z[2]);
        if (q) return metti(c.filter(x => x.x2 < cs.x).map(x => x.t).join(" "), { s: +cs.t, r: u && q !== "max" ? q.split(/[-/]/).map(x => x * u).join("-") : q, tempo: u > 0, rec: recupero(vicina("rec")?.t) });
      }
      if (c.length >= 3 && /[a-z]{3}/i.test(c[0].t) && /^\d{1,2}$/.test(c[1].t.trim()) && rip(c[2].t)) return metti(c[0].t, { s: +c[1].t, r: rip(c[2].t), tempo: false, rec: recupero(c[3]?.t) });
      const min = /(\d{1,2})(?:\s*[-\/]\s*(\d{1,2}))?\s*(?:min\w*|')/i.exec(t), senza = min ? t.replace(min[0], " ") : t, k = riconosci(senza);
      if (k.id && (LIBRERIA[k.id].cardio || LIBRERIA[k.id].stretch || (k.v >= .8 && !/\d/.test(t))) && !(ult && dy < medio * .8 && k.v < .99)) return metti(senza, min && LIBRERIA[k.id].cardio ? { r: min[2] ? `${min[1]}-${min[2]}` : min[1] } : {});
      if (ult?.s && dy < medio * .85 && c.length === 1 && !/\d/.test(t)) { ult.nome = testo(`${ult.nome} ${t}`, 80); return; }
      if (/[a-z]{3}/i.test(t)) scartate.push(testo(t, 100));
    });
    return { giorni: giorni.filter(x => x.es.length), scartate };
  }

  /* dal risultato grezzo a una scheda modificabile; gli esercizi sconosciuti finiscono in miei */
  function componi(res, nome, miei) {
    const nuovi = {};
    const giorni = res.giorni.slice(0, 10).map(g => {
      const es = g.es.slice(0, 40).map(x => {
        const k = riconosci(x.nome); let id = k.id;
        if (id && LIBRERIA[id].cardio) x = { ...x, r: x.r || LIBRERIA[id].cardio.join("-"), s: 1, rec: 0, tempo: false };
        if (!id) { id = idMio(x.nome); nuovi[id] = { n: frase(x.nome) }; }
        const b = LIBRERIA[id] || {};
        return voceOk({ id, s: b.stretch ? 1 : x.s, r: x.r ?? undefined, rec: x.rec ?? undefined, tempo: x.s ? x.tempo : undefined, o: x.nome }, { ...miei, ...nuovi });
      }).filter(Boolean);
      return { titolo: g.titolo ? frase(g.titolo) : titolo(es), es };
    });
    return { nome: testo(nome, 60) || "Scheda nuova", giorni, miei: nuovi, scartate: res.scartate };
  }

  let lib = null;
  async function righeDaPdf(dati) {
    lib = lib || import("./vendor/pdfjs/pdf.min.mjs").then(m => { m.GlobalWorkerOptions.workerSrc = new URL("vendor/pdfjs/pdf.worker.min.mjs", document.baseURI).href; return m; }).catch(() => { lib = null; throw Error("lettore"); });
    const pdfjs = await lib; let doc;
    try { doc = await pdfjs.getDocument({ data: dati, isEvalSupported: false }).promise; } catch (e) { throw Error(e?.name === "PasswordException" ? "password" : "aperto"); }
    const righe = []; let sposta = 0;
    for (let n = 1; n <= Math.min(doc.numPages, 20); n++) {
      const pag = await doc.getPage(n), alt = pag.getViewport({ scale: 1 }).height, tc = await pag.getTextContent();
      const pz = tc.items.filter(i => i.str && i.str.trim()).map(i => ({ x: i.transform[4], x2: i.transform[4] + i.width, y: alt - i.transform[5], h: Math.abs(i.transform[3]) || i.height || 10, t: i.str.trim() })).sort((a, b) => a.y - b.y);
      const rr = [];
      for (const p of pz) { const u = rr[rr.length - 1]; if (u && Math.abs(p.y - u.y) <= Math.max(3, p.h * .35)) u.p.push(p); else rr.push({ y: p.y, p: [p] }); }
      for (const r of rr) {
        const c = [];
        for (const p of r.p.sort((a, b) => a.x - b.x)) { const u = c[c.length - 1]; if (u && p.x - u.x2 < p.h * .75) { u.t += (p.x - u.x2 > p.h * .12 ? " " : "") + p.t; u.x2 = p.x2; } else c.push({ x: p.x, x2: p.x2, t: p.t }); }
        righe.push({ y: r.y + sposta, c });
      }
      sposta += alt;
    }
    doc.destroy?.();
    return righe;
  }
  async function daPdf(file, miei) {
    if (file.size > 30e6) throw Error("grande");
    const righe = await righeDaPdf(new Uint8Array(await file.arrayBuffer()));
    if (!righe.length) throw Error("scansione");
    const res = interpreta(righe);
    if (!res.giorni.length) throw Error("vuota");
    return componi(res, file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " "), miei);
  }
  const MSG = { lettore: "Per leggere il primo PDF serve internet: riprova con la connessione", password: "Il PDF è protetto da password", aperto: "Questo file non è un PDF leggibile", grande: "Il PDF è troppo grande", scansione: "Questo PDF è una foto o una scansione: non contiene testo. Crea la scheda a mano", vuota: "Non ho trovato esercizi con serie e ripetizioni in questo PDF. Crea la scheda a mano" };
  return { LETTERE, base, pulisci, voceOk, monta, daPdf, riconosci, idMio, titolo, testo, ripOk, interpreta, componi, recupero, messaggio: e => MSG[e?.message] || "Non riesco a leggere questo PDF" };
})();
