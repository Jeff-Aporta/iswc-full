import { readFileSync, writeFileSync } from 'node:fs';
const f = 'D:/VPS/transversales/iswc-full/base/is-webcomponents-wt-paletas/agents/tests/gobernanza/coherencia-paleta.test.ts';
let t = readFileSync(f, 'utf8');
if (t.includes('un color SEMANTICO del kit')) { console.log('ya esta'); process.exit(0); }
const i = t.indexOf('es un fallo de (d)');
if (i < 0) { console.log('NO ANCLA'); process.exit(1); }
const ini = t.lastIndexOf('test(', i);
const nuevo = [
  "test('gobernanza/coherencia-paleta: un color SEMANTICO del kit (exito, aviso) no es un color fijo ajeno', () => {",
  '  // El verde de «terminado» es verde en oscuro y en claro: es del tema, no un color fijo.',
  "  const informe = {",
  "    paletas: ['delfin'],",
  "    modos: ['dark', 'light'],",
  '    combinaciones: [',
  "      combinacion('delfin', 'dark', 'rgb(0, 128, 255)', [",
  "        superficie('.estado', 'rgb(64, 192, 87)', 'rgb(255, 255, 255)'),",
  "        superficie('.fondo', 'rgb(10, 10, 10)', 'rgb(250, 250, 250)'),",
  "      ], ['rgb(64, 192, 87)']),",
  "      combinacion('delfin', 'light', 'rgb(0, 128, 255)', [",
  "        superficie('.estado', 'rgb(64, 192, 87)', 'rgb(255, 255, 255)'),",
  "        superficie('.fondo', 'rgb(250, 250, 250)', 'rgb(20, 20, 20)'),",
  "      ], ['rgb(64, 192, 87)']),",
  '    ],',
  '  };',
  '  const r = evaluar(informe);',
  "  const a = r.fallos.find((f) => f.regla === 'a' && f.selector === '.estado');",
  "  assert.equal(a, undefined, 'el color semantico no falla en (a)');",
  "  const b = r.fallos.find((f) => f.regla === 'b' && f.selector === '.estado');",
  "  assert.equal(b, undefined, 'el color semantico no falla en (b)');",
  '});',
  '',
  '',
].join('\r\n');
t = t.slice(0, ini) + nuevo + t.slice(ini);
writeFileSync(f, t, 'utf8');
console.log('insertado en', ini);
