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

## Qué significa cada piece

- `loadPageStyles(['iswc-palettes-default'])`: la hoja de paletas del kit (el loader ya
  inyecta `is-base.min.css` solo).
- `cargarDeclarativos()`: lee `[data-iswc-plugin]` y carga los plugins declarados.
- `observar()`: el autoloader; define cada tag del kit (prefijo `iswc-`) o de un plugin
  declarado en cuanto aparece en el DOM.

## Cómo se audita

```
node agents/scripts/auditar-arranque.mjs --raiz D:/VPS/transversales
node agents/scripts/migrar-arranque.mjs --raiz <dir> --aplicar
```

El auditor clasifica cada página (declarativa | cdn-manual | local-vendor | sin-loader) y
lista los incumplimientos: carga-manual, imports-componentes, estilos-sueltos,
sin-observador, sin-declarativo, sin-cargar-declarativos, kit-entero, pin-viejo.

## Verificación

- La página debe quedar sin errores de consola y con sus componentes definidos
  (`customElements.get('iswc-x')` es `function`).
- Las apps con e2e Playwright: el gate del repo (`deno task test`) en verde, sin tocar
  las pruebas.
- El visor de docs: `?s=` en base64url, índice, panel derecho y scroll spy.
