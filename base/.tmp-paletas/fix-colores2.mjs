// One-off fixer (2nd round): the panel's remaining fixed colors -> theme tokens.
import { readFileSync, writeFileSync } from 'node:fs';

const f = 'D:/VPS/transversales/dsh-agentes-wt-paletas/herramientas/monitor.mjs';
let t = readFileSync(f, 'utf8');
const antes = t.length;
const cambios = [
  // El papel lo define el KIT (tokens por modo): el panel solo fija lo suyo.
  [':root{--iswc-paper-scheme:dark;--iswc-paper-bg:#0f1115;--iswc-paper-bg-soft:#171a21;--iswc-paper-bg-elev:#1c2128;--iswc-paper-border:#262b36;--iswc-paper-border-soft:#1f242b;--iswc-paper-text:#e6e8ee;--iswc-paper-text-soft:#9aa3b2;--iswc-paper-text-dim:#7a8390;--iswc-paper-shadow:0 .5em 1.5em rgba(0,0,0,.55);--iswc-paper-control-bg:var(--vacio);--iswc-paper-code-bg:var(--sup2)}',
    '/* El PAPEL lo define el kit (sus tokens ya cambian con el modo y la paleta): el panel solo fija lo suyo. */\n:root{--iswc-paper-control-bg:var(--vacio);--iswc-paper-code-bg:var(--sup2)}'],
  // Aviso de pausa: el color de estado del panel.
  ['.avisoPausa{display:inline-flex;align-items:center;gap:.4em;padding:.2em .8em;border-radius:999em;border:1px solid #d29922;color:#d29922;background:rgba(210,153,34,.12);',
    '.avisoPausa{display:inline-flex;align-items:center;gap:.4em;padding:.2em .8em;border-radius:999em;border:1px solid var(--run);color:var(--run);background:color-mix(in srgb,var(--run) 12%,var(--sup2));'],
  // Marca de seccion: la marca de la paleta.
  ['.secbit{margin:1em 0;border:1px solid var(--borde);border-left:4px solid deepskyblue;', '.secbit{margin:1em 0;border:1px solid var(--borde);border-left:4px solid var(--iswc-accent);'],
  // Avisos del vigilante: los estados del panel.
  ['.admVig .ch-res{border-left:3px solid #d29922}', '.admVig .ch-res{border-left:3px solid var(--run)}'],
  ['.vigBarra iswc-progress-bar[color=warning]{--iswc-progress-bar-color:#d29922}', '.vigBarra iswc-progress-bar[color=warning]{--iswc-progress-bar-color:var(--run)}'],
  ['.vigBarra iswc-progress-bar[color=danger]{--iswc-progress-bar-color:#f85149}', '.vigBarra iswc-progress-bar[color=danger]{--iswc-progress-bar-color:var(--mal)}'],
  // Barras de cuota: los estados del panel (alto, medio, bajo).
  ["(u>=90?'#f85149':u>=60?'#d29922':'#3fb950')", "(u>=90?'var(--mal)':u>=60?'var(--run)':'var(--ok)')"],
  // Barras de 30 dias: el color de graficas del kit (sigue la paleta).
  ["background:#3fb950\"></div>", "background:var(--iswc-chart-2)\"></div>"],
  // El SVG del ritmo: las ventanas cerradas con el color de graficas del kit.
  ["fill=\"'+(i===n-1?'var(--iswc-accent)':'#3fb950')+'\"", "fill=\"'+(i===n-1?'var(--iswc-accent)':'var(--iswc-chart-2)')+'\""] ,
  // Etiquetas de mantenimiento y ocioso: los estados del panel.
  ["'<span style=\"color:#d29922\" title=\"", "'<span style=\"color:var(--run)\" title=\""],
  ["'<span style=\"color:#f85149\" title=\"", "'<span style=\"color:var(--mal)\" title=\""],
];
let n = 0;
for (const [de, a] of cambios) {
  if (!t.includes(de)) { console.log('NO ENCONTRADO:', de.slice(0, 70)); continue; }
  t = t.split(de).join(a);
  n++;
}
writeFileSync(f, t, 'utf8');
console.log(`cambios aplicados: ${n}/${cambios.length} · ${antes} -> ${t.length} bytes`);
