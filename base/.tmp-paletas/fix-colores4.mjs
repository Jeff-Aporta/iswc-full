// One-off fixer (4th round): the last fixed colors of the panel -> theme tokens.
import { readFileSync, writeFileSync } from 'node:fs';

const f = 'D:/VPS/transversales/dsh-agentes-wt-paletas/herramientas/monitor.mjs';
let t = readFileSync(f, 'utf8');
const cambios = [
  // El estado de las tarjetas: los estados del panel (nunca un color fijo).
  ['.consolidado .est{color:#a5b4fc}', '.consolidado .est{color:color-mix(in srgb,var(--iswc-color-brand,var(--iswc-accent)) 55%,var(--txt))}'],
  ['.card.card.nemo,.card.card.termino{border-left-color:#3fb950;background:linear-gradient(90deg,rgba(63,185,80,.08),transparent 40%)}',
    '.card.card.nemo,.card.card.termino{border-left-color:var(--ok);background:linear-gradient(90deg,color-mix(in srgb,var(--ok) 10%,transparent),transparent 40%)}'],
  ['.card.pausa{border-left-color:#d29922}.pausa .est{color:#d29922}', '.card.pausa{border-left-color:var(--run)}.pausa .est{color:var(--run)}'],
  ['.av .barra i{display:block;height:100%;background:#3fb950}', '.av .barra i{display:block;height:100%;background:var(--ok)}'],
];
let n = 0;
for (const [de, a] of cambios) {
  if (!t.includes(de)) { console.log('NO ENCONTRADO:', de.slice(0, 60)); continue; }
  t = t.split(de).join(a);
  n++;
}
writeFileSync(f, t, 'utf8');
console.log(`cambios aplicados: ${n}/${cambios.length}`);
