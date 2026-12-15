// One-off fixer: substitutes the panel's fixed colors for the kit's theme tokens.
import { readFileSync, writeFileSync } from 'node:fs';

const f = 'D:/VPS/transversales/dsh-agentes-wt-paletas/herramientas/monitor.mjs';
let t = readFileSync(f, 'utf8');
const antes = t.length;
const cambios = [
  // Borders of the panels/cards: the theme's border token.
  ['.chat{min-height:80vh;max-height:80vh;overflow-y:auto;background:var(--sup2);border:1px solid #30363d;', '.chat{min-height:80vh;max-height:80vh;overflow-y:auto;background:var(--sup2);border:1px solid var(--borde);'],
  ['.tempo .tc{background:var(--sup2);border:1px solid #30363d;', '.tempo .tc{background:var(--sup2);border:1px solid var(--borde);'],
  ['.admHandoff pre{white-space:pre-wrap;word-break:break-word;background:var(--sup2);border:1px solid #30363d;', '.admHandoff pre{white-space:pre-wrap;word-break:break-word;background:var(--sup2);border:1px solid var(--borde);'],
  ['.vigBarra{margin:0 0 .5em;padding:.45em .6em;background:var(--sup2);border:1px solid #30363d;', '.vigBarra{margin:0 0 .5em;padding:.45em .6em;background:var(--sup2);border:1px solid var(--borde);'],
  ['.admChat{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:.5em;background:var(--sup2);border:1px solid #30363d;', '.admChat{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:.5em;background:var(--sup2);border:1px solid var(--borde);'],
  // Chat bubbles: the brand color mixed with the surface (they follow the palette AND the mode).
  ['.ch-msg.ent{align-self:flex-start;background:#2d1f0f;border:1px solid #6e4a1f;', '.ch-msg.ent{align-self:flex-start;background:color-mix(in srgb,var(--iswc-color-brand,var(--iswc-accent)) 16%,var(--sup2));border:1px solid color-mix(in srgb,var(--iswc-color-brand,var(--iswc-accent)) 45%,var(--borde));'],
  ['.ch-msg.sal{align-self:flex-end;background:#0f2a4a;border:1px solid #1f4f8a;', '.ch-msg.sal{align-self:flex-end;background:color-mix(in srgb,var(--txt) 9%,var(--sup2));border:1px solid var(--borde);'],
  ['.ch-res{align-self:stretch;background:var(--sup2);border:1px dashed #3d444d;', '.ch-res{align-self:stretch;background:var(--sup2);border:1px dashed var(--borde);'],
  // Semantic states: the tokens of the panel (they no longer carry a literal color).
  ['.cm.error{border-color:#f85149}.cm.error::before{background:#f85149}', '.cm.error{border-color:var(--mal)}.cm.error::before{background:var(--mal)}'],
  ['.susp .sn.off{color:#f85149}.susp .sn.forz{color:#d29922}', '.susp .sn.off{color:var(--mal)}.susp .sn.forz{color:var(--run)}'],
  ['.card.consolidado{border-left-color:#a5b4fc;opacity:.7}', '.card.consolidado{border-left-color:color-mix(in srgb,var(--iswc-color-brand,var(--iswc-accent)) 55%,var(--txt));opacity:.7}'],
  ['box-shadow:0 0 0 1px rgba(0,0,0,.5)}.marca::after', 'box-shadow:0 0 0 1px color-mix(in srgb,var(--txt) 45%,transparent)}.marca::after'],
  // Inline banners: the surface of the panel tinted with the semantic color.
  ['style="background:#5a1d1d;color:#ffd7d7;border:1px solid #f85149;border-radius:8px;', 'style="background:color-mix(in srgb,var(--mal) 16%,var(--sup2));color:var(--txt);border:1px solid var(--mal);border-radius:8px;'],
  ['style="margin:0 0 1em;padding:.7em .9em;border:1px solid var(--borde);border-radius:10px;display:none;background:#5a1d1d;color:#fff"', 'style="margin:0 0 1em;padding:.7em .9em;border:1px solid var(--borde);border-radius:10px;display:none;background:color-mix(in srgb,var(--mal) 16%,var(--sup2));color:var(--txt)"'],
  // The levels of the quota bar: the semantic color mixed with the surface.
  ["const nivel=(v)=>!v?'var(--vacio)':v<hmax*.25?'#5c2a35':v<hmax*.5?'#8c2f45':v<hmax*.75?'#c43a5a':'#ff4d6d';",
    "const nivel=(v)=>!v?'var(--vacio)':v<hmax*.25?'color-mix(in srgb,var(--mal) 35%,var(--sup2))':v<hmax*.5?'color-mix(in srgb,var(--mal) 60%,var(--sup2))':v<hmax*.75?'color-mix(in srgb,var(--mal) 80%,var(--sup2))':'var(--mal)';"],
  // The series of the graph: the kit's chart tokens (they follow the palette).
  ["const COL={}; const pal=['var(--iswc-accent)','#f0883e','#3fb950','#d2a8ff'];",
    "const COL={}; const pal=['var(--iswc-chart-1)','var(--iswc-chart-2)','var(--iswc-chart-3)','var(--iswc-chart-4)'];"],
  // The runtime banners.
  ["r.style.background='#5a1d1d';", "r.style.background='color-mix(in srgb,var(--mal) 16%,var(--sup2))';"],
  ["r.style.background='#3a3a1d';", "r.style.background='color-mix(in srgb,var(--run) 16%,var(--sup2))';"],
  ["r.style.background='#1d3a2a';", "r.style.background='color-mix(in srgb,var(--ok) 16%,var(--sup2))';"],
  ["kp(cnt.pausa,'en pausa','Encargos pausados (conservan su sesión)','#d29922')", "kp(cnt.pausa,'en pausa','Encargos pausados (conservan su sesión)','var(--run)')"],
];
let n = 0;
for (const [de, a] of cambios) {
  if (!t.includes(de)) { console.log('NO ENCONTRADO:', de.slice(0, 70)); continue; }
  t = t.split(de).join(a);
  n++;
}
writeFileSync(f, t, 'utf8');
console.log(`cambios aplicados: ${n}/${cambios.length} · ${antes} -> ${t.length} bytes`);
