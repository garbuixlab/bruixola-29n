// /api/resultats — resultats de Catalunya normalitzats per a la secció «29N en directe».
// Consulta la font oficial (api/_resultats-font.js) amb memòria cau de 30 s, perquè la font
// no rebi una petició per cada visitant. Si falla, retorna l'última resposta vàlida.
import { FONT_URL, parseFont } from "./_resultats-font.js";

let lastGood = null; // última resposta vàlida d'aquesta instància

const json = (body, maxAge) => new Response(JSON.stringify(body), {
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": `public, max-age=0, s-maxage=${maxAge}, stale-while-revalidate=60`
  }
});

export async function GET() {
  if (!FONT_URL) {
    return json({ estat: "sense-font", missatge: "Encara no hi ha cap font oficial configurada." }, 60);
  }
  try {
    const res = await fetch(FONT_URL, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = parseFont(await res.json());
    lastGood = { estat: "ok", ...data };
    return json(lastGood, 30);
  } catch (err) {
    return lastGood
      ? json({ ...lastGood, avis: "No s'ha pogut actualitzar; es mostren les últimes dades." }, 15)
      : json({ estat: "error", missatge: "No s'ha pogut llegir la font oficial." }, 15);
  }
}
