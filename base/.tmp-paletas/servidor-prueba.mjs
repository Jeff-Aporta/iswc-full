// Servidor estatico minimo para probar la herramienta de coherencia (puerto libre, nunca el 4399).
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const KIT = 'D:/VPS/transversales/iswc-full/base/is-webcomponents-wt-paletas/dist/cdn';
const HTML = 'D:/VPS/transversales/iswc-full/base/.tmp-paletas/prueba-coherencia.html';
const PUERTO = Number(process.env.PUERTO ?? 4397);

const tipos = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript' };

createServer((req, res) => {
  const url = (req.url ?? '/').split('?')[0];
  const archivo = url === '/' || url === '/index.html' ? HTML : join(KIT, url);
  if (!existsSync(archivo)) { res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'content-type': tipos[extname(archivo)] ?? 'application/octet-stream' });
  res.end(readFileSync(archivo));
}).listen(PUERTO, '127.0.0.1', () => console.log(`prueba en http://127.0.0.1:${PUERTO}/`));
