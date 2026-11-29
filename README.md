# Brúixola 29N

Brúixola electoral i cercador de programes electorals per a les eleccions generals del 29 de novembre de 2026 a Catalunya.

Web estàtica (`index.html`), sense compilació. Inclou:

- `vendor/matter.min.js`: Matter.js 0.20.0 (MIT), per a la caiguda amb gravetat de les targetes de la portada.
- `api/`: dues funcions de Vercel per compartir el resultat. `/r?…` és l'enllaç que es publica a les xarxes, i `/api/og?…` genera la imatge de vista prèvia amb el resultat (`@vercel/og`; fonts Instrument Serif i Inter en `api/_fonts`, llicència OFL).

## Publicació

- Hostatge: Vercel, amb domini `bruixola29n.garbuix.site`.
- Analítiques: Vercel Web Analytics, sense cookies.

## Fonts i informació

- Les dades són les propostes dels programes oficials. Cada proposta enllaça a la pàgina del PDF oficial.
- Eina informativa independent. No fa recomanació de vot.

Un projecte de Garbuix amb la col·laboració de Sergio Alonso.

## 29N en directe (porra i resultats) — en curs

Secció nova de la Brúixola (pestanya «29N en directe», i botó «Fes la teva porra del 29N» a la portada).

- **Porra:** per demarcació (Barcelona 32, Tarragona 6, Girona 6, Lleida 4); Catalunya és la suma de les quatre i també compta al Congrés, on es reparteixen els 302 escons de la resta d'Espanya. No es desa enlloc.
- **Gràfic:** mapa de Catalunya i d'Espanya en punts, i hemicicles amb la majoria (176) i blocs esquerra · frontissa i altres · dreta (agrupació orientativa).
- **Compartir:** imatge 1:1 / 9:16 i enllaç curt `/r/p…` amb vista prèvia (`api/r.js`, `api/og.js`).
- **Pendent — resultats en temps real:** `api/resultats.js` llegeix la font de la variable de Vercel `FONT_RESULTATS_URL`; cal completar `parseFont` a `api/_resultats-font.js` amb el format real de la font oficial (encara no verificada). Sense font, la web mostra «Esperant les dades oficials» i no ensenya cap xifra.
- **Pendent — llista de partits del Congrés:** és una llista base (Congrés actual + «Altres»); cal revisar-la amb les candidatures oficials. Es defineix a `PORRA_PARTY` / `ES_ORDER` (`index.html`) i a `api/_shared.js`.
- **Proves en local:** amb un servidor que imiti les rutes de `vercel.json`, `?simulacio=1` a localhost carrega dades de prova des de `dev/simulacio.js` (fitxer no versionat).
