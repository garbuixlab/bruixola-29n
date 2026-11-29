// /api/og — imatge de vista prèvia (1200×630) del resultat d'un enllaç compartit.
// X, WhatsApp, Telegram, Facebook i LinkedIn la mostren quan es publica l'enllaç /r?...
// Mateix disseny que les imatges que es generen a la web: fons fosc, avantítol verd,
// titular en Instrument Serif, resultat i el gràfic (bombolles o mapa d'eixos) a la dreta.
import { ImageResponse } from "@vercel/og";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseResult, layoutBubbles, layoutMap, SITE } from "./_shared.js";
import { LOGO, LOGO_RATIO } from "./_logo.js";
import { CAT_MAP } from "./_catgrid.js";

const W = 1200, H = 630;
const INK = "#141513", LIME = "#d6f94e", MUTE = "rgba(255,255,255,.6)";
const SERIF = "Instrument Serif", SANS = "Inter";
const HOST = SITE.replace(/^https?:\/\//, "");

const FONT_FILES = [
  ["instrument-serif-400.woff", SERIF, 400],
  ["inter-400.woff", SANS, 400],
  ["inter-500.woff", SANS, 500],
  ["inter-600.woff", SANS, 600],
  ["inter-700.woff", SANS, 700]
];
let fontsReady = null;
const loadFonts = () => fontsReady ??= Promise.all(FONT_FILES.map(async ([file, name, weight]) => ({
  name, weight, style: "normal",
  data: await readFile(fileURLToPath(new URL(`./_fonts/${file}`, import.meta.url)))
})));

// Element de Satori sense JSX
const h = (type, style = {}, ...children) => ({
  type, props: { style: { display: "flex", ...style }, children: children.length === 0 ? undefined : children.length === 1 ? children[0] : children }
});
const abs = (x, y, w, hh, style = {}, ...children) => h("div", { position: "absolute", left: x, top: y, width: w, height: hh, ...style }, ...children);

// Percentatge en serif amb el signe % petit i enlairat
const pct = (v, size, color) => h("div", { alignItems: "flex-start", color, fontFamily: SERIF, lineHeight: 1 },
  h("div", { fontSize: size, letterSpacing: -0.03 * size }, String(v)),
  h("div", { fontSize: size * 0.48, marginTop: size * 0.06, marginLeft: size * 0.02 }, "%"));

function bubbles(r, box) {
  const ws = r.scored.map(n => 0.1 + Math.pow(n.affinity / 100, 2.2));
  return layoutBubbles(ws, box, 14).map((p, i) => {
    const n = r.scored[i], R = p.r;
    const pctFs = Math.max(14, Math.min(130, R * 0.62)), nameFs = Math.max(10, Math.min(20, R * 0.16));
    return abs(p.x - R, p.y - R, R * 2, R * 2,
      { borderRadius: 9999, background: n.v, flexDirection: "column", alignItems: "center", justifyContent: "center" },
      pct(n.affinity, pctFs, n.vt),
      h("div", { fontFamily: SANS, fontWeight: 600, fontSize: nameFs, color: n.vt, marginTop: pctFs * 0.02 }, n.n));
  });
}

function map(r, box) {
  const { x: bx, y: by, w: bw, h: bh } = box, mx = bx + bw / 2, my = by + bh / 2;
  const s = Math.min(bw, bh) / 470, line = "rgba(255,255,255,.09)", strong = "rgba(255,255,255,.28)";
  const pfs = 13, ph = 26, nameFs = 14;
  const pillDefs = [
    ["↑ Més autogovern", mx, by + ph / 2, "middle"],
    ["↓ Més centralització", mx, by + bh - ph / 2, "middle"],
    ["Esquerra · Intervenció", bx, my, "start"],
    ["Dreta · Lliure mercat", bx + bw, my, "end"]
  ];
  const pills = pillDefs.map(([t, x, y, anchor]) => {
    const w = t.length * pfs * 0.6 + pfs * 1.8;
    return { t, x: anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2, y: y - ph / 2, w, h: ph };
  });
  const { nodes, pin } = layoutMap(r.scored, { eco: r.eco, ter: r.ter }, box, s, nameFs, pills);
  const out = [
    abs(mx, by, bw / 2, bh / 2, { background: "rgba(255,255,255,.03)" }),
    abs(bx, my, bw / 2, bh / 2, { background: "rgba(255,255,255,.03)" }),
    ...[0.25, 0.75].flatMap(f => [
      abs(bx + bw * f, by, 0, bh, { borderLeft: `1px dashed ${line}` }),
      abs(bx, by + bh * f, bw, 0, { borderTop: `1px dashed ${line}` })
    ]),
    abs(mx, by, 1, bh, { background: strong }),
    abs(bx, my, bw, 1, { background: strong }),
    ...pills.map(p => abs(p.x, p.y, p.w, p.h, {
      background: "#26282a", border: "1px solid rgba(255,255,255,.14)", borderRadius: 999,
      alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 600, fontSize: pfs, color: "rgba(255,255,255,.85)"
    }, p.t)),
    // Marcador «JO»
    abs(pin.x - 20 * s, pin.y - 20 * s, 40 * s, 40 * s, { borderRadius: 9999, background: "rgba(214,249,78,.22)" }),
    abs(pin.x - 9 * s, pin.y - 9 * s, 18 * s, 18 * s, { borderRadius: 9999, background: LIME, border: `${2.5 * s}px solid ${INK}` }),
    abs(pin.x - 20 * s, pin.y - 48 * s, 40 * s, 24 * s, {
      borderRadius: 999, background: LIME, alignItems: "center", justifyContent: "center",
      fontFamily: SANS, fontWeight: 700, fontSize: 12 * s, letterSpacing: 0.7 * s, color: INK
    }, "JO")
  ];
  nodes.forEach(({ n, x, y, r: R }) => {
    out.push(abs(x - R, y - R, R * 2, R * 2, { borderRadius: 9999, background: n.v, alignItems: "center", justifyContent: "center" },
      pct(n.affinity, Math.max(13, R * 0.74), n.vt)));
    out.push(abs(x - 80, y + R + 4, 160, nameFs * 1.4, { justifyContent: "center", fontFamily: SANS, fontWeight: 600, fontSize: nameFs, color: "#fff" }, n.n));
  });
  return out;
}

// Porra: hemicicle (mateixa disposició que a la web) i llegenda
function hemiSeats(N) {
  const rows = N <= 8 ? 1 : N <= 20 ? 2 : N <= 60 ? 4 : 10, r0 = rows === 1 ? 0.8 : rows === 2 ? 0.62 : rows === 4 ? 0.46 : 0.34;
  const radii = rows === 1 ? [r0] : Array.from({ length: rows }, (_, k) => r0 + (1 - r0) * k / (rows - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map(r => Math.round(N * r / sum));
  let diff = N - counts.reduce((a, b) => a + b, 0);
  for (let k = rows - 1; diff !== 0; k = (k - 1 + rows) % rows) { counts[k] += Math.sign(diff); diff -= Math.sign(diff); }
  const seats = [];
  radii.forEach((r, k) => { const n = counts[k]; for (let i = 0; i < n; i++) { const a = Math.PI * (1 - (n === 1 ? 0.5 : i / (n - 1))); seats.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, a }); } });
  const nOut = counts[rows - 1], arc = Math.PI / Math.max(1, nOut - 1), radial = rows > 1 ? (1 - r0) / (rows - 1) : 1;
  return { seats: seats.sort((p, q) => q.a - p.a || q.y - p.y), dot: Math.min(0.11, 0.42 * Math.min(arc, radial)), r0 };
}
// Mateix ordre (per blocs) que a la web
const HEMI_ORDER = {
  es: ["podemos", "bildu", "bng", "comuns", "erc", "psc", "pnb", "junts", "cc", "altres", "upn", "pp", "vox"],
  cat: ["comuns", "erc", "psc", "junts", "altres", "pp", "vox"]
};
// Llegenda compacta (columna esquerra de la targeta de Catalunya)
function catLegend(r, x, y, w) {
  const items = r.parties.filter(p => p.seats > 0).sort((a, b) => b.seats - a.seats).slice(0, 6);
  return items.map((p, i) => abs(x + (i % 3) * (w / 3), y + Math.floor(i / 3) * 30, w / 3 - 8, 24, { alignItems: "center" },
    h("div", { width: 10, height: 10, borderRadius: 9999, background: p.v, marginRight: 7 }),
    h("div", { fontSize: 15, fontWeight: 500, color: "#fff", marginRight: 6 }, p.n),
    h("div", { fontFamily: SERIF, fontSize: 22, color: LIME, lineHeight: 1 }, String(p.seats))));
}

// Catalunya: mapa de punts amb els escons de cada demarcació (com a la web)
function porraCatMap(r, box) {
  const { cells, seatCells, cols, rows } = CAT_MAP, out = [];
  // Ocupa de dalt a baix de la caixa (alineat amb l'avantítol i el crèdit), arrambat a la dreta
  const S = Math.min(box.w / cols, box.h / (rows - 1 + 1.6));
  const ox = box.x + box.w - (cols - 1) * S - S * 0.5, oy = box.y + S * 1.2;
  const taken = new Set(Object.values(seatCells).flat().map(p => p.c + "," + p.r));
  Object.values(cells).flat().forEach(p => { if (!taken.has(p.c + "," + p.r)) out.push(abs(ox + p.c * S - S * 0.15, oy + p.r * S - S * 0.15, S * 0.3, S * 0.3, { borderRadius: 9999, background: "rgba(255,255,255,.22)" })); });
  const order = ["comuns", "erc", "psc", "junts", "pp", "vox", "altres"], LAB = { bcn: "BCN", tgn: "TGN", gir: "GIR", lle: "LLE" };
  r.demarcacions.forEach(dm => {
    const L = []; order.forEach(id => { const p = dm.parties.find(x => x.id === id); if (p) for (let i = 0; i < p.seats; i++) L.push(p.v); });
    const sc = seatCells[dm.id], d = S * 0.8;
    sc.forEach((p, i) => out.push(abs(ox + p.c * S - d / 2, oy + p.r * S - d / 2, d, d, L[i] ? { borderRadius: 9999, background: L[i] } : { borderRadius: 9999, border: "1px solid rgba(255,255,255,.45)" })));
    const minR = Math.min(...sc.map(p => p.r)), mc = sc.reduce((a, p) => a + p.c, 0) / sc.length;
    out.push(abs(ox + mc * S - 40, oy + minR * S - S - 12, 80, 14, { justifyContent: "center", alignItems: "center" },
      h("div", { fontSize: 11, fontWeight: 700, letterSpacing: 1, color: "#fff" }, LAB[dm.id]), h("div", { fontSize: 11, color: MUTE, marginLeft: 4 }, String(dm.seats))));
  });
  return out;
}

function porraChart(r, box) {
  if (r.scope === "cat") return porraCatMap(r, box);
  const by = Object.fromEntries(r.parties.map(p => [p.id, p]));
  const order = HEMI_ORDER[r.scope] || HEMI_ORDER.cat, m = r.scope === "es" ? 176 : null;
  const colors = []; order.forEach(id => { const p = by[id]; if (p) for (let i = 0; i < p.seats; i++) colors.push(p); });
  // Composició: hemicicle a tota la zona dreta (dalt alineat amb l'avantítol) i, a sota, la barra de blocs
  // amb les etiquetes a l'alçada del crèdit (baix alineat amb el peu de la columna esquerra)
  const LIFT = 10, SUB_DY = -1; // ajust òptic: base de les etiquetes = base de «Sergio Alonso»
  const PAD = 56, X0 = 400, X1 = W - PAD, barH = 10, labH = 26, barY = H - PAD - labH - 12 - barH - LIFT;
  const g = hemiSeats(r.seatsTotal), { seats, dot } = g;
  const gap = 40, R = Math.min((X1 - X0) / 2 / (1 + dot), (barY - gap - PAD) / (1 + 2 * dot));
  const cx = (X0 + X1) / 2, top = PAD + dot * R, cy = top + R;
  const ri = g.r0 - dot * 1.6, numF = Math.min(ri * 0.62, 0.32) * R, subF = Math.min(ri * 0.14, 0.057) * R;
  const baseY = cy + dot * R; // base de la fila inferior de boles
  const out = seats.map((s, i) => {
    const p = colors[i], d = R * dot * 2 * (p ? 1 : 0.85), x = cx + s.x * R, y = cy - s.y * R;
    return abs(x - d / 2, y - d / 2, d, d, p ? { borderRadius: 9999, background: p.v } : { borderRadius: 9999, border: "1.5px solid rgba(255,255,255,.3)" });
  });
  // Xifra central dins el forat i, a sota, «de N · majoria M»
  // «de 350 · majoria 176» amb la base alineada a la base del cercle; la xifra just a sobre
  const subTop = baseY - subF + SUB_DY;
  out.push(abs(cx - 160, subTop - numF * 1.02, 320, numF, { justifyContent: "center", alignItems: "flex-end", fontFamily: SERIF, fontSize: numF, color: "#fff", lineHeight: 1 }, String(r.total)));
  out.push(abs(cx - 160, subTop, 320, subF * 1.2, { justifyContent: "center", fontSize: subF, fontWeight: 500, color: MUTE, lineHeight: 1 }, `de ${r.seatsTotal}${m ? ` · majoria ${m}` : ""}`));
  // Barra de blocs (mateix ample que l'hemicicle) amb la línia de majoria
  const bx = cx - R * (1 + dot), bw = 2 * R * (1 + dot), N = r.seatsTotal;
  out.push(abs(bx, barY, bw, barH, { borderRadius: 999, background: "rgba(255,255,255,.12)", overflow: "hidden" },
    ...order.filter(id => by[id] && by[id].seats > 0).map(id => h("div", { width: bw * by[id].seats / N, height: barH, background: by[id].v }))));
  if (m) out.push(abs(bx + bw * m / N - 1.5, barY - 9, 3, barH + 18, { background: "#fff" }));
  const BL = [["Esquerra", ["podemos", "bildu", "bng", "comuns", "erc", "psc"]], ["Frontissa i altres", ["pnb", "junts", "cc", "altres"]], ["Dreta", ["upn", "pp", "vox"]]]
    .map(([n, ids]) => [n, ids.reduce((a, id) => a + (by[id] ? by[id].seats : 0), 0)]);
  const lab = ([n, v]) => h("div", { alignItems: "baseline" },
    h("div", { fontSize: 15, fontWeight: 700, letterSpacing: 1.6, color: MUTE, marginRight: 8 }, n.toUpperCase()),
    h("div", { fontFamily: SERIF, fontSize: 26, color: "#fff", lineHeight: 1 }, String(v)));
  out.push(abs(bx, barY + barH + 12, bw, labH + 6, { justifyContent: "space-between", alignItems: "flex-end" }, lab(BL[0]), lab(BL[1]), lab(BL[2])));
  return out;
}

function card(r) {
  const isMap = r.mode === "matrix", isPorra = r.type === "porra";
  const pad = 56, colW = 470;
  const box = isPorra ? { x: 480, y: pad, w: W - 480 - pad, h: H - pad * 2 } : { x: 600, y: 48, w: W - 600 - 48, h: H - 96 };
  const title = isPorra ? ["La meva porra", "del 29N"] : isMap ? ["On em situo", "de cara al 29N"] : ["La meva afinitat", "de cara al 29N"];
  const footFs = 17, logoH = 24;
  return h("div", { width: W, height: H, background: INK, position: "relative", fontFamily: SANS, color: "#fff" },
    // Columna esquerra: jerarquia avantítol → titular → etiqueta → resultat
    abs(pad, pad, colW, 360, { flexDirection: "column" },
      h("div", { fontFamily: SANS, fontWeight: 600, fontSize: 15, letterSpacing: 1.5, color: LIME }, "BRÚIXOLA 29N · ELECCIONS GENERALS"),
      h("div", { flexDirection: "column", marginTop: 18, fontFamily: SERIF, fontSize: 70, lineHeight: 0.98, letterSpacing: -0.8 },
        h("div", {}, title[0]), h("div", {}, title[1])),
      h("div", { marginTop: 30, fontWeight: 500, fontSize: 19, color: MUTE },
        isPorra ? `Pronòstic d'escons ${r.scope === "es" ? "al Congrés" : "a Catalunya"}${r.hora ? ` · fet a les ${r.hora}` : ""}` : "Programa més proper a les meves respostes"),
      h("div", { marginTop: 8, fontFamily: SERIF, fontSize: 40, lineHeight: 1.1, flexWrap: "wrap" },
        h("div", { color: "#fff", marginRight: 12 }, r.top.f || r.top.n),
        h("div", { color: LIME }, isPorra ? `${r.top.seats} ${r.top.seats === 1 ? "escó" : "escons"}` : `${r.top.affinity}%`))),
    ...(isPorra && r.scope === "cat" ? catLegend(r, pad, 352, 400) : []),
    // Peu de la columna: l'enllaç (crida a l'acció) i, a sota, el crèdit
    abs(pad, H - pad - 100, colW, 100, { flexDirection: "column", justifyContent: "flex-end", alignItems: "flex-start" },
      h("div", { border: `1.5px solid ${LIME}`, borderRadius: 999, padding: "9px 18px", fontSize: footFs, fontWeight: 500, color: LIME }, HOST),
      h("div", { alignItems: "center", marginTop: 22 },
        { type: "img", props: { src: LOGO, width: logoH * LOGO_RATIO, height: logoH, style: { display: "flex" } } },
        h("div", { marginLeft: 10, fontSize: footFs, color: MUTE }, "x"),
        h("div", { marginLeft: 10, fontSize: footFs, fontWeight: 500, color: "#fff" }, "Sergio Alonso"))),
    ...(isPorra ? porraChart(r, box) : isMap ? map(r, box) : bubbles(r, box)));
}

export async function GET(request) {
  const url = new URL(request.url);
  const r = parseResult(url.searchParams);
  if (!r) return Response.redirect(new URL("/og-porra-29n.png", url), 302);
  return new ImageResponse(card(r), {
    width: W, height: H, fonts: await loadFonts(),
    headers: { "cache-control": "public, max-age=31536000, immutable" }
  });
}
