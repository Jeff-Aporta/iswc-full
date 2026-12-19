---
name: entorno-pruebas
description: Dejar el ENTORNO listo para que la prueba semantica del kit ISWC (embeddings e5 locales) pueda correr en esta maquina: bajar el modelo a la cache de HuggingFace, instalar sharp con su binario nativo y crear la junction @img. Sin maquillar rojos: si el modelo no esta, se arregla el entorno o se reporta el rojo.
disparadores:
  - gate del kit en rojo por semantica
  - semantica S1-S5 calibracion del verificador e5 local
  - no esta el modelo Xenova/multilingual-e5-base
  - ENOTFOUND huggingface.co
  - Cannot read properties of undefined reading output
  - sharp sin binario nativo
  - junction @img
---

# Entorno de pruebas (el juez semantico)

> Ubicacion: este runbook vive en el **meta repo** (`agents/runbooks/`). Los runbooks se mantienen en el repo al
> que pertenecen (el kit, en `base/is-webcomponents/agents/runbooks/`) y su copia vive aqui, en la capa
> consolidada; cuando cambie el original, se vuelve a copiar aqui (ver `agents/runbooks/README.md`).

## Para que sirve

El kit ISWC tiene un **juez semantico local** (`semantica.ts`): embeddings con `multilingual-e5-base` (ONNX
cuantizado, Xenova) via `@huggingface/transformers`, SIN RED y SIN llaves. Ese juez es una capa **opcional** de
las pruebas: comprueba que una respuesta habla de lo mismo que se le pidio (coseno >= `UMBRAL_COINCIDE` = 0,84)
o que se orienta hacia la respuesta buena y no hacia la mala (margen `MARGEN_PREFIERE` = 0,02).

El juez **necesita el modelo en la maquina**. Sin el, la prueba semantica del kit sale **ROJA**. No es un fallo
del codigo del kit: es del ENTORNO. Este runbook deja ese entorno listo, paso a paso, y deja escrito que
**un rojo no se maquilla**: o se arregla la maquina (este script), o se reporta el rojo con su motivo.

Que resuelve, en una sola pasada:

1. Que el modelo este en la cache de HuggingFace de la maquina (bajado si no estaba, con reintentos).
2. Que la cache exista de verdad: en esta maquina es una **UNION a otro disco** y el destino hay que crearlo.
3. Que `sharp` tenga su **binario nativo** (Deno no corre los scripts de npm por su cuenta).
4. Que la **junction `@img`** exista: sin ella, `transformers` no ve el binario de `sharp`.
5. Que el juez **realmente corra**: `--test` carga el modelo y saca un embedding de 768 dims.

## Cuando se usa

- La prueba `semantica: S1-S5 calibracion del verificador e5 local` sale **roja** o **saltada** en el gate.
- Se va a preparar esta maquina (o una nueva) para correr el gate del kit.
- El gate del kit sale rojo con `Cannot read properties of undefined (reading output)` en `sharp/lib/utility.js`.
- Al bajar el modelo falla con `ENOTFOUND huggingface.co` (DNS flojo de esta maquina).
- Antes de un gate largo o de una tanda larga de agentes: se comprueba el entorno con `--test` (30 s).

NO se usa para arreglar pruebas rotas de codigo ni para tocar las pruebas: aqui solo se arregla la maquina.

## Los comandos

Desde la raiz del meta repo (`D:/VPS/transversales/iswc-full`):

```bash
# 1. Que el modelo este en la maquina: lo baja si no esta (5 reintentos si el DNS flojea)
deno run -A agents/scripts/service/prepare-e5.mjs --download

# 2. Comprobar que el juez corre DE VERDAD: carga el modelo y saca un embedding
deno run -A agents/scripts/service/prepare-e5.mjs --test

# 3. El gate del kit (aqui es donde se ve el rojo si el modelo no esta)
cd base/is-webcomponents
deno task test
```

Salida buena del paso 2 (la unica que prueba algo):

```
· modelo: Xenova/multilingual-e5-base
· destino: C:\Users\<user>\.cache\huggingface\hub\models--Xenova--multilingual-e5-base\snapshots
· ya esta en la cache: ...\snapshots\main
· sharp con binario nativo: ok
· junction @img: ya existe
· probando el modelo...
  dims=768
· entorno listo
```

Mas opciones del script (`--help` las imprime todas):

| Opcion | Que hace |
|---|---|
| `--download` | Baja el modelo a la cache si no esta. Sin ella, si el modelo falta, el script avisa y sale con codigo 1. |
| `--test` | Carga el modelo y saca un embedding (`dims=768`). |
| `--repo <ruta>` | Otro checkout del core. Por defecto `D:/VPS/transversales/iswc-full/base/is-webcomponents` (donde se instala `sharp` y se hace la junction). |
| `--help` | Imprime el uso y sale con codigo 0. |

Nota: `--download` y `--test` se pueden usar juntos; lo normal es `--download` una vez y `--test` cada
vez que se quiera comprobar el entorno. Codigo de salida: `0` si el entorno queda listo, `1` si algo falla.

## El gate del kit

`deno task test` en `base/is-webcomponents` es `deno run -A --no-check agents/tests/.audit/run.ts`
(`deno.json`, tarea `test`). Ahi esta la regla que hace que esto sea serio:

- La prueba semantica se salta con motivo cuando el modelo no esta (`ignore: !disponible` en
  `agents/tests/gobernanza/semantica.test.ts`, nombre `semantica: S1-S5 calibracion del verificador e5 local`).
- **Un salto es ROJO.** El runner (`agents/tests/.audit/run.ts`) convierte en rojo toda prueba saltada que no
  este en la lista blanca de motivos de entorno. En esa lista solo esta **el navegador**: `no hay Edge en esta
  maquina (haria falta 'npx playwright install msedge')`.
- El modelo local **no** es un motivo de salto admitido. Sin modelo, la prueba semantica es **ROJA**, y el
  propio runner lo dice en el codigo: *el modelo local de la prueba semantica NO es motivo de salto*.

Traduccion: la maquina donde corre el gate tiene que tener el modelo. Por eso este runbook existe.

## Los ficheros que necesita el modelo

El juez carga el modelo con `tf.pipeline('feature-extraction', <directorio>, { dtype: 'q8' })` y
`tf.env.allowRemoteModels = false` (**nunca se descarga en caliente**). Del directorio del snapshot necesita:

| Fichero | Para que | Tamano |
|---|---|---|
| `config.json` | La config del modelo. Es el fichero que decide que el subdirectorio es el bueno. | ~1 KB |
| `tokenizer.json` | El vocabulario. | ~16 MB |
| `tokenizer_config.json` | Ajustes del tokenizador. | ~1 KB |
| `special_tokens_map.json` | Tokens especiales (`query:`, `passage:`). | ~1 KB |
| `onnx/model_quantized.onnx` | El modelo cuantizado (q8) que se ejecuta. | **~278 MB** (265,7 MiB medidos) |

El snapshot queda en:

```
~/.cache/huggingface/hub/models--Xenova--multilingual-e5-base/snapshots/<sub>/
```

`<sub>` es el subdirectorio con `config.json` (en esta maquina, `main`). El script lo baja al subdirectorio
`main` de `snapshots/` y respeta la **misma regla de busqueda que el core** (`TEST_E5_MODEL_DIR` primero; si no,
el primer subdirectorio de `snapshots/` que tenga `config.json`).

## La cache de HuggingFace: una union y un mkdir

En esta maquina la cache de HuggingFace es una **UNION** a otro disco:

```
C:\Users\<user>\.cache\huggingface   ->   D:\_cache_c\huggingface      (junction)
```

Por eso hay que **crear el destino antes de descargar**: la union apunta a una carpeta que en esta maquina
puede no existir todavia, y la descarga falla con un error de ruta que no dice nada de DNS. El script lo hace
con `mkdir -p` equivalente (`mkdirSync(..., { recursive: true })`) sobre `snapshots/` y sobre `snapshots/main/onnx`.

Comprobar la union (PowerShell):

```powershell
Get-Item "$env:USERPROFILE\.cache\huggingface" | Select-Object FullName, LinkType, Target
```

Comprobar que el modelo esta:

```powershell
Get-ChildItem -Recurse "$env:USERPROFILE\.cache\huggingface\hub\models--Xenova--multilingual-e5-base\snapshots" -File |
  Select-Object FullName, @{n='MB';e={[math]::Round($_.Length/1MB,1)}}
```

## La junction `@img`

El binario nativo de `sharp` 0.34.5 **no viaja en el paquete `sharp`**: vive en el paquete de plataforma
(`@img/sharp-win32-x64`). En Windows, `@huggingface/transformers` resuelve `sharp` desde su propio `node_modules`,
donde ese paquete de plataforma no esta: por eso `sharp` se queja y el error sale como
`Cannot read properties of undefined (reading output)` en `sharp/lib/utility.js`.

La junction lo arregla:

```bash
cmd /c mklink /J node_modules/.deno/@huggingface+transformers@3.8.1/node_modules/@img \
             node_modules/.deno/@img+sharp-win32-x64@0.34.5/node_modules/@img
```

(en `base/is-webcomponents`). El script la crea sola si no existe y si esta el paquete de plataforma. Ojo:
`deno install` **no** corre los scripts de npm, asi que el binario de `sharp` no se descarga solo; por eso el
script lo pide con `deno install --allow-scripts=npm:sharp --node-modules-dir=auto` y despues **lo prueba de
verdad** (importa `npm:sharp` y lee `format.heif`), en vez de fiarse de lo que hay en disco.

## Que hacer cuando algo falla

### DNS flojo al descargar (`ENOTFOUND huggingface.co`, `getaddrinfo ENOTFOUND huggingface.co`)

Es el fallo mas frecuente de esta maquina: la red hacia huggingface.co se cae a ratos.

- El script **ya reintenta** (5 intentos, esperando 3 s x intento). Si al final falla, **se reintenta a mano**:
  `deno run -A agents/scripts/service/prepare-e5.mjs --download` otra vez.
- Si sigue fallando: `ipconfig /flushdns` y se reintenta.
- Si la red del equipo esta caída de verdad, no hay hack: el modelo **se reporta como falta de entorno** y el
  rojo se reporta como rojo (ver «La regla»). No se maquilla.
- Si el modelo ya esta a medias (fichero de 0 bytes o truncado), el script lo vuelve a bajar: `if (existsSync(destino)
  && statSync(destino).size > 0)` solo se salta los ficheros que ya pesan algo.

### `Cannot read properties of undefined (reading output)` en `sharp/lib/utility.js`

Falta el binario nativo de `sharp` o falta la junction `@img` (o las dos). En ese orden:

1. `deno install --allow-scripts=npm:sharp --node-modules-dir=auto` **en `base/is-webcomponents`**.
2. Comprobar que el paquete de plataforma esta: `node_modules/.deno/@img+sharp-win32-x64@0.34.5`.
3. Crear la junction `@img` (el comando de arriba) si falta.
4. Re-probar: `deno run -A agents/scripts/service/prepare-e5.mjs --test` (el script vuelve a probar `sharp` de verdad).

Ojo con el `deno install`: si se lanza sin `--allow-scripts=npm:sharp`, Deno instala los paquetes pero **no**
ejecuta el script de `sharp` que baja el binario: el fallo vuelve exactamente igual.

### `semantica: no esta el modelo Xenova/multilingual-e5-base en ~/.cache/huggingface/hub ni en TEST_E5_MODEL_DIR (nunca se descarga)`

Es el motivo del salto de la prueba (`MOTIVO_SIN_MODELO` en `src/vendor-distributions/shared/testing/semantica.ts`).
El juez **nunca descarga**: el modelo sale solo de `TEST_E5_MODEL_DIR` o de la cache del home.

- Comprobar la cache: `Get-ChildItem "$env:USERPROFILE\.cache\huggingface\hub\models--Xenova--multilingual-e5-base\snapshots"`.
- Si la cache esta en otro sitio: `TEST_E5_MODEL_DIR` apunta al subdirectorio **con** `config.json` (no a `snapshots/`).
- Si no esta: `deno run -A agents/scripts/service/prepare-e5.mjs --download`.
- Si no se puede descargar (sin red): se **reporta el rojo con este motivo**. El gate sigue siendo rojo.

### Other fallos de entorno del gate (no son de este runbook)

El runner del gate tambien avisa de otros motivos de entorno: `DENO_DIR` no escribible
(`attempt to write a readonly database`), cache de npm no escribible (`npm error code EACCES`) y el cerrojo de
build (`.tmp/build.lock`). Esos se resuelven con los runbooks `gate-verde-build-staging.md` y
`gate-verde-fixtures-aislados.md`.

## La regla

1. **Nunca se marca verde una prueba sin correrla.** Si no se ha corrido, no se sabe: no se maquilla.
2. Si el modelo no esta en la maquina, hay **dos salidas legitimas** y solo dos:
   - **arreglar el entorno** con este script (`--download` + `--test`), y volver a correr el gate;
   - **reportar el rojo** con su motivo exacto, para que se sepa que falta el modelo y no el codigo.
3. **Nunca se maquilla un rojo**: no se toca la prueba, no se salta a mano, no se anade el motivo del modelo a la
   lista blanca de entorno del runner. La lista blanca es solo el navegador (`msedge`).
4. Si el juez no se puede dejar listo en esta maquina, el gate se reporta con el nombre de la prueba y su
   motivo; el codigo del kit no se toca para tapar un problema de maquina.

## Cierre

Antes de dar el encargo por terminado:

- [ ] `deno run -A agents/scripts/service/prepare-e5.mjs --test` imprime `dims=768` (salida 0).
- [ ] `deno task test` en `base/is-webcomponents` se ha corrido y su resultado es el que se reporta (verde o rojo,
      con el nombre de la prueba y su motivo si es rojo).
- [ ] No se ha tocado ninguna prueba para tapar un fallo de entorno.
- [ ] El informe dice que pasos se han corrido y con que codigo de salida.

Lo de **cuando se publica el nucleo** (orden de build, gate, re-pin y publicacion) NO esta aqui: vive en
[`arranque-minimo.md`](arranque-minimo.md) y no se toca aqui.

Este runbook vive en el meta repo (`agents/runbooks/`). Su copia en el kit
(`base/is-webcomponents/agents/runbooks/`) y su fila en `agents/runbooks/README.md` se anaden cuando el
encargo lo permita: este encargo creaba solo este fichero.

[[ENCARGO TERMINADO]]
