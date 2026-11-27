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

function card(r) {
  const isMap = r.mode === "matrix";
  const pad = 56, colW = 470;
  const box = { x: 600, y: 48, w: W - 600 - 48, h: H - 96 };
  const title = isMap ? ["On em situo", "de cara al 29N"] : ["La meva afinitat", "de cara al 29N"];
  const footFs = 17, logoH = 24;
  return h("div", { width: W, height: H, background: INK, position: "relative", fontFamily: SANS, color: "#fff" },
    // Columna esquerra: jerarquia avantítol → titular → etiqueta → resultat
    abs(pad, pad, colW, 360, { flexDirection: "column" },
      h("div", { fontFamily: SANS, fontWeight: 600, fontSize: 15, letterSpacing: 1.5, color: LIME }, "BRÚIXOLA 29N · ELECCIONS GENERALS"),
      h("div", { flexDirection: "column", marginTop: 18, fontFamily: SERIF, fontSize: 70, lineHeight: 0.98, letterSpacing: -0.8 },
        h("div", {}, title[0]), h("div", {}, title[1])),
      h("div", { marginTop: 30, fontWeight: 500, fontSize: 19, color: MUTE }, "Programa més proper a les meves respostes"),
      h("div", { marginTop: 8, fontFamily: SERIF, fontSize: 40, lineHeight: 1.1, flexWrap: "wrap" },
        h("div", { color: "#fff", marginRight: 12 }, r.top.f),
        h("div", { color: LIME }, `${r.top.affinity}%`))),
    // Peu de la columna: l'enllaç (crida a l'acció) i, a sota, el crèdit
    abs(pad, H - pad - 100, colW, 100, { flexDirection: "column", justifyContent: "flex-end", alignItems: "flex-start" },
      h("div", { border: `1.5px solid ${LIME}`, borderRadius: 999, padding: "9px 18px", fontSize: footFs, fontWeight: 500, color: LIME }, HOST),
      h("div", { alignItems: "center", marginTop: 22 },
        { type: "img", props: { src: LOGO, width: logoH * LOGO_RATIO, height: logoH, style: { display: "flex" } } },
        h("div", { marginLeft: 10, fontSize: footFs, color: MUTE }, "x"),
        h("div", { marginLeft: 10, fontSize: footFs, fontWeight: 500, color: "#fff" }, "Sergio Alonso"))),
    ...(isMap ? map(r, box) : bubbles(r, box)));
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
