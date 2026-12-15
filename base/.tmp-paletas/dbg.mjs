import { readFileSync } from 'node:fs';
const f = 'D:/VPS/transversales/iswc-full/base/is-webcomponents-wt-paletas/agents/tests/gobernanza/coherencia-paleta.test.ts';
const t = readFileSync(f, 'utf8');
const i = t.indexOf('es un fallo de (d)');
console.log('i=', i);
console.log(JSON.stringify(t.slice(i - 120, i + 30)));
