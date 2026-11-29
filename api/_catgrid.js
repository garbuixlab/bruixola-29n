// Silueta de Catalunya en punts (la mateixa retícula que index.html: CAT_GRID).
// b = Barcelona, t = Tarragona, g = Girona, l = Lleida, . = fora
export const CAT_GRID = [".......ll.................................", ".......llllll.............................", ".......llllll.l...........................", ".......llllllllll.........................", "........lllllllll.........................", "........lllllllll.........................", "........llllllllll..l.....................", "........lllllllll..llggg............ggg...", "........llllllllllllllgg...gggg...ggggggg.", "........lllllllllllllllggggggggggggggggggg", "........lllllllllllllbbbbbgggggggggggggggg", "........lllllllllllllbbbbggggggggggggggg..", ".......llllllllllllllbbbbggggggggggggggg..", ".......llllllllllllllbbbbbbbbgggggggggggg.", ".......llllllllllllllbbbbbbbbbbbggggggggg.", ".......lllllllllllllbbbbbbbbbbbbggggggggg.", "......llllllllllllllbbbbbbbbbbbggggggggggg", "......llllllllllllllbbbbbbbbbbbgggggggggg.", ".....lllllllllllllllbbbbbbbbbbgggggggggg..", "....lllllllllllllblbbbbbbbbbbbbgggggggg...", "...llllllllllllllbbbbbbbbbbbbbbbgbbbgg....", "..lllllllllllllllbbbbbbbbbbbbbbbbbbg......", "...lllllllllllllbbbbbbbbbbbbbbbbbb........", "....lllllllllltlltbbbbbbbbbbbbbb..........", "...llllllllllltttbbbbbbbbbbbbbb...........", "...lllllllllttttttbbbbbbbbbbb.............", "..llllllllllttttttbbbbbbbbbb..............", "...llllllltttttttttbbbbbbbb...............", "...lttttttttttttttttbbbbbbb...............", "...ttttttttttttttttbbbb...................", "..ttttttttttttttttt.......................", ".tttttttttttttt...........................", ".ttttttttttttt............................", ".tttttttttt...............................", "..tttttttt................................", ".tttttttt.................................", ".ttttttt..................................", ".tttttt...................................", "ttttttttt.................................", "..ttttttt.................................", "..ttttt...................................", "....t....................................."];
const KEY = { b: "bcn", t: "tgn", g: "gir", l: "lle" };
const SEATS = { bcn: 32, tgn: 6, gir: 6, lle: 4 };
// Cel·les de fons i, per a cada demarcació, els punts que fan d'escó (els més propers al centre)
export const CAT_MAP = (() => {
  const cells = { bcn: [], tgn: [], gir: [], lle: [] };
  CAT_GRID.forEach((row, r) => [...row].forEach((ch, c) => { if (KEY[ch]) cells[KEY[ch]].push({ c, r }); }));
  const seatCells = {};
  Object.keys(cells).forEach(id => {
    const L = cells[id], cx = L.reduce((a, p) => a + p.c, 0) / L.length, cy = L.reduce((a, p) => a + p.r, 0) / L.length;
    seatCells[id] = [...L].sort((p, q) => Math.hypot(p.c - cx, p.r - cy) - Math.hypot(q.c - cx, q.r - cy)).slice(0, SEATS[id])
      .sort((p, q) => p.r - q.r || p.c - q.c);
  });
  return { cells, seatCells, cols: Math.max(...CAT_GRID.map(r => r.length)), rows: CAT_GRID.length };
})();
