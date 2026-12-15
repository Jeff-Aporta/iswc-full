const fs = require('node:fs');
const f = 'D:/VPS/transversales/iswc-full/base/is-webcomponents-wt-paletas/agents/runbooks/README.md';
let t = fs.readFileSync(f, 'utf8');
const fila = '| [[coherencia-paleta-y-modo|coherencia-paleta-y-modo.md]] | Comprobar que una app ISWC (o el panel 4399) mantiene la **coherencia de paleta y modo**: recorrer las 25 paletas \u00d7 (dark, light) en Edge headless y detectar las superficies que quedan con un color fijo ajeno al tema, el texto con menos de 4.5:1 de contraste y la marca que no sigue a la paleta. Deja el informe (selector, color, paleta y modo de cada fallo) y las capturas. | `deno task coherencia --url=<url>` |\n';
const ancla = '## Reglas de todos los runbooks';
if (!t.includes('coherencia-paleta-y-modo')) {
  t = t.replace(ancla, fila + ancla);
  fs.writeFileSync(f, t, 'utf8');
  console.log('fila anadida');
} else console.log('ya estaba');
