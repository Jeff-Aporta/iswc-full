import { readFileSync, writeFileSync } from 'node:fs';
const raiz = 'D:/VPS/transversales/iswc-full/base/iswc-data-kit-wt-paletas';
const UIKIT_SHA = '9b0249106b36f4e685aecfe3e7e8a680f99468ba';
const UIKIT = `https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-ui-kit@${UIKIT_SHA}/dist/cdn/`;

// 1) deno.json: el alias para que Deno resuelva los imports de la LIB hermana.
const d = JSON.parse(readFileSync(`${raiz}/deno.json`, 'utf8'));
d.imports['@jeff-aporta/iswc-ui-kit/'] = UIKIT;
writeFileSync(`${raiz}/deno.json`, JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('deno.json: alias anadido');

// 2) build.ts: el alias externo (el build lo deja como URL del CDN de la LIB hermana).
const b = `${raiz}/src/utils/build.ts`;
let t = readFileSync(b, 'utf8');
const ancla = 'const opts = {';
if (!t.includes("'@jeff-aporta/iswc-ui-kit/':")) {
  t = t.replace(ancla, `const UIKIT_CDN = '${UIKIT}';
${ancla}
  // Los componentes que son de la LIB de interfaz (iswc-ui-kit) se piden a su CDN: el nucleo ya no los publica.
  aliases: { '@jeff-aporta/iswc-ui-kit/': UIKIT_CDN },`);
  writeFileSync(b, t, 'utf8');
  console.log('build.ts: alias anadido');
} else console.log('build.ts: ya estaba');
