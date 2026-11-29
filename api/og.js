// /api/og — imatge de vista prèvia (1200×630) del resultat d'un enllaç compartit.
// X, WhatsApp, Telegram, Facebook i LinkedIn la mostren quan es publica l'enllaç /r?...
// Mateix disseny que les imatges que es generen a la web: fons fosc, avantítol verd,
// titular en Instrument Serif, resultat i el gràfic (bombolles o mapa d'eixos) a la dreta.
import { ImageResponse } from "@vercel/og";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseResult, layoutBubbles, layoutMap, SITE } from "./_shared.js";
import { LOGO, LOGO_RATIO } from "./_logo.js";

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
// Catalunya: una filera de boles per demarcació i el total (no és una cambra: sense majoria)
function porraCatRows(r, box) {
  const COLS = 16, LW = 64, S = 20, d = 15, out = [];
  const LAB = { bcn: "BCN", tgn: "TGN", gir: "GIR", lle: "LLE" };
  let line = 0;
  const row = (label, n, parties, yLine) => {
    out.push(abs(box.x, box.y + yLine * S - 8, LW - 12, 16, { justifyContent: "flex-end", alignItems: "center" },
      h("div", { fontSize: 12, fontWeight: 700, letterSpacing: 1, color: "#fff" }, label), h("div", { fontSize: 12, color: MUTE, marginLeft: 5 }, String(n))));
    const L = []; parties.forEach(p => { for (let i = 0; i < p.seats; i++) L.push(p.v); });
    for (let i = 0; i < n; i++) {
      const x = box.x + LW + (i % COLS) * S, y = box.y + (yLine + Math.floor(i / COLS)) * S, c = L[i];
      out.push(abs(x - d / 2, y - d / 2, d, d, c ? { borderRadius: 9999, background: c } : { borderRadius: 9999, border: "1px solid rgba(255,255,255,.3)" }));
    }
  };
  const order = ["comuns", "erc", "psc", "junts", "pp", "vox", "altres"];
  const sortP = ps => order.map(id => ps.find(p => p.id === id)).filter(Boolean);
  r.demarcacions.forEach(dm => { row(LAB[dm.id], dm.seats, sortP(dm.parties), line); line += Math.ceil(dm.seats / COLS) + 0.7; });
  line += 0.6;
  out.push(abs(box.x, box.y + (line - 0.9) * S, LW + COLS * S, 1, { background: "rgba(255,255,255,.16)" }));
  row("CAT", 48, sortP(r.parties), line);
  out.push(abs(box.x + LW + COLS * S + 6, box.y + line * S - 14, 120, 60, { flexDirection: "column" },
    h("div", { fontFamily: SERIF, fontSize: 52, color: "#fff", lineHeight: 1 }, String(r.total)),
    h("div", { fontSize: 13, color: MUTE, marginTop: 2 }, "de 48 escons")));
  const items = r.parties.filter(p => p.seats > 0).sort((a, b) => b.seats - a.seats), ly = box.y + (line + 3.6) * S;
  items.forEach((p, i) => out.push(abs(box.x + (i % 3) * (box.w / 3), ly + Math.floor(i / 3) * 32, box.w / 3 - 12, 26, { alignItems: "center" },
    h("div", { width: 11, height: 11, borderRadius: 9999, background: p.v, marginRight: 8 }),
    h("div", { fontSize: 17, fontWeight: 500, color: "#fff", marginRight: 8 }, p.n),
    h("div", { fontFamily: SERIF, fontSize: 25, color: LIME, lineHeight: 1 }, String(p.seats)))));
  return out;
}

function porraChart(r, box) {
  if (r.scope === "cat") return porraCatRows(r, box);
  const by = Object.fromEntries(r.parties.map(p => [p.id, p]));
  const order = HEMI_ORDER[r.scope] || HEMI_ORDER.cat, m = r.scope === "es" ? 176 : null;
  const colors = []; order.forEach(id => { const p = by[id]; if (p) for (let i = 0; i < p.seats; i++) colors.push(p); });
  const R = Math.min(box.w / 2 / 1.04, 205), cx = box.x + box.w / 2, cy = box.y + R * 1.04;
  const g = hemiSeats(r.seatsTotal), { seats, dot } = g;
  const ri = g.r0 - dot * 1.6, numF = Math.min(ri * 0.6, 0.3) * R, subF = Math.min(ri * 0.12, 0.058) * R;
  const out = seats.map((s, i) => {
    const p = colors[i], d = R * dot * 2 * (p ? 1 : 0.85), x = cx + s.x * R, y = cy - s.y * R;
    return abs(x - d / 2, y - d / 2, d, d, p ? { borderRadius: 9999, background: p.v } : { borderRadius: 9999, border: "1px solid rgba(255,255,255,.28)" });
  });
  // Xifra central dins el forat i, a sota, «de N · majoria M»
  out.push(abs(cx - 120, cy - subF * 2.1 - numF * 0.95, 240, numF, { justifyContent: "center", alignItems: "flex-end", fontFamily: SERIF, fontSize: numF, color: "#fff", lineHeight: 1 }, String(r.total)));
  out.push(abs(cx - 150, cy - subF * 1.6, 300, subF * 1.4, { justifyContent: "center", fontSize: subF, fontWeight: 500, color: MUTE }, `de ${r.seatsTotal}${m ? ` · majoria ${m}` : ""}`));
  // Llegenda: nom i escons just al costat
  const items = r.parties.filter(p => p.seats > 0).sort((a, b) => b.seats - a.seats);
  const cols = items.length > 8 ? 3 : 2, colW = box.w / cols, lh = cols === 3 ? 27 : 32, ly = cy + 30;
  items.forEach((p, i) => {
    out.push(abs(box.x + (i % cols) * colW, ly + Math.floor(i / cols) * lh, colW - 12, 24, { alignItems: "center" },
      h("div", { width: 11, height: 11, borderRadius: 9999, background: p.v, marginRight: 8 }),
      h("div", { fontSize: cols === 3 ? 15 : 17, fontWeight: 500, color: "#fff", marginRight: 8 }, p.n),
      h("div", { fontFamily: SERIF, fontSize: cols === 3 ? 21 : 25, color: LIME, lineHeight: 1 }, String(p.seats))));
  });
  return out;
}

function card(r) {
  const isMap = r.mode === "matrix", isPorra = r.type === "porra";
  const pad = 56, colW = 470;
  const box = { x: 600, y: 48, w: W - 600 - 48, h: H - 96 };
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
  if (!r) return Response.redirect(new URL("/og-image.png", url), 302);
  return new ImageResponse(card(r), {
    width: W, height: H, fonts: await loadFonts(),
    headers: { "cache-control": "public, max-age=31536000, immutable" }
  });
}
