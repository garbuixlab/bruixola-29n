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
