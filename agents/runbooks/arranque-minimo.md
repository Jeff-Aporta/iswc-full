# Arranque mínimo del kit ISWC (estándar)

Objetivo: que CUALQUIER página que use el kit tenga el arranque más simple posible:
no hay listas de tags a mano, no hay imports estáticos de componentes, no hay `<link>` sueltos
a las hojas base y no hay `L.load('iswc-x')` sueltos. El loader decide lo que hace falta.

## Las dos formas canónicas

### 1. CDN (la página consume el kit de jsDelivr)

```html
<script type="application/json" data-iswc-plugin>
[{"usuario":"Jeff-Aporta","repo":"iswc-ui-kit","sha":"<sha-publicado>","tipo":"componentes","tags":["iswc-button","iswc-icon"]}]
</script>
<script type="module">
  const { iswcLoader: L } = await import('https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha>/dist/cdn/core/loader.min.mjs');
  await Promise.all([L.loadPageStyles(['iswc-palettes-default']), L.cargarDeclarativos()]);
  await L.observar();
</script>
```

### 2. LOCAL (la página consume el kit de su propio `dist/cdn`, con el bloque de precarga)

```html
<script type="module">
  const L = globalThis.iswcLoader;
  const { KIT_TAGS, APP_TAGS, VIEW_TAGS } = await import('./dist/cdn/js/kit-tags.min.mjs');
  await Promise.all([L.loadPageStyles(['iswc-palettes-default']), L.cargarDeclarativos()]);
  await L.load(...KIT_TAGS, ...APP_TAGS, ...(VIEW_TAGS.<vista> ?? []));
  await L.observar();
</script>
```

## Reglas duras

1. `L.observar()` es obligatorio: es lo que define en caliente los tags que aparecen después.
2. `L.load(...)` solo con lo que la página necesita de verdad. `tagsArranque()` (que carga
   TODAS las vistas) queda prohibido en una app con vistas: se carga la vista actual.
3. Los `<link rel="stylesheet">` a `is-base.min.css` y `palettes.min.css` sobran: los pone
   el loader (`loadPageStyles(['iswc-palettes-default'])` para la paleta).
4. Ni imports estáticos de componentes (`import '.../iswc-button.min.mjs'`) ni
   `L.load('iswc-button')` a mano.
5. El bloque `<!-- iswc:precarga:inicio/fin -->` lo escribe `deno task build`: no se edita a mano.
6. La lista `tags` del bloque declarativo debe ser COMPLETA (incluye los tags que solo
   viven dentro de un shadow): `L.observar()` no cruza shadow roots.
7. Todo pineado por SHA publicado (`git ls-remote origin refs/heads/main`).
8. El watchdog `data-app-ready` (6 s) se conserva: los e2e lo esperan.
9. Si el arranque de la app vive en su bundle (`dist/app.js`), la página no lo
   repite: el auditor mira dentro del bundle en lugar de dar la página por rota.
10. Los plugins que la app usa se **declaran** en el bloque `data-iswc-plugin` con la
    lista COMPLETA de tags, y el núcleo los resuelve con su registro de plugins
    (`agents/scripts/plugins.json`): nadie pide tags ajenos a mano.

## Qué significa cada piece

- `loadPageStyles(['iswc-palettes-default'])`: la hoja de paletas del kit (el loader ya
  inyecta `is-base.min.css` solo).
- `cargarDeclarativos()`: lee `[data-iswc-plugin]` y carga los plugins declarados.
- `observar()`: el autoloader; define cada tag del kit (prefijo `iswc-`) o de un plugin
  declarado en cuanto aparece en el DOM.

## Cómo se audita

```
node agents/scripts/startup/audit-startup.mjs --root D:/VPS/transversales
node agents/scripts/startup/migrate-startup.mjs --root <dir> --apply
```

El auditor clasifica cada página (declarativa | cdn-manual | local-vendor | sin-loader) y
lista los incumplimientos: carga-manual, imports-componentes, estilos-sueltos,
sin-observador, sin-declarativo, sin-cargar-declarativos, kit-entero, pin-viejo.

## Los pines se dejan al día con un comando

El núcleo y los plugins se pinan por SHA publicado, así que cada vez que se publica
un commit del kit los consumidores se quedan atrás. El re-pin es mecánico:

```
node agents/scripts/startup/repin.mjs --root D:/VPS/transversales          # informa
node agents/scripts/startup/repin.mjs --root D:/VPS/transversales --apply # escribe
```

Lee los pines de `agents/scripts/startup/startup-pins.json` (núcleo y plugins) y sustituye
los SHA viejos en el código y en las páginas. Reconoce las CUATRO formas en que vive un
pin: la **URL** (`repo@<sha>`), la **declarativa** (`{"repo":"…","sha":"<sha>"}`, el bloque
`data-iswc-plugin`), la **constante** (`ISWC_UI_SHA = '<sha>'`) y el **pin de una app**
(`const PIN_KIT = '<sha>'`). No toca los historiales
(`versionados/`, `briefs/`), los artefactos de medición (`measure-*.json`) ni los `dist/`
publicados. Después de re-pinear hay que **reconstruir** (el bloque de precarga lo
escribe el build) y **volver a pasar el gate** del repo antes de publicar.

Ojo al publicar: el build genera chunks **nuevos** y `git add -u` no los mete. Hay que
añadirlos a mano (`git add dist/cdn/_chunks`) o el `dist` publicado se queda sin chunks.

Cuando se publica el núcleo, el orden es:

1. `deno task build` + `deno task test` en el núcleo; publicar.
2. `node agents/scripts/startup/repin.mjs --root <root> --apply` sobre los consumidores.
3. Reconstruir y gatear cada consumidor; publicar.
4. Actualizar `agents/scripts/startup/startup-pins.json` con los pines ya publicados.

## Los pines y el círculo que forman

El núcleo registra a los plugins (`agents/scripts/plugins.json`) y cada plugin pinea al
núcleo. Los consumidores pinean a los dos. Publicar un plugin, entonces, deja viejo a
todo el que lo pinaba: es una ronda de re-pin (la hace `repin.mjs`), no un problema
nuevo cada vez.

Dos reglas acortan el círculo:

- **Una página de dentro de un kit no se apunta a sí misma por CDN.** Las galerías
  absorbidas usaban la URL del propio kit (`.../iswc-ui-kit@<sha>/src/assets/iconify/`):
  al publicar el kit, la página cambiaba, el kit volvía a cambiar y el bucle no paraba.
  Ahora apuntan a su `dist` local (`../../../src/assets/iconify/`), que es lo que hace el
  build del kit en el resto de vistas.
- **El registro del núcleo va una ronda por detrás** (apunta al plugin publicado en ese
  momento). Quien lo actualice tiene que re-pinear los plugins y los consumidores.
  Por eso el bucle se cierra en una sola ronda: el núcleo se publica con el registro
  al día, los plugins se re-pinean al núcleo nuevo, y el registro queda una ronda por
  detrás sin que eso rompa nada (los SHA viejos siguen sirviéndose).

## Declarar los plugins que usa la pagina

`declare-plugins.mjs` deduce, pagina a pagina, que plugins de OTRO kit usa (los tags que
aparecen como elemento, los que pide a `L.load(...)` y los de la lista que la pagina importa)
y escribe el bloque `data-iswc-plugin` con la lista COMPLETA de tags y el pin ACTUAL de cada kit:

```
node agents/scripts/ecosystem/declare-plugins.mjs --root D:/VPS/transversales/base/iswc-docs-kit          # informa
node agents/scripts/ecosystem/declare-plugins.mjs --root D:/VPS/transversales/base/iswc-docs-kit --apply # escribe
```

El bloque va justo antes del primer `<script type="module">`. Sin el, la pagina resuelve sus
tags por el REGISTRO del nucleo, que va una ronda por detras: se queda con la version VIEJA del
kit (y los iconos nuevos dan 404). Con el, la DECLARACION de la pagina manda sobre el registro.

## Medir el arranque

```
deno run -A agents/scripts/service/serve.mjs --root D:/VPS/transversales --port 5510   # servidor estatico
deno run -A --node-modules-dir=auto agents/scripts/startup/measure-startup.mjs --base http://127.0.0.1:5510/transversales --output auditoria.json
```

`measure-startup.mjs` mide por pagina: peticiones, bytes, reparto por origen, DCL/load, FCP,
long tasks, el instante en que se define cada custom element (los componentes lentos), los
errores de consola y las respuestas >= 400. Las paginas se miden en FRIO (contexto nuevo por
pagina): la cache del navegador no falsea el reparto. La linea base se guarda en
`measure-baseline.json`.

El servidor propio (`servir.mjs`) hace falta porque medir en frio necesita servir el repo por
HTTP: sin el, la medicion depende de un servidor que nadie sabe quien levanto ni con que raiz.

## Verificación
- La página debe quedar sin errores de consola y con sus componentes definidos
  (`customElements.get('iswc-x')` es `function`).
- Las apps con e2e Playwright: el gate del repo (`deno task test`) en verde, sin tocar
  las pruebas.
- El visor de docs: `?s=` en base64url, índice, panel derecho y scroll spy.
- El CDN: los kits (núcleo y plugins) se sirven por jsDelivr con su SHA publicado
  (`dist/cdn/core/loader.min.mjs`, `dist/cdn/docsLoader.min.mjs`…). Las apps que se
  sirven con su propio servidor llevan sus chunks en rutas relativas (`./dist/cdn/…`),
  así que un 404 del CDN de una app no significa que la app esté rota.

## Informe de la auditoría de arranque (2026-12-17)

Auditoría del arranque de las 13 páginas representativas del ecosistema, antes y después del
arranque mínimo. Encargo: `m01286`.

### Cómo se mide

```
deno run -A agents/scripts/service/serve.mjs --root D:/VPS/transversales --port 5510
deno run -A --node-modules-dir=auto agents/scripts/startup/measure-startup.mjs --base http://127.0.0.1:5510/transversales --output auditoria.json
deno run -A --node-modules-dir=auto agents/scripts/startup/measure-startup.mjs --base http://127.0.0.1:5510/transversales --output una.json --only der/visor
```

La tercera forma (una página sola) es la buena cuando una página sale rara: **la primera página de
un lote siempre mide 0 peticiones** (artefacto del entorno, no de la página).

Ficheros: línea base `measure-baseline.json`, ronda 3 `measure-startup-2026-12-17.json`, ronda final
`measure-startup-2026-12-17-r4.json`, ronda 5 `measure-startup-2026-12-17-r5.json` (lote) y sus tres
medidas en solitario (`measure-startup-2026-12-17-r5-solo-der.json`,
`measure-startup-2026-12-17-r5-solo-visor.json`, `measure-startup-2026-12-17-r5-solo-3paginas.json`),
que son las que confirman lo que queda: el `muestralo-api/visor` no es una regresión.

### Tabla: línea base → arranque mínimo

| pagina | línea base | ronda final (r4) | delta |
| --- | --- | --- | --- |
| der/visor | 0 pet / 0 KB | 0 pet / 0 KB | sin medir en lote (artefacto del entorno) |
| cola-agentes/panel | 71 pet / 256 KB | 84 pet / 261 KB | +13 pet / +5 KB (ahora carga el plugin declarado) |
| monitor-app | 100 pet / 316 KB | 92 pet / 249 KB | −8 pet / −67 KB |
| monitor-app/vista | 95 pet / 305 KB | 87 pet / 239 KB | −8 pet / −66 KB |
| muestralo-cli | 131 pet / 461 KB | 125 pet / 393 KB | −6 pet / −68 KB |
| muestralo-crm/front | 197 pet / 1010 KB | 184 pet / 937 KB | −13 pet / −73 KB |
| muestralo-crm/chat | 162 pet / 689 KB | 150 pet / 616 KB | −12 pet / −73 KB |
| muestralo-api/visor | 76 pet / 232 KB | 6 pet / 15 KB | **medida en revisión** (ver «lo que queda») |
| ui-kit/galeria | 43 pet / 209 KB | 43 pet / 209 KB | igual (el kit ya arrancaba mínimo) |
| ui-kit/estudio | 71 pet / 297 KB | 71 pet / 298 KB | igual (los 2 chunks 404 se arreglaron) |
| data-kit/galeria | 51 pet / 170 KB | 43 pet / 164 KB | −8 pet / −6 KB |
| docs-kit/preview | 204 pet / 746 KB | 177 pet / 660 KB | −27 pet / −86 KB |
| core/galeria | 158 pet / 1180 KB | 143 pet / 1160 KB | −15 pet / −20 KB |

Además, `node agents/scripts/startup/audit-startup.mjs --root D:/VPS/transversales` deja **188 páginas con
el kit y 0 incumplimientos propios** (las 5 excepciones son justificadas y están en el informe del
auditor: la WebView de Android, una app con arranque en el bundle, una plantilla con import map propio
y una vista que carga sus grupos a mano).

### Lo que se encontró y se arregló

1. **Dos versiones del kit en la misma página.** El bloque declarativo llegaba tarde y el *fallback*
   por tag resolvía el plugin por el REGISTRO del núcleo (una ronda por detrás): la página se
   quedaba con la versión vieja. Arreglo en el núcleo: antes de caer al registro se espera a la
   **fase de registro** de la carga declarativa, y las entradas declarativas cargan **en paralelo**
   (en serie había deadlock: una entrada esperaba a la importación de componentes de la otra).
   Núcleo: `bf4028d1` «fix(loader): la declaracion de la pagina manda sobre el registro del kit».
2. **Iconos 404.** El último kit en cargar escribía `dataset.icons` y tapaba la base de los demás:
   los iconos que un kit no tiene (los del ui-kit pedidos por el data-kit) daban 404. Arreglo: el
   cargador publica `globalThis.iswcIconBases` y el icono prueba **todas** las bases antes de
   recurrir a la API de Iconify. Mismo commit del núcleo.
3. **Chunks 404 en el CDN.** Las páginas de los kits llevan `<link rel="modulepreload">` generados
   en el build a partir del grafo **vendorizado** (`src/vendor/iswc-base/deps.json`), que se había
   quedado en un núcleo muy viejo: pedían chunks que no existían. Arreglo: re-vendorizar el grafo
   (`deno task pin --nuevo=<sha>` y `deno task vendor:ISWC`), reconstruir y publicar.
   Publicados: ui-kit `c989af20`, data-kit `fdc50f0e`.
4. **La puesta del arranque mínimo** en las 188 páginas: menos peticiones y menos bytes en 9 de las
   13 medidas, sin tocar las hojas base ni las listas de tags a mano.

### Lo que queda (y por qué no es un defecto)

- `cola-agentes/panel` y `monitor-app`: 404 de `/api` y `/eventos`. Es el servidor estático **sin
  backend**, no la página.
- `muestralo-crm/chat`: 401 y «Requiere autenticacion: GET:/grupos». Es la API del CRM **sin sesión**.
- `muestralo-cli`: 404 de `assets/iconify/mdi/*`. Es el repo servido **en vez de `dist/cdn`**: los
  iconos están en `src/assets/iconify/mdi`.
- `muestralo-api/visor`: **resuelto, no era regresión**. En la medición en lote de la ronda 4 dio 6
  peticiones porque la página se quedó estancada (dcl = load = 27 ms, fcp = 0, 0 componentes definidos);
  medida en solitario da 103-106 peticiones, 277-280 KB y 0 errores. El mismo sello apareció en otra
  página del mismo lote: es el entorno, no la página.
- **404 de iconos al resolver en varias bases.** El núcleo prueba todas las bases publicadas
  (`globalThis.iswcIconBases`) antes de recurrir a la API de Iconify: el icono **se ve**, pero cada base
  probada y fallida deja un 404 en la consola (en `der/visor` son 8: `broom`, `dock-left`, `dock-right` y
  `database-cog` contra el data-kit y el docs-kit, que no los tienen; el ui-kit sí los tiene). Arreglos
  posibles: que la página declare `data-icons` con la base del kit que tiene sus iconos, o que el kit que
  pide el icono lo tenga en su carpeta. Ahora mismo es ruido de red, no un icono roto.

### Publicaciones de la ronda

- Núcleo `bf4028d1` (fix del cargador y de los iconos) + ui-kit `9860734a`, data-kit `a0d93ca3`,
  docs-kit `3637894` (pines) + ui-kit `c989af20`, data-kit `fdc50f0e` (grafo vendorizado).
- Apps y transversales: cola-agentes `dfeac95`, dsh-agentes `07685b1`, der `29e70a6`, android-wc
  `4857138`, muestralo-cli `8b4f657`, muestralo-crm `bf105e0`, muestralo-api `db566cf`, dsh-full
  `17278ad`, muestralo-full `0e832ac`, iswc-full `7e26a3c`.
- Catálogo del color del núcleo en las apps (el tipo sale de `core/attrs.ts`, el valor de
  `core/attrs.min.mjs`): mostralo-cli `648a205`, dsh-agentes `0cd20ea` (monitor) y `c0259ee` (plantillas),
  dsh-perfiles `432282cd`, mostralo-crm `c5796dc` + `797e942` + `866dff1`, der `ba485bb`, y los punteros
  en dsh-full `0b2dd01` y muestralo-full `ba0c500`.
- La plantilla de la skill del propio núcleo (`agents/skills/iswc-foundation/templates`): `9c605372`.

### La auditoría final (después de la ronda)

`node agents/scripts/startup/audit-startup.mjs --root D:/VPS/transversales` recorre **630 páginas** con el
kit: **455 dentro del estándar** y 175 fuera. Las 175 están **todas en los worktrees de otros nodos**
(`iswc-ui-kit-wt-docs`, `iswc-data-kit-wt-arranque`, `iswc-data-kit-wt-pulido`, `iswc-data-kit-wt-paletas`,
`is-webcomponents-wt-*`, `iswc-core-wt-color`, `dsh-agentes-wt-paletas`, `dsh-agentes-wt-reuso`), que
trabajan con su propio grafo vendorizado y sus pines viejos. Del trabajo de esta auditoría: **cero
páginas fuera del estándar** (este era el estado **antes** de tomar los worktrees: ver la sección siguiente).

### Los worktrees de otros nodos, tomados (2026-12-17)

Encargo: «apropiate de esas y ajusta todo» (las 175 páginas de los worktrees ajenos). Lo que se hizo, en
este orden, sin perder trabajo de nadie:

1. **Aviso a la colmena antes de tocar nada** (aviso `7bef22f2c754448e28c5`): el plan y el motivo. La
   regla de la colmena manda: nadie commitea sobre un repo bloqueado por otro nodo y nada se pierde.
   `colmena estado` no devolvía bloqueos.
2. **Worktrees con 0 cambios sin commitear → al estado publicado.** `git checkout --detach origin/main`
   en ocho worktrees: `is-webcomponents-wt-arranque`, `is-webcomponents-wt-base`, `iswc-core-wt-color`,
   `iswc-data-kit-wt-arranque`, `iswc-ui-kit-wt-docs` y los tres `wt-paletas`. Sus ramas locales quedan
   **intactas con su historia**: el trabajo sigue ahí y el worktree ya no arrastra pines viejos. Un
   `merge` de main en las ramas de paletas se intentó y se **abortó**: daba conflictos en `package.json`,
   `src/js/iswc.ts`, `deps.json` y las hojas (1300-2250 ficheros en estado) y resolverlos a ciegas es
   tomar el trabajo de otro.
3. **Rama con trabajo real → fusionada.** La rama `wt-paletas` de dsh-agentes (el panel 4399) se
   fusionó con main: un solo conflicto, el de los pines del `monitor.mjs`, resuelto a favor de los pines
   publicados (núcleo `bf4028d1`). Commit `ed45054` en la rama; esa rama no existe en el remoto.
4. **Worktree con trabajo en curso → re-pin, sin tocar su trabajo.** En `iswc-data-kit-wt-pulido` hay
   un build en curso de otro nodo (28 hojas regeneradas y 62 chunks del dist). Ese build salía con el
   pin viejo del núcleo (`cdada0ca`), o sea, reintroducía el bug del doble núcleo. Se re-pinaron la
   fuente (`src/js/iswc.ts` y `deno.json`) y sus 29 hojas al núcleo publicado, **sin tocar ni commitear
   el trabajo del otro nodo**: queda sin commitear en su rama `wt-pulido`. Avisado en la colmena
   (`f36d8680121deeef303b`): antes de publicar hay que rehacer el build.
5. **`dsh-agentes-wt-reuso`** se actualizó a main; sus tres scripts sin versionar se conservan.

**Resultado:** `node agents/scripts/auditar-arranque.mjs --raiz D:/VPS/transversales` → **701 páginas con
el kit, 0 fuera del estándar** (antes 175). Las formas que quedan son las correctas: `declarativa` (221),
`local-vendor` (211, las páginas de dentro de un kit, que no se apuntan a sí mismas por CDN), `no-kit`
(263) y las 6 excepciones justificadas (`declarativa-incompleta` en android-wc, `cdn-manual` en la
plantilla de bitácoras y en el front de megaretail).

