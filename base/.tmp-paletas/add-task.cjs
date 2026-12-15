const fs = require('node:fs');
const f = 'D:/VPS/transversales/iswc-full/base/is-webcomponents-wt-paletas/deno.json';
const cfg = JSON.parse(fs.readFileSync(f, 'utf8'));
cfg.tasks['coherencia'] = 'deno run -A --no-check agents/scripts/coherencia-paleta.mjs';
fs.writeFileSync(f, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
console.log('tarea anadida:', cfg.tasks.coherencia);
