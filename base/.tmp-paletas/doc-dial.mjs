import { readFileSync, writeFileSync } from 'node:fs';
const f = 'D:/VPS/transversales/iswc-full/base/iswc-ui-kit-wt-paletas/src/js/components/iswu/forms/time-range-dial.md';
let t = readFileSync(f, 'utf8');
if (t.includes('## El globo y el tema')) { console.log('ya esta'); process.exit(0); }
const ancla = 'Tooltip con la hora de la manija al pasar, enfocar o arrastrar';
const i = t.indexOf(ancla);
if (i < 0) { console.log('NO ANCLA'); process.exit(1); }
const fin = t.indexOf('\n', i) + 1;
const nuevo = [
  '',
  '## El globo y el tema',
  'El globo de la manija va **invertido respecto al tema** (como el del `<iswc-tooltip>`): el fondo es',
  '`--iswc-tooltip-bg` (que cae en `--iswc-text`) y el texto es `--iswc-tooltip-fg` (que cae en',
  '`--iswc-bg-elev`). Asi el globo se lee igual en oscuro y en claro y con cualquier paleta: nunca se',
  'queda un recuadro oscuro fijo en modo claro. Si el consumidor quiere otro globo, sobreescribe',
  '`--iswc-tooltip-bg` y `--iswc-tooltip-fg` (no pongas un color fijo).',
  '',
].join('\n');
t = t.slice(0, fin) + nuevo + t.slice(fin);
writeFileSync(f, t, 'utf8');
console.log('anadido');
