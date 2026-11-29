// Dades i càlculs compartits per /r (pàgina de l'enllaç compartit) i /api/og (imatge de vista prèvia).
// Els fitxers que comencen per «_» no són rutes de Vercel.

export const SITE = "https://bruixola29n.garbuix.site";

// Mateix ordre, noms i colors que a index.html (const P). eco/ter: posició de cada programa
// als eixos, calculada amb les 15 qüestions del test (igual que partyCoords a la web).
export const PARTIES = [
  { id: "comuns", n: "Comuns", f: "Comuns – Front Ampli", v: "#b48cff", vt: "#2f1466", eco: 88, ter: 70 },
  { id: "erc", n: "ERC", f: "Esquerra Republicana", v: "#ffcf3f", vt: "#5a4100", eco: 77.78, ter: 100 },
  { id: "junts", n: "Junts", f: "Junts per Catalunya", v: "#3fcfb2", vt: "#0b4a3e", eco: -42.22, ter: 100 },
  { id: "pp", n: "PP", f: "Partit Popular", v: "#3d6df2", vt: "#e4ebff", eco: -65, ter: -90 },
  { id: "psc", n: "PSC", f: "PSC – PSOE", v: "#ff5b3d", vt: "#7a1606", eco: 70.91, ter: 20 },
  { id: "vox", n: "Vox", f: "Vox", v: "#45c463", vt: "#0c4419", eco: -95, ter: -100 }
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Codi curt de l'enllaç compartit (10 caràcters): 6 afinitats × 7 bits (127 = sense dada),
// eix econòmic i territorial × 8 bits (de -100 a 100, desplaçats +100), 1 bit per al mapa; 60 bits en base64url.
export const CODE_ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export function encodeCode(aff, eco, ter, isMap) {
  const bits = aff.map(v => (v === null ? 127 : v).toString(2).padStart(7, "0")).join("")
    + (eco + 100).toString(2).padStart(8, "0") + (ter + 100).toString(2).padStart(8, "0") + (isMap ? "1" : "0") + "0";
  let out = "";
  for (let i = 0; i < 60; i += 6) out += CODE_ABC[parseInt(bits.slice(i, i + 6), 2)];
  return out;
}
export function decodeCode(code) {
  if (!/^[A-Za-z0-9_-]{10}$/.test(code)) return null;
  const bits = [...code].map(c => CODE_ABC.indexOf(c).toString(2).padStart(6, "0")).join("");
  const aff = [];
  for (let i = 0; i < 6; i++) { const v = parseInt(bits.slice(i * 7, i * 7 + 7), 2); aff.push(v === 127 ? "x" : String(v)); }
  const eco = parseInt(bits.slice(42, 50), 2) - 100, ter = parseInt(bits.slice(50, 58), 2) - 100;
  const p = new URLSearchParams({ a: aff.join(","), p: `${eco},${ter}` });
  if (bits[58] === "1") p.set("v", "m");
  return p;
}

// Porra (enllaç /r/p<39 caràcters>): àmbit compartit, Congrés (350) i les quatre demarcacions de Catalunya
const PORRA_COLORS = {
  comuns: ["Comuns", "#b48cff", "Front Ampli"], erc: ["ERC", "#ffcf3f"], psc: ["PSC", "#ff5b3d", "PSOE"], junts: ["Junts", "#3fcfb2"],
  pp: ["PP", "#3d6df2"], vox: ["Vox", "#45c463"], podemos: ["Podemos", "#7b3fa0"], bildu: ["EH Bildu", "#9bc53d"], bng: ["BNG", "#6fb7e8"],
  pnb: ["PNB", "#2a9d8f"], cc: ["CC", "#f4a259"], upn: ["UPN", "#1f3a93"], altres: ["Altres", "#8d908b"]
};
export const CAT_ORDER = ["comuns", "erc", "psc", "junts", "pp", "vox", "altres"];
export const ES_ORDER = ["podemos", "bildu", "bng", "comuns", "erc", "psc", "pnb", "junts", "cc", "upn", "pp", "vox", "altres"];
const DEMARC_SEATS = { bcn: 32, tgn: 6, gir: 6, lle: 4 };
function parsePorraCode(code) {
  if (!/^p[A-Za-z0-9_-]{39}$/.test(code)) return null;
  const bits = [...code.slice(1)].map(c => CODE_ABC.indexOf(c).toString(2).padStart(6, "0")).join("");
  let i = 0; const take = n => { const v = parseInt(bits.slice(i, i + n), 2); i += n; return v; };
  const scope = take(1) ? "es" : "cat";
  const es = ES_ORDER.map(() => take(9));
  const dem = { bcn: CAT_ORDER.map(() => take(6)), tgn: CAT_ORDER.map(() => take(3)), gir: CAT_ORDER.map(() => take(3)), lle: CAT_ORDER.map(() => take(3)) };
  const minutes = take(11);
  const sum = a => a.reduce((x, y) => x + y, 0);
  // es = escons de la resta d'Espanya (302); el Congrés hi suma els de Catalunya
  if (sum(es) > 302 || Object.entries(dem).some(([k, a]) => sum(a) > DEMARC_SEATS[k])) return null;
  const cat = Object.fromEntries(CAT_ORDER.map((id, j) => [id, dem.bcn[j] + dem.tgn[j] + dem.gir[j] + dem.lle[j]]));
  const counts = scope === "es" ? ES_ORDER.map((id, j) => es[j] + (cat[id] || 0)) : CAT_ORDER.map(id => cat[id]);
  const order = scope === "es" ? ES_ORDER : CAT_ORDER, seats = scope === "es" ? 350 : 48;
  const parties = order.map((id, j) => { const [n, v, nEs] = PORRA_COLORS[id]; return { id, n: (scope === "es" && nEs) || n, v, seats: counts[j] }; });
  const total = sum(counts);
  if (!total) return null;
  const top = [...parties].sort((a, b) => b.seats - a.seats)[0];
  const hora = minutes < 1440 ? `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}` : null;
  const demarcacions = ["bcn", "tgn", "gir", "lle"].map(k => ({ id: k, seats: DEMARC_SEATS[k],
    parties: CAT_ORDER.map((id, j) => ({ id, v: PORRA_COLORS[id][1], seats: dem[k][j] })) }));
  return { type: "porra", scope, seatsTotal: seats, parties, top, total, hora, code, demarcacions };
}
// Codi curt de la porra (/porra/c… o /porra/e…): base mixta en base64url, mateix ordre que index.html (porraCode)
function parseShortPorra(code) {
  if (!/^[ce][A-Za-z0-9_-]{1,40}$/.test(code)) return null;
  const scope = code[0] === "e" ? "es" : "cat";
  let n = 0n;
  for (const ch of code.slice(1)) n = n * 64n + BigInt(CODE_ABC.indexOf(ch));
  const bases = [1441, ...(scope === "es" ? ES_ORDER.map(() => 351) : ["bcn", "tgn", "gir", "lle"].flatMap(k => CAT_ORDER.map(() => DEMARC_SEATS[k] + 1)))];
  const digits = new Array(bases.length);
  for (let i = bases.length - 1; i >= 0; i--) { const b = BigInt(bases[i]); digits[i] = Number(n % b); n /= b; }
  if (n !== 0n) return null; // massa llarg: no és un codi vàlid
  const t = digits[0], sum = a => a.reduce((x, y) => x + y, 0);
  const hora = t > 0 ? `${String(Math.floor((t - 1) / 60)).padStart(2, "0")}:${String((t - 1) % 60).padStart(2, "0")}` : null;
  let counts, demarcacions = null;
  if (scope === "es") {
    counts = digits.slice(1);
    if (sum(counts) > 350) return null;
  } else {
    const dem = {}; let i = 1;
    for (const k of ["bcn", "tgn", "gir", "lle"]) { dem[k] = CAT_ORDER.map(() => digits[i++]); if (sum(dem[k]) > DEMARC_SEATS[k]) return null; }
    counts = CAT_ORDER.map((_, j) => dem.bcn[j] + dem.tgn[j] + dem.gir[j] + dem.lle[j]);
    demarcacions = ["bcn", "tgn", "gir", "lle"].map(k => ({ id: k, seats: DEMARC_SEATS[k], parties: CAT_ORDER.map((id, j) => ({ id, v: PORRA_COLORS[id][1], seats: dem[k][j] })) }));
  }
  const order = scope === "es" ? ES_ORDER : CAT_ORDER, total = sum(counts);
  if (!total) return null;
  const parties = order.map((id, j) => { const [nm, v, nEs] = PORRA_COLORS[id]; return { id, n: (scope === "es" && nEs) || nm, v, seats: counts[j] }; });
  const top = [...parties].sort((a, b) => b.seats - a.seats)[0];
  return { type: "porra", scope, seatsTotal: scope === "es" ? 350 : 48, parties, top, total, hora, code, demarcacions };
}

export function parseResult(params) {
  if (params.get("porra")) { // porra /porra/<codi>: curt (c…/e…) o llarg (enllaços d'abans)
    const v = params.get("porra");
    return /^[ce]/.test(v) && v.length < 39 ? parseShortPorra(v) : parsePorraCode("p" + v);
  }
  if ((params.get("c") || "").startsWith("p")) return parsePorraCode(params.get("c")); // porra (enllaços antics /r/p<codi>)
  if (params.get("c")) { params = decodeCode(params.get("c")); if (!params) return null; } // enllaç curt /r/<codi>
  const a = (params.get("a") || "").split(",");
  if (a.length !== PARTIES.length) return null;
  const aff = a.map(v => (v === "x" ? null : /^\d{1,3}$/.test(v) ? Number(v) : NaN));
  if (aff.some(v => v !== null && !(v >= 0 && v <= 100))) return null;
  if (aff.every(v => v === null)) return null;
  const p = (params.get("p") || "0,0").split(",");
  if (p.length !== 2 || !p.every(v => /^-?\d{1,3}$/.test(v))) return null;
  const eco = clamp(Number(p[0]), -100, 100), ter = clamp(Number(p[1]), -100, 100);
  const mode = params.get("v") === "m" ? "matrix" : "cluster";
  const scored = PARTIES.map((party, i) => ({ ...party, affinity: aff[i] })).filter(n => n.affinity !== null);
  const top = [...scored].sort((x, y) => y.affinity - x.affinity)[0];
  const code = encodeCode(aff, eco, ter, mode === "matrix");
  return { scored, top, eco, ter, mode, code };
}

// Bombolles que omplen la caixa (mateix algorisme que la imatge que es genera a la web):
// àrea segons l'afinitat i bisecció de l'escala més gran amb què caben sense tocar-se.
export function layoutBubbles(ws, box, gap) {
  const n = ws.length, order = ws.map((_, i) => i).sort((a, b) => ws[b] - ws[a]);
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const relax = k => {
    const rs = ws.map(w => k * Math.sqrt(w));
    const P = ws.map(() => ({ x: cx, y: cy }));
    order.forEach((i, j) => {
      const t = Math.sqrt((j + 0.5) / n), a = j * 2.39996 + 0.6;
      P[i].x = cx + Math.cos(a) * t * box.w * 0.34;
      P[i].y = cy + Math.sin(a) * t * box.h * 0.34;
    });
    let worst = 0;
    for (let it = 0; it < 500; it++) {
      worst = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        let dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy);
        if (d < 0.001) { dx = 1; dy = 0.5; d = Math.hypot(dx, dy); }
        const min = rs[i] + rs[j] + gap;
        if (d < min) {
          const ov = min - d; worst = Math.max(worst, ov);
          const ux = dx / d, uy = dy / d, ti = rs[j] / (rs[i] + rs[j]), tj = 1 - ti;
          P[i].x -= ux * ov * ti; P[i].y -= uy * ov * ti;
          P[j].x += ux * ov * tj; P[j].y += uy * ov * tj;
        }
      }
      for (let i = 0; i < n; i++) {
        P[i].x = clamp(P[i].x, box.x + rs[i], box.x + box.w - rs[i]);
        P[i].y = clamp(P[i].y, box.y + rs[i], box.y + box.h - rs[i]);
      }
      if (worst < 0.3 && it > 20) break;
    }
    return { ok: worst < 0.5, rs, P };
  };
  let lo = 0, hi = Math.min(box.w, box.h) / 2 / Math.sqrt(Math.max(...ws));
  for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (relax(mid).ok) lo = mid; else hi = mid; }
  const best = relax(lo * 0.985);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  best.P.forEach((p, i) => { x0 = Math.min(x0, p.x - best.rs[i]); x1 = Math.max(x1, p.x + best.rs[i]); y0 = Math.min(y0, p.y - best.rs[i]); y1 = Math.max(y1, p.y + best.rs[i]); });
  const ox = cx - (x0 + x1) / 2, oy = cy - (y0 + y1) / 2;
  return best.P.map((p, i) => ({ x: p.x + ox, y: p.y + oy, r: best.rs[i] }));
}

// Mapa d'eixos: posició de cada partit i de l'usuari («JO»), desencavalcats sense allunyar-se del lloc.
// pills: rectangles de les etiquetes dels eixos, que les bombolles i els noms han d'evitar.
export function layoutMap(scored, me, box, s, nameFs, pills) {
  const { x: bx, y: by, w: bw, h: bh } = box, labH = nameFs * 1.6, ph = pills[0] ? pills[0].h : 0;
  const inX = bx + 14 * s, inW = bw - 28 * s, inY = by + ph + 18 * s, inH = bh - ph * 2 - 36 * s - labH;
  const gx = eco => inX + inW / 2 + (-eco / 100) * (inW / 2 - 40 * s);
  const gy = ter => inY + inH / 2 + (-ter / 100) * (inH / 2 - 40 * s);
  const ns = scored.map(n => ({ n, r: (16 + (n.affinity / 100) * 30) * s, tx: gx(n.eco), ty: gy(n.ter), lw: n.n.length * nameFs * 0.31 + 6 * s }));
  ns.forEach(o => { o.x = o.tx; o.y = o.ty; });
  const pin = { x: gx(me.eco), y: gy(me.ter), r: 22 * s, fixed: true };
  const pinTag = { x: pin.x, y: pin.y - 36 * s, r: 24 * s, fixed: true };
  const all = [...ns, pin, pinTag];
  const pushOut = (o, b) => {
    const half = o.r + 6 * s, cy = o.y + labH / 2, hh = o.r + labH / 2 + 6 * s;
    const dx = Math.max(b.x - (o.x + half), 0, (o.x - half) - (b.x + b.w));
    const dy = Math.max(b.y - (cy + hh), 0, (cy - hh) - (b.y + b.h));
    if (dx > 0 || dy > 0) return;
    const opts = [[(o.x + half) - b.x, -1, 0], [(b.x + b.w) - (o.x - half), 1, 0], [(cy + hh) - b.y, 0, -1], [(b.y + b.h) - (cy - hh), 0, 1]].sort((p, q) => p[0] - q[0]);
    o.x += opts[0][1] * opts[0][0] * 0.5; o.y += opts[0][2] * opts[0][0] * 0.5;
  };
  for (let it = 0; it < 400; it++) {
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j];
      let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d < 0.01) { dx = 0.7; dy = 0.7; d = 1; }
      const vert = Math.abs(dy) > Math.abs(dx) * 0.6 ? labH : 0;
      const side = Math.abs(dy) < (a.r + b.r) * 0.5 + labH ? Math.max(a.lw || a.r, b.r) + Math.max(b.lw || b.r, a.r) - (a.r + b.r) : 0;
      const min = a.r + b.r + 8 * s + Math.max(vert, side);
      if (d < min) {
        const ov = min - d, ux = dx / d, uy = dy / d;
        const ka = a.fixed ? 0 : b.fixed ? 1 : 0.5, kb = 1 - ka;
        a.x -= ux * ov * ka; a.y -= uy * ov * ka; b.x += ux * ov * kb; b.y += uy * ov * kb;
      }
    }
    ns.forEach(o => {
      o.x += (o.tx - o.x) * 0.04; o.y += (o.ty - o.y) * 0.04;
      pills.forEach(b => pushOut(o, b));
      o.x = clamp(o.x, bx + o.r + 4, bx + bw - o.r - 4);
      o.y = clamp(o.y, by + ph + o.r + 8 * s, by + bh - ph - o.r - labH - 6 * s);
    });
  }
  return { nodes: ns, pin };
}
