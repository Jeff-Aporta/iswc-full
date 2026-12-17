// @contexto INDICE.md · agents/scripts/README.md
/**
 * preparar-e5.mjs — deja el ENTORNO listo para el juez semantico (embeddings e5, local y gratis).
 *
 *   deno run -A agents/scripts/preparar-e5.mjs --repo D:/VPS/transversales/iswc-full/base/is-webcomponents --descargar --probar
 *
 * Que hace, en orden:
 *   1. Localiza el modelo con la MISMA regla que el core (src/vendor-distributions/shared/testing/semantica.ts):
 *      TEST_E5_MODEL_DIR o ~/.cache/huggingface/hub/models--Xenova--multilingual-e5-base/snapshots/<sub>/.
 *      Si el destino no existe (la cache suele ser una UNION a otro disco y el destino no estaba creado), lo crea.
 *   2. Si el modelo NO esta, con --descargar lo baja de huggingface.co (HTTP plano, con reintentos porque el
 *      DNS de esta maquina flojea) al subdirectorio 'main'.
 *   3. sharp: el import tiene que traer el binario nativo (format.heif). Deno no corre los scripts de npm,
 *      asi que se pide con 'deno install --allow-scripts=npm:sharp'. El aviso real era
 *      'Cannot read properties of undefined (reading output)' en sharp/lib/utility.js.
 *   4. La junction '@img' de @huggingface/transformers: en Windows el binario de sharp vive en el paquete de
 *      plataforma y transformers no lo ve; la junction lo arregla.
 *   5. Con --probar carga el modelo y saca un embedding (768 dims) para confirmar que el juez puede correr.
 *
 * Por que existe: el rojo del gate 'semantica: S1-S5 calibracion del verificador e5 local' no era del codigo,
 * era del ENTORNO (faltaba el modelo y el binario de sharp). Se arreglo a mano; esto lo automatiza para
 * que la proxima maquina no tenga que repetirlo (regla de la casa: lo repetible se vuelve script).
 *
 * Codigo de salida: 0 si el entorno queda listo; 1 si algo falla. Con --ayuda imprime el uso y sale con 0.
 */
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i === -1 ? d : (args[i + 1] ?? d); };
const flag = (n) => args.includes('--' + n);

const MODELO = 'Xenova/multilingual-e5-base';
const FICHEROS = [
  'config.json',
  'tokenizer.json',
  'tokenizer_config.json',
  'special_tokens_map.json',
  'onnx/model_quantized.onnx',
];

/** La carpeta donde el core busca el modelo (misma regla que semantica.ts). */
function destinoModelo() {
  const directa = process.env.TEST_E5_MODEL_DIR;
  if (directa && directa.trim()) return resolve(directa.trim());
  return join(homedir(), '.cache', 'huggingface', 'hub', 'models--Xenova--multilingual-e5-base', 'snapshots');
}

/** El subdirectorio concreto que tiene config.json (el 'hash-dir' que usa tf.pipeline). */
function subConModelo(snapshots) {
  if (!existsSync(snapshots)) return null;
  for (const sub of readdirSync(snapshots)) {
    if (existsSync(join(snapshots, sub, 'config.json'))) return join(snapshots, sub);
  }
  return null;
}

/** Baja un fichero de huggingface.co con reintentos (el DNS de esta maquina flojea: ENOTFOUND). */
async function bajar(url, destino, intentos = 5) {
  for (let i = 1; i <= intentos; i++) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const datos = new Uint8Array(await res.arrayBuffer());
      mkdirSync(dirname(destino), { recursive: true });
      await Deno.writeFile(destino, datos);
      return datos.length;
    } catch (err) {
      if (i === intentos) throw err;
      console.log('  · reintento ' + i + '/' + intentos + ' (' + (err?.message ?? err) + ')');
      await new Promise((r) => setTimeout(r, 3000 * i));
    }
  }
  return 0;
}

/** El entorno como objeto plano (Deno.env no se puede serializar tal cual). */
function entornoPlano(extra) {
  const base = Deno.env.toObject();
  return extra ? { ...base, ...extra } : base;
}

/** Ejecuta un comando y devuelve codigo + salida. */
async function correr(cmd, cmdArgs, cwd, extra) {
  const p = new Deno.Command(cmd, { args: cmdArgs, cwd, stdout: 'piped', stderr: 'piped', env: entornoPlano(extra) });
  const salida = await p.output();
  return {
    codigo: salida.code,
    texto: new TextDecoder().decode(salida.stdout),
    error: new TextDecoder().decode(salida.stderr),
  };
}

if (flag('ayuda')) {
  console.log('uso: deno run -A agents/scripts/preparar-e5.mjs [--repo <ruta del core>] [--descargar] [--probar] [--ayuda]');
  console.log('  --descargar  baja el modelo si no esta en la cache');
  console.log('  --probar     carga el modelo y saca un embedding (768 dims)');
  Deno.exit(0);
}

const repo = resolve(arg('repo', 'D:/VPS/transversales/iswc-full/base/is-webcomponents'));
const snapshots = destinoModelo();

console.log('· modelo: ' + MODELO);
console.log('· destino: ' + snapshots);

let sub = subConModelo(snapshots);
if (!sub) {
  console.log('· no esta en la cache');
  if (!flag('descargar')) {
    console.log('  (usa --descargar para bajarlo)');
    Deno.exit(1);
  }
  mkdirSync(snapshots, { recursive: true });
  sub = join(snapshots, 'main');
  mkdirSync(join(sub, 'onnx'), { recursive: true });
  for (const f of FICHEROS) {
    const destino = join(sub, ...f.split('/'));
    if (existsSync(destino) && statSync(destino).size > 0) { console.log('  ya esta: ' + f); continue; }
    const url = 'https://huggingface.co/' + MODELO + '/resolve/main/' + f;
    const bytes = await bajar(url, destino);
    console.log('  bajada: ' + f + ' (' + Math.round(bytes / 1024) + ' KB)');
  }
} else {
  console.log('· ya esta en la cache: ' + sub);
}

// sharp: el binario nativo. Se prueba de verdad (format.heif) en vez de mirar el disco.
const pruebaSharp = "const s = await import('npm:sharp'); console.log(typeof s.default.format.heif);";
const sharpFunciona = async () => {
  const r = await correr('deno', ['eval', '--node-modules-dir=auto', '--allow-all', pruebaSharp], repo);
  return r.codigo === 0 && r.texto.includes('object');
};
if (!(await sharpFunciona())) {
  console.log('· sharp sin binario nativo: se instala');
  const r = await correr('deno', ['install', '--allow-scripts=npm:sharp', '--node-modules-dir=auto'], repo);
  console.log('  deno install: ' + (r.codigo === 0 ? 'ok' : 'salida ' + r.codigo));
  console.log('  sharp: ' + ((await sharpFunciona()) ? 'ok' : 'SIGUE SIN BINARIO'));
} else {
  console.log('· sharp con binario nativo: ok');
}

// La junction '@img' de @huggingface/transformers: sin ella, sharp no encuentra el binario.
const denoDir = join(repo, 'node_modules', '.deno');
const dirTr = existsSync(denoDir) ? readdirSync(denoDir).find((d) => d.startsWith('@huggingface+transformers@')) : null;
if (!dirTr) {
  console.log('· no hay @huggingface/transformers en ' + repo + ' (se instala con deno install)');
} else {
  const destino = join(denoDir, dirTr, 'node_modules', '@img');
  if (existsSync(destino)) {
    console.log('· junction @img: ya existe');
  } else {
    const origen = readdirSync(denoDir).find((d) => d.startsWith('@img+sharp-win32-x64@'));
    if (!origen) {
      console.log('· no se puede enlazar @img: falta el paquete de plataforma de sharp');
    } else {
      const fuente = join(denoDir, origen, 'node_modules', '@img');
      mkdirSync(join(denoDir, dirTr, 'node_modules'), { recursive: true });
      const r = await correr('cmd', ['/c', 'mklink', '/J', destino, fuente], repo);
      console.log('· junction @img: ' + (r.codigo === 0 ? 'creada' : 'fallo (' + r.error.trim() + ')'));
    }
  }
}

if (flag('probar')) {
  console.log('· probando el modelo...');
  const codigo = [
    "const t = await import('npm:@huggingface/transformers');",
    't.env.allowRemoteModels = false;',
    't.env.localModelPath = ' + JSON.stringify(dirname(sub)) + ';',
    "const p = await t.pipeline('feature-extraction', " + JSON.stringify(basename(sub)) + ", { dtype: 'q8' });",
    "const e = await p(['hola']);",
    "console.log('dims=' + e.dims[e.dims.length - 1]);",
  ].join(' ');
  const r = await correr('deno', ['eval', '--node-modules-dir=auto', '--allow-all', codigo], repo, { TEST_E5_MODEL_DIR: sub });
  console.log('  ' + (r.texto.trim() || '(sin salida)'));
  if (r.error.trim()) console.log('  stderr: ' + r.error.trim().split('\n').slice(-3).join(' | '));
  if (r.codigo !== 0) Deno.exit(r.codigo);
}

console.log('· entorno listo');
