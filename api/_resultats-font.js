// Adaptador de la font oficial de resultats.
// Tot el que depèn del format de la font és aquí: si la font canvia, només cal tocar aquest fitxer.
//
// ESTAT: la font oficial encara NO està verificada. Mentre FONT_RESULTATS_URL no estigui configurada
// (variable d'entorn de Vercel), /api/resultats respon «sense-font» i la web no mostra cap xifra.
// Quan es confirmi el format real, cal completar `parseFont` perquè retorni l'estructura de sota.
//
// Estructura normalitzada que espera la web:
// { escrutat: 0-100, actualitzat: ISO-8601,
//   demarcacions: { bcn|tgn|gir|lle: { escrutat: 0-100, escons: { comuns, erc, junts, pp, psc, vox, altres } } } }

export const FONT_URL = process.env.FONT_RESULTATS_URL || "";

// Codi de circumscripció del Ministeri de l'Interior (codi INE de província) → demarcació
export const DEMARC_INE = { "08": "bcn", "17": "gir", "25": "lle", "43": "tgn" };

// Noms oficials de candidatura → identificador de la Brúixola (la resta, «altres»)
const PARTY_RULES = [
  [/front\s*ampli|frente\s*amplio|comuns|sumar/i, "comuns"],
  [/esquerra\s*republicana|\berc\b/i, "erc"],
  [/junts/i, "junts"],
  [/partit\s*popular|partido\s*popular|^pp\b|\bpp\b/i, "pp"],
  [/socialistes|psc|psoe/i, "psc"],
  [/\bvox\b/i, "vox"]
];
export const partyId = name => (PARTY_RULES.find(([re]) => re.test(String(name || ""))) || [null, "altres"])[1];

export function parseFont(/* json */) {
  throw new Error("Format de la font oficial encara no configurat");
}
