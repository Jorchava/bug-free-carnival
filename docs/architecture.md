# Arquitectura — El Yiguirro Escribe

Este documento explica **cómo** está construido el juego y **por qué** se tomaron
las decisiones técnicas clave. Está pensado para que cualquier desarrollador
(incluyendo tu propio "yo" en seis meses) pueda retomar el proyecto sin tener
que releer todo el código línea por línea.

## 1. Filosofía del proyecto

Tres restricciones gobiernan cada decisión técnica en este repositorio:

1. **Costo cero.** Sin backend, sin base de datos, sin servicios de pago. El
   progreso vive en `localStorage` del navegador. Esto es deliberado: el
   proyecto debe poder desplegarse gratis en GitHub Pages, Vercel o Netlify
   indefinidamente, sin depender de que alguien pague una factura.
2. **Cero instalación para el estudiante.** Todo corre en el navegador. No hay
   APK, no hay descarga, no hay cuenta que crear.
3. **Contenido reemplazable sin tocar código.** Las palabras, oraciones,
   provincias y mensajes del Yiguirro viven en `app/game/data/words.ts` como
   datos estructurados — no están entremezclados con la lógica del juego. Un
   maestro o el propio Jorge debería poder editar el contenido educativo sin
   entender PixiJS.

## 2. Stack y por qué cada pieza está ahí

| Capa | Tecnología | Rol |
|---|---|---|
| Framework | Nuxt 4 (modo SPA, `ssr: false`) | Estructura de carpetas, build, dev server, despliegue estático |
| UI reactiva | Vue 3 + `<script setup>` | Chrome alrededor del juego: header, pantalla de carga, futuros menús |
| Motor de juego | PixiJS v8 | Todo lo que se dibuja **dentro** del canvas: mapa, niveles, sprites |
| Estado compartido | Pinia | El *único* puente de estado entre Vue y PixiJS (mínimo a propósito) |
| Estilos | SCSS con tokens de diseño | Paleta, tipografía y espaciado consistentes — cero valores mágicos |
| Persistencia | `localStorage` | Progreso del jugador (estrellas por provincia) |

**Por qué Nuxt en modo SPA y no SSR:** un juego no se beneficia de
renderizado en servidor — no hay contenido indexable que mostrar antes de la
interacción. SSR añadiría complejidad (hidratación, problemas con `window` y
`document` dentro del motor de PixiJS) sin ningún beneficio real. `ssr: false`
nos da el sistema de rutas y la experiencia de desarrollo de Nuxt sin ese
costo.

**Por qué Pinia es deliberadamente delgado:** la tentación natural es
sincronizar *todo* el estado del juego (puntaje, vidas, palabra actual) en
Pinia para que sea "reactivo". Esto es un error en proyectos con motores de
juego embebidos: cada vez que Pinia notifica un cambio, Vue intenta
re-renderizar componentes, lo cual compite con el ciclo de render de PixiJS
(60 FPS) por el hilo principal. La regla en este proyecto es: **si el dato
solo le importa a PixiJS, vive dentro de una escena de PixiJS, no en Pinia.**
Pinia solo contiene lo que la capa Vue necesita leer (`isPixiReady`,
`soundEnabled`, `totalStarsEarned` para mostrar en un futuro menú).

## 3. El bucle de escenas (Scene System)

El corazón del motor es un sistema de máquina de estados simple:

```
PixiGame (Application de PixiJS, un solo Ticker)
  └─ SceneManager
       ├─ goTo('worldMap')  → WorldMapScene
       ├─ goTo('level')     → LevelScene
       └─ goTo('results')   → ResultsScene
```

Cada escena extiende `BaseScene` (`app/game/scenes/BaseScene.ts`) e implementa
cuatro métodos:

- `enter(data)` — construye todo lo visual cuando la escena se vuelve activa.
- `exit()` — punto de extensión para animaciones de salida (actualmente
  simples en el MVP).
- `update(deltaTime)` — se llama cada frame; usado para animaciones idle como
  el aleteo del Yiguirro.
- `destroy()` — libera memoria de PixiJS (texturas, listeners).

`SceneManager.goTo()` siempre destruye la escena anterior por completo antes
de construir la nueva. Esto es intencionalmente simple — no hay transiciones
cruzadas ni animaciones de cross-fade entre escenas en el MVP. Añadir eso es
una mejora futura documentada en la sección 7.

**Por qué las escenas no usan rutas de Vue Router:** mover la navegación
mapa → nivel → resultados a Vue Router significaría destruir y reconstruir
el `<canvas>` (y por tanto el contexto WebGL completo) en cada transición de
pantalla. Mantener toda la navegación *dentro* del canvas, controlada por
`SceneManager`, evita ese costo — el contexto WebGL se crea una sola vez por
sesión de juego.

## 4. Mecánica de arrastrar y soltar (Drag & Drop)

`DragDropSystem` (`app/game/mechanics/DragDropSystem.ts`) es un sistema
genérico, no acoplado a sílabas específicamente:

1. Cada `LetterTile` registra un listener `pointerdown`.
2. Al presionar, el tile se "levanta" — se mueve al frente del `stage` y
   sigue al puntero vía listeners a nivel de `stage` (`pointermove`).
3. Al soltar (`pointerup` / `pointerupoutside`), el sistema calcula la
   distancia euclidiana entre el centro del tile y el centro de cada slot
   vacío. Si la distancia mínima está dentro de `SNAP_RADIUS` (70px), el tile
   se "engancha" (snap) al slot. Si no, regresa a su posición original en el
   banco de tiles.

**Por qué eventos de puntero (`pointerdown`/`pointermove`/`pointerup`) y no
eventos de mouse o touch separados:** los eventos de puntero de PixiJS v8
unifican mouse, touch y stylus automáticamente. Esto es crítico para el
público objetivo: niños de escuela primaria usando tablets táctiles tanto
como laptops con mouse. Escribir lógica separada para touch y mouse hubiera
duplicado la superficie de bugs sin beneficio real.

`SyllableMechanic` (`app/game/mechanics/SyllableMechanic.ts`) construye sobre
`DragDropSystem` para una palabra específica: genera los slots, mezcla las
sílabas (Fisher-Yates shuffle), verifica la respuesta cuando todos los slots
están llenos, y emite eventos tipados (`correct` | `wrong` | `revealed`) que
`LevelScene` escucha para actualizar el HUD y avanzar a la siguiente palabra.

## 5. Arte pixel-art generado por código

Ninguna imagen externa es necesaria para que el MVP funcione. Dos clases
ilustran el patrón:

- **`LetterTile`** dibuja su fondo con `PIXI.Graphics` (rectángulos
  redondeados, sombra, resalte superior) — esto da el efecto "tile elevado"
  típico de juegos de bloques sin necesitar un sprite.
- **`YiguirroSprite`** dibuja al pájaro pixel por pixel desde una matriz de
  colores (`GRID` en `YiguirroSprite.ts`), donde cada celda de la matriz se
  convierte en un cuadrado de `PIXEL = 5` píxeles reales. Es,
  literalmente, pixel-art construido en tiempo de ejecución.

**Por qué este enfoque para el MVP:** elimina la dependencia de un artista o
de herramientas de generación de imágenes antes de poder probar si la
mecánica del juego funciona. Cuando Jorge dibuje el sprite-sheet real (su
plan declarado), el reemplazo es mecánico: cambiar el contenido de
`_drawPixelBird()` por `Assets.load()` + `Sprite.from()`, sin tocar
`tick()`, `celebrate()`, ni ningún código que consuma `YiguirroSprite`. El
contrato público de la clase (posición, escala, métodos `tick`/`celebrate`)
no cambia.

## 6. Persistencia de progreso

El progreso se guarda en `localStorage` bajo la clave `yiguirro_progress`
como un objeto `{ [provinceId]: { stars, lastScore } }`. `WorldMapScene` lee
esta clave para decidir qué provincias están desbloqueadas (la regla actual:
una provincia se desbloquea si la anterior en `PROVINCE_ORDER` tiene al
menos 1 estrella).

**Limitación conocida:** `localStorage` es por navegador y por dispositivo.
Un estudiante que juega en la tablet de la escuela y luego en su casa no
verá el mismo progreso. Esto es aceptable para el MVP (cero backend = cero
costo) pero es la primera limitación a resolver si el proyecto crece — ver
sección 7.

## 7. Decisiones explícitamente diferidas (no son bugs)

Estas simplificaciones fueron elegidas a propósito para mantener el alcance
manejable en un horario de 3–4 horas/día. Están documentadas aquí para que
no se confundan con descuidos:

- **`WorldMapScene.onResize()` reconstruye toda la escena** en lugar de
  reposicionar elementos existentes. Es más simple y, dado que los nodos del
  mapa son pocos, el costo de reconstrucción es insignificante. Si el mapa
  crece a tener animaciones persistentes complejas, esto debería cambiar a
  un reflow real.
- **Solo San José tiene contenido real** (`SAN_JOSE_WORDS` en `words.ts`).
  Las otras seis provincias existen en el mapa y son visualmente completas,
  pero `LevelScene` actualmente reutiliza el contenido de San José como
  *placeholder* para cualquier provincia. Esto es intencional: valida la
  mecánica de juego de extremo a extremo antes de invertir el trabajo (no
  trivial) de curar contenido pedagógicamente correcto para 6 provincias
  más.
- **Sin sonido todavía.** El botón de sonido en `AppHeader.vue` y el flag
  `soundEnabled` en Pinia existen como *contrato de interfaz* para cuando se
  añada audio, pero no hay reproducción de audio real conectada aún.
- **Sin pruebas automatizadas (Vitest).** Dada la naturaleza muy visual e
  interactiva del motor de juego, las pruebas unitarias tienen retorno
  limitado comparado con pruebas manuales en esta fase. Las funciones puras
  sin estado de PixiJS (como `SyllableMechanic.pointsFor()` o el shuffle de
  `words.ts`) son las primeras candidatas naturales si se añade Vitest más
  adelante — son fáciles de testear porque no dependen del canvas.
- **Multi-jugador, cuentas de usuario, dashboard de maestro:** explícitamente
  fuera de alcance. Cualquiera de estos requeriría un backend, lo cual rompe
  la restricción de costo cero del proyecto en su fase actual.

## 8. Cómo extender el contenido educativo

Esta es la tarea más frecuente que tendrá este repositorio. Para añadir
palabras nuevas a San José:

1. Abre `app/game/data/words.ts`.
2. Añade un objeto al array `SAN_JOSE_WORDS` siguiendo la forma de
   `SyllableWord` (ver `app/types/game.ts`).
3. Verifica la división en sílabas — esto debería ser revisado por un
   maestro de primaria antes de publicar, según lo discutido en el plan de
   validación pedagógica.
4. Añade el `id` de la palabra a `SAN_JOSE_LEVEL_1`, `_LEVEL_2`, o
   `_LEVEL_3` según la dificultad.

Para activar contenido real en una provincia distinta a San José: duplica el
patrón (`HEREDIA_WORDS`, `HEREDIA_LEVEL_1`, etc.) y actualiza
`LevelScene._loadCurrentWord()` para seleccionar el array correcto según
`this._provinceId` en lugar de usar `SAN_JOSE_LEVEL_1` de forma fija.

## 9. Despliegue

```bash
pnpm generate    # genera .output/public — sitio 100% estático
```

La carpeta `.output/public` resultante puede subirse directamente a GitHub
Pages, Netlify, Vercel o Cloudflare Pages como sitio estático, sin necesidad
de un servidor Node corriendo. Ver `README.md` para los pasos exactos.

## 10. Por qué `nuxt` está fijado a una versión exacta (`4.4.8`, sin `^`)

Toda otra dependencia en `package.json` usa rango `^` (acepta parches y
versiones menores nuevas). `nuxt` es la única excepción deliberada.

El proyecto empezó en la línea de paquete Nuxt 3.x (`^3.16.0`) con la
bandera `future: { compatibilityVersion: 4 }` — el mecanismo estándar para
adoptar el comportamiento de Nuxt 4 antes de que esa versión mayor tuviera
un lanzamiento estable. En ese momento era la elección correcta.

Posteriormente, al instalar con `pnpm` en una máquina nueva, `pnpm`
resolvió la versión 3.21.8 (la más reciente de la línea 3.x permitida por
`^3.16.0`) y el servidor de desarrollo (`nuxt dev` / `pnpm dev`) fallaba
con:

```
ERROR  No entry found in rollupOptions.input
```

Esto **no era un error de configuración del proyecto** — es una regresión
real documentada en el repositorio de Nuxt
([nuxt/nuxt#35033](https://github.com/nuxt/nuxt/issues/35033),
[#35072](https://github.com/nuxt/nuxt/issues/35072)). El bug: una condición
demasiado amplia en `@nuxt/vite-builder` hace que el servidor de desarrollo
intente resolver un "entry point" de servidor incluso en modo SPA
(`ssr: false`, que este proyecto usa porque un juego no necesita
renderizado en servidor). Como no existe ese entry point en modo SPA, la
búsqueda falla. Solo afecta `nuxt dev` — los builds de producción
(`nuxt build` / `nuxt generate`) nunca se vieron afectados.

La solución fue doble:

1. **Migrar a la línea de paquete Nuxt 4 real** (`"nuxt": "4.4.8"`) en vez
   de seguir usando el shim de compatibilidad sobre Nuxt 3.x — ya no hay
   razón para mantenerlo ahora que Nuxt 4 tiene lanzamiento estable. Esto
   también permitió eliminar `future: { compatibilityVersion: 4 }` de
   `nuxt.config.ts`, que ya no es necesario.
2. **Fijar la versión exacta** en lugar de `^4.4.0`, porque la regresión
   fue confirmada específicamente en `4.4.5` y corregida en versiones
   posteriores — un rango `^` habría permitido que `pnpm`/`npm` reinstalen
   silenciosamente una versión rota en el futuro si Nuxt publica otra
   regresión similar antes de que este pin se revise manualmente.

**Antes de actualizar `nuxt` a una versión más nueva en el futuro:**
prueba `pnpm dev` (no solo `pnpm build`) en un entorno limpio antes de
hacer commit del cambio — este bug específico solo se manifiesta en el
servidor de desarrollo, así que un build exitoso no garantiza que el
desarrollo local funcione.

## 11. Sobre `pnpm-workspace.yaml` y la aprobación de scripts de instalación

Desde pnpm 10+, los scripts `postinstall`/`install` de las dependencias
están bloqueados por defecto (protección contra ataques de cadena de
suministro vía paquetes maliciosos en `node_modules`). El archivo
`pnpm-workspace.yaml` en la raíz del proyecto ya tiene pre-aprobadas las
cuatro dependencias que realmente necesitan ejecutar un script de
instalación (compilan binarios nativos o descargan binarios
específicos de la plataforma): `esbuild`, `@parcel/watcher`,
`unrs-resolver`, `vue-demi`. Si `pnpm install` en el futuro reporta una
dependencia nueva pendiente de aprobación, corre `pnpm approve-builds`,
revisa qué paquete es y por qué necesita ejecutar un script antes de
aprobarlo, y haz commit del cambio resultante en `pnpm-workspace.yaml`.

