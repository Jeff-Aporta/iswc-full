// One-off fixer (3rd round): the last fixed colors of the panel -> theme tokens.
import { readFileSync, writeFileSync } from 'node:fs';

const f = 'D:/VPS/transversales/dsh-agentes-wt-paletas/herramientas/monitor.mjs';
let t = readFileSync(f, 'utf8');
const cambios = [
  // La etiqueta del progress-bar: el texto suave del tema.
  ['.vigBarra iswc-progress-bar::part(label){color:#9aa3b2;line-height:1.35}', '.vigBarra iswc-progress-bar::part(label){color:var(--sua);line-height:1.35}'],
  // Los consolidados: la marca de la paleta (con el panel como fondo).
  ["kp(cnt.consolidado,'consolidados','','#a5b4fc')", "kp(cnt.consolidado,'consolidados','','color-mix(in srgb,var(--iswc-color-brand,var(--iswc-accent)) 55%,var(--txt))')"],
];
let n = 0;
for (const [de, a] of cambios) {
  if (!t.includes(de)) { console.log('NO ENCONTRADO:', de.slice(0, 60)); continue; }
  t = t.split(de).join(a);
  n++;
}
writeFileSync(f, t, 'utf8');
console.log(`cambios aplicados: ${n}/${cambios.length}`);
