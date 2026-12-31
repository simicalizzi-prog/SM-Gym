/* Disegna le figure animate degli esercizi a partire dagli angoli in data.js */
"use strict";

const Figura = (() => {
  const L = { torso: 40, ua: 21, fa: 20, th: 30, sh: 30, ft: 9 };
  const go = (p, len, deg) => {
    const r = deg * Math.PI / 180;
    return [p[0] + len * Math.cos(r), p[1] - len * Math.sin(r)];
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const f = n => n.toFixed(1);
  const seg = (p, q, c, w) => `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" class="${c}"${w ? ` stroke-width="${w}"` : ""}/>`;

  function joints(fig, t) {
    if (fig.v) {
      const g = k => mix(fig.a[k], fig.b[k], t);
      const top = fig.v === "top";
      const [cx, cy] = fig.at;
      const shY = top ? cy : cy - L.torso;
      const R = [cx + 15, shY], Lf = [cx - 15, shY];
      const eR = go(R, L.ua, g("ua")), hR = go(eR, L.fa, g("fa"));
      const two = fig.a.ua2 !== undefined ? ["ua2", "fa2"] : ["ua", "fa"];
      const eL = go(Lf, L.ua, 180 - g(two[0])), hL = go(eL, L.fa, 180 - g(two[1]));
      return { R, Lf, eR, hR, eL, hL, cx, cy, shY, top };
    }
    const p = fig.a.map((v, i) => mix(v, fig.b[i], t));
    const [to, ua, fa, th, sh] = p;
    const ft = p[5] === undefined ? 0 : p[5];
    let hip = fig.at2 ? [mix(fig.at[0], fig.at2[0], t), mix(fig.at[1], fig.at2[1], t)] : fig.at;
    if (fig.anchor === "foot") hip = go(go(fig.at, L.sh, sh + 180), L.th, th + 180);
    if (fig.anchor === "hand") hip = go(go(go(fig.at, L.fa, fa + 180), L.ua, ua + 180), L.torso, to + 180);
    const s = go(hip, L.torso, to), e = go(s, L.ua, ua), h = go(e, L.fa, fa);
    const k = go(hip, L.th, th), o = go(k, L.sh, sh), toe = go(o, L.ft, ft);
    const j = { hip, s, head: go(s, 15, to), e, h, k, o, toe, fa, sh };
    if (p[6] !== undefined) { j.k2 = go(hip, L.th, p[6]); j.o2 = go(j.k2, L.sh, p[7]); }
    return j;
  }

  function item(kind, p, ang) {
    const c = `cx="${f(p[0])}" cy="${f(p[1])}"`;
    if (kind === "db") return `<circle ${c} r="6" class="load"/>`;
    if (kind === "bar") return `<circle ${c} r="13" class="load ring"/><circle ${c} r="3" class="load"/>`;
    if (kind === "disc") return `<circle ${c} r="10" class="load ring"/>`;
    if (kind === "grip") return `<circle ${c} r="4" class="load"/>`;
    if (kind === "pad") return `<circle ${c} r="6" class="load"/>`;
    if (kind === "plate") return seg([p[0] + 3, p[1] - 18], [p[0] + 3, p[1] + 14], "loadline", 6);
    if (kind === "hammer") {
      const a = go(p, 8, ang + 90), b = go(p, 8, ang - 90);
      return seg(a, b, "loadline", 4) + `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="4.5" class="load"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="4.5" class="load"/>`;
    }
    return "";
  }

  function body(fig, t, ghost) {
    const j = joints(fig, t);
    const hl = k => !ghost && fig.hl && fig.hl.includes(k) ? "limb hot" : "limb";
    let o = "";
    if (fig.v) {
      if (!j.top) {
        const y = j.cy, hR = [j.cx + 8, y], hL = [j.cx - 8, y];
        const down = fig.sit ? [[j.cx + 17, y + 6], [j.cx + 17, y + 31]] : [[j.cx + 10, y + 30], [j.cx + 11, y + 59]];
        const m = q => [2 * j.cx - q[0], q[1]];
        o += seg(hR, down[0], "limb") + seg(down[0], down[1], "limb") + seg(hL, m(down[0]), "limb") + seg(m(down[0]), m(down[1]), "limb");
        o += `<path d="M${j.cx - 14} ${j.shY} L${j.cx + 14} ${j.shY} L${j.cx + 8} ${y} L${j.cx - 8} ${y} Z" class="trunk"/>`;
        o += `<circle cx="${j.cx}" cy="${j.shY - 16}" r="8.5" class="head"/>`;
      } else {
        o += `<ellipse cx="${j.cx}" cy="${j.cy}" rx="17" ry="9" class="${hl("chest").includes("hot") ? "trunk hotfill" : "trunk"}"/>`;
        o += `<circle cx="${j.cx}" cy="${j.cy}" r="8.5" class="head"/>`;
      }
      const sR = hl("ua"), sL = fig.solo ? "limb" : sR;
      o += seg(j.R, j.eR, sR) + seg(j.eR, j.hR, "limb") + seg(j.Lf, j.eL, sL) + seg(j.eL, j.hL, "limb");
      if (hl("shoulders").includes("hot")) o += `<circle cx="${j.R[0]}" cy="${j.R[1]}" r="7" class="hotfill"/><circle cx="${j.Lf[0]}" cy="${j.Lf[1]}" r="7" class="hotfill"/>`;
      if (!ghost) {
        if (fig.cable) o += seg(fig.cable, j.hR, "cable");
        o += item(fig.item, j.hR) + (fig.solo ? "" : item(fig.item, j.hL));
      }
      return o;
    }
    if (j.k2) o += `<g opacity=".55">${seg(j.hip, j.k2, "limb")}${seg(j.k2, j.o2, "limb")}</g>`;
    if (!ghost && fig.lever) o += seg(fig.lever, j.h, "gear", 4);
    if (!ghost && fig.cable) o += seg(fig.cable, j.h, "cable");
    if (!ghost && fig.on === "sh") o += item(fig.item, j.s);
    o += seg(j.hip, j.k, hl("th")) + seg(j.k, j.o, hl("sh")) + seg(j.o, j.toe, "limb");
    o += seg(j.hip, j.s, hl("torso") + " thick");
    o += `<circle cx="${f(j.head[0])}" cy="${f(j.head[1])}" r="8.5" class="head"/>`;
    if (!ghost) o += seg(j.s, j.e, "edge") + seg(j.e, j.h, "edge");
    o += seg(j.s, j.e, hl("ua")) + seg(j.e, j.h, "limb");
    if (!ghost && fig.item && fig.on !== "sh") {
      const at = fig.on === "foot" ? (fig.item === "plate" ? [Math.max(j.o[0], j.toe[0]), j.o[1]] : j.o) : fig.on === "toe" ? j.toe : fig.on === "hip" ? j.hip : j.h;
      o += item(fig.item, at, j.fa);
    }
    return o;
  }

  function still(fig) {
    let o = "";
    if (fig.floor) o += seg([12, fig.floor], [188, fig.floor], "floor");
    (fig.st || []).forEach(l => { o += seg([l[0], l[1]], [l[2], l[3]], "gear", l[4]); });
    return o;
  }

  const wrap = (inner, cls) => `<svg viewBox="8 -14 184 156" class="fig ${cls || ""}" aria-hidden="true">${inner}</svg>`;
  /* immagine ferma: partenza in trasparenza, arrivo pieno */
  const VUOTA = `<g class="gear" fill="none" stroke-width="9"><path d="M62 64h76M56 40v48M144 40v48M42 50v28M158 50v28"/></g>`;
  const ferma = fig => !fig ? wrap(VUOTA) : wrap(still(fig) + `<g class="ghost">${body(fig, 0, true)}</g>` + body(fig, 1));

  let raf = 0;
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function anima(host, es, onFase) {
    stop();
    if (!es.fig) { host.innerHTML = wrap(VUOTA); return; }
    const fig = es.fig, d = es.dur || [1.5, 1.9], h = es.hold || 0.45, h0 = es.hold === 0.02 ? 0.02 : 0.45;
    host.innerHTML = wrap(still(fig) + `<g class="mv"></g>`);
    const mv = host.querySelector(".mv");
    const tot = d[0] + h + d[1] + h0;
    const ease = x => x * x * (3 - 2 * x);
    let t0 = null, fase = -1;
    const step = now => {
      if (!host.isConnected) return stop();
      if (t0 === null) t0 = now;
      const s = ((now - t0) / 1000) % tot;
      let t, ph = 0;
      if (s < d[0]) t = ease(s / d[0]);
      else if (s < d[0] + h) t = 1;
      else if (s < d[0] + h + d[1]) { t = 1 - ease((s - d[0] - h) / d[1]); ph = 1; }
      else { t = 0; ph = 1; }
      mv.innerHTML = body(fig, t);
      if (ph !== fase) { fase = ph; onFase(ph); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  return { ferma, anima, stop };
})();
