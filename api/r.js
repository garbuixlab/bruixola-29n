// /r/<codi> — enllaç personal que es comparteix a les xarxes (vercel.json el porta a /api/r?c=<codi>).
// Serveix les etiquetes de vista prèvia amb la imatge del resultat (/api/og) i porta les persones
// a la portada del web. Els robots de les xarxes només llegeixen les etiquetes.
import { parseResult, SITE } from "./_shared.js";

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function GET(request) {
  const url = new URL(request.url);
  const origin = url.origin || SITE;
  const r = parseResult(url.searchParams);
  const image = !r ? `${origin}/og-image.png` : r.type === "porra" && !r.code.startsWith("p") ? `${origin}/api/og?porra=${r.code}` : `${origin}/api/og?c=${r.code}`;
  const title = !r ? "Com orientes el teu vot el 29N?"
    : r.type === "porra" ? `La meva porra del 29N ${r.scope === "es" ? "al Congrés" : "a Catalunya"}: ${r.top.n} ${r.top.seats} escons`
    : `${r.mode === "matrix" ? "On em situo de cara al 29N" : "La meva afinitat de cara al 29N"}: ${r.top.f} ${r.top.affinity}%`;
  const description = r && r.type === "porra"
    ? "Fes la teva porra del 29N, per demarcació, per a Catalunya i per al Congrés, a la Brúixola 29N."
    : "Fes el test de la Brúixola 29N i descobreix quin programa electoral s'acosta més a les teves idees.";
  const landing = r && r.type === "porra" ? "/porra" : "/";
  const pageUrl = !r ? `${origin}/` : r.type === "porra" ? `${origin}/porra/${r.code.startsWith("p") ? r.code.slice(1) : r.code}` : `${origin}/r/${r.code}`;
  const html = `<!DOCTYPE html>
<html lang="ca">
<head>
  <meta charset="utf-8">
  <title>${esc(title)} · Brúixola 29N</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Brúixola 29N">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(pageUrl)}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  <link rel="canonical" href="${esc(origin)}/">
  <meta http-equiv="refresh" content="0; url=${landing}">
  <script>location.replace("${landing}");</script>
</head>
<body><a href="${landing}">Fes el test de la Brúixola 29N</a></body>
</html>`;
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" }
  });
}
