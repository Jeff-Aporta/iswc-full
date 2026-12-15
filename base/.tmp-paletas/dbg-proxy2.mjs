import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
const req = createRequire(import.meta.url);
let raiz = '';
try { raiz = execSync('npm root -g', { encoding: 'utf8' }).trim(); } catch {}
let pw = null;
for (const p of ['playwright', join(raiz, 'playwright'), join(raiz, '@playwright/mcp/node_modules/playwright')]) {
  try { pw = req(p); break; } catch {}
}
if (!pw) { console.log('sin playwright'); process.exit(0); }
const proxy = String(process.env.HTTPS_PROXY || process.env.https_proxy || '').trim();
const o = {};
if (proxy) o.args = ['--proxy-server=' + proxy, '--proxy-bypass-list=<-loopback>'];
const b = await pw.chromium.launch(o);
const pg = await (await b.newContext()).newPage();
const errs = [];
pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
pg.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
pg.on('requestfailed', (r) => errs.push('requestfailed: ' + r.url().slice(0, 120) + ' :: ' + (r.failure()?.errorText ?? '')));
await pg.goto('http://127.0.0.1:4399/', { waitUntil: 'load' });
await pg.waitForTimeout(15000);
const info = await pg.evaluate(() => ({
  palette: !!customElements.get('iswc-palette-selector'),
  theme: !!customElements.get('iswc-theme-toggle'),
}));
console.log('proxy:', proxy || '(ninguno)');
console.log('info:', JSON.stringify(info));
console.log('errores:', JSON.stringify(errs.slice(0, 8), null, 1));
await b.close();

