// @contexto INDICE.md · agents/scripts/README.md
/**
 * serve.mjs — el servidor estatico que necesita la medicion del arranque.
 *
 *   deno run -A agents/scripts/service/serve.mjs --root D:/VPS/transversales --port 5510
 *
 * Que hace: sirve la raiz como estatico (sin cache) bajo el prefijo '/transversales',
 * de modo que la pagina se pide como http://127.0.0.1:5510/transversales/<repo>/...
 *
 * Por que existe: medir el arranque en frio necesita servir el repo por HTTP. Sin este
 * script la medicion depende de un servidor que nadie sabe quien levanto ni con que raiz.
 *
 * Codigo de salida: 0 al terminar (Ctrl+C). Con --help imprime el uso y sale con 0.
 */
import { existsSync, statSync } from 'node:fs';
import { extname, isAbsolute, join, relative, resolve } from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i === -1 ? d : (args[i + 1] ?? d); };
const flag = (n) => args.includes('--' + n);

const ROOT = resolve(arg('root', 'D:/VPS/transversales'));
const PORT = Number(arg('port', '5510'));
const PREFIX = '/' + String(arg('prefix', 'transversales')).replace(/^\/+/, '');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

/** El fichero que se sirve para una ruta de la URL (null si no hay nada que servir). */
function resolver(ruta) {
  const limpia = decodeURIComponent(ruta.split('?')[0]);
  const relativa = limpia.startsWith(PREFIX) ? limpia.slice(PREFIX.length) : limpia;
  const destino = resolve(join(ROOT, relativa));
  const dentro = relative(ROOT, destino);
  if (dentro.startsWith('..') || isAbsolute(dentro)) return null;
  if (!existsSync(destino)) return null;
  if (statSync(destino).isDirectory()) {
    const indice = join(destino, 'index.html');
    return existsSync(indice) ? indice : null;
  }
  return destino;
}

if (flag('help')) {
  console.log('uso: deno run -A agents/scripts/service/serve.mjs [--root D:/VPS/transversales] [--port 5510] [--prefix transversales]');
} else {
  Deno.serve(
    { port: PORT, onListen: ({ port }) => console.log('sirviendo ' + ROOT + ' en http://127.0.0.1:' + port + PREFIX + '/') },
    async (req) => {
      const destino = resolver(new URL(req.url).pathname);
      if (!destino) return new Response('no encontrado', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      const cuerpo = await Deno.readFile(destino);
      const tipo = TYPES[extname(destino).toLowerCase()] ?? 'application/octet-stream';
      return new Response(cuerpo, { headers: { 'content-type': tipo, 'cache-control': 'no-store' } });
    },
  );
}
