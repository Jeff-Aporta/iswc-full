import { readFileSync, writeFileSync } from 'node:fs';
const f = 'D:/VPS/transversales/iswc-full/base/iswc-data-kit-wt-paletas/src/js/components/iswdt/data/data-grid.md';
let t = readFileSync(f, 'utf8');
if (t.includes('## Los colores de la tabla')) { console.log('ya esta'); process.exit(0); }
const ancla = '## Pie y paginaci';
const i = t.indexOf(ancla);
if (i < 0) { console.log('NO ANCLA'); process.exit(1); }
const nuevo = [
  '## Los colores de la tabla',
  '',
  'La tabla no trae colores propios: todo sale de los tokens del kit, para que siga a la paleta y al',
  'modo (claro/oscuro) sin que nadie tenga que tocar el CSS de la app:',
  '',
  '| Donde | Token |',
  '| --- | --- |',
  '| Fondo de la tabla | `--iswc-grid-bg` (el fondo elevado del tema) |',
  '| Encabezado | `--iswc-grid-header-bg` (el fondo suave del tema) |',
  '| Bordes | `--iswc-grid-border` (el borde del tema) |',
  '| Acento (fila seleccionada, foco, insignia) | `--iswc-grid-accent` (la marca) |',
  '| Texto de la insignia (sobre la marca) | `--iswc-on-brand`: blanco o negro segun lo claro que sea la marca |',
  '| Conteo del pie | `--iswc-brand-text`: el color de la marca que SI se lee sobre la superficie |',
  '',
  'Regla: si un texto va **sobre** la marca, usa `--iswc-on-brand`; si va **en** la superficie y quiere',
  'ser de la marca, usa `--iswc-brand-text`. Con eso el texto llega a 4.5:1 en las 25 paletas y en los dos',
  'modos (lo comprueba la prueba de coherencia de paleta y modo del kit).',
  '',
].join('\n');
t = t.slice(0, i) + nuevo + t.slice(i);
writeFileSync(f, t, 'utf8');
console.log('anadido');
