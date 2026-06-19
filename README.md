# El Yiguirro Escribe

Juego educativo de gramática y escritura para estudiantes de primaria en
Costa Rica, gratuito y 100% en el navegador — sin instalación, sin cuentas,
sin costo.

El jugador acompaña al **Yiguirro** (*Turdus grayi*, ave nacional de Costa
Rica desde 1977) en un viaje por las siete provincias para ayudar a un
**Quetzal Resplandeciente** en peligro de extinción a regresar a su bosque
nuboso. Cada provincia es un mundo de juego con un reto gramatical distinto:
sílabas y palabras (San José), oraciones completas (Heredia, Guanacaste,
Puntarenas), y párrafos (Alajuela, Limón).

> **Estado del proyecto: MVP.** La mecánica de sílabas está completa y
> jugable de principio a fin para San José. El resto de provincias existen
> en el mapa pero reutilizan ese contenido como marcador de posición. Ver
> [`docs/architecture.md`](./docs/architecture.md), sección 7, para el
> detalle exacto de qué está implementado y qué está deliberadamente
> diferido.

## Stack técnico

| Pieza | Tecnología |
|---|---|
| Framework | Nuxt 4 (modo SPA) |
| UI | Vue 3 + `<script setup>` + TypeScript |
| Motor de juego | PixiJS v8 (WebGL, sin sprites externos en el MVP) |
| Estado | Pinia (mínimo, ver `docs/architecture.md`) |
| Estilos | SCSS con tokens de diseño |
| Persistencia | `localStorage` (cero backend, cero costo) |

## Requisitos previos

- **Node.js 20 o superior** — verifica con `node --version`
- **pnpm** — verifica con `pnpm --version`. Si no lo tienes:
  `npm install -g pnpm` (solo necesitas npm una vez, para instalar pnpm)

> Este proyecto también funciona con `npm` o `yarn` si los prefieres — solo
> sustituye `pnpm` por tu gestor de paquetes en los comandos de abajo. La
> única pieza específica de pnpm es `pnpm-workspace.yaml`, que puedes
> ignorar si usas otro gestor.

## Instalación y ejecución local

```bash
# 1. Clona o descomprime el proyecto, luego entra a la carpeta
cd el-yiguirro-escribe

# 2. Instala las dependencias
pnpm install

# 3. Levanta el servidor de desarrollo
pnpm dev
```

Abre **http://localhost:3000** en tu navegador. Los cambios en el código se
reflejan al instante (hot reload).

> **¿Viste un mensaje sobre "Ignored build scripts" o "approve-builds"
> durante `pnpm install`?** Es la medida de seguridad de pnpm que bloquea
> scripts de instalación de dependencias por defecto (protección contra
> cadena de suministro maliciosa). Este proyecto ya incluye
> `pnpm-workspace.yaml` con las cuatro dependencias necesarias
> pre-aprobadas, así que no deberías verlo. Si lo ves de todos modos (por
> ejemplo, tras añadir una dependencia nueva), corre `pnpm approve-builds`.

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo con hot-reload |
| `pnpm build` | Build de producción (servidor Node) |
| `pnpm generate` | Genera sitio **100% estático** en `.output/public` — este es el comando que usarás para desplegar gratis |
| `pnpm preview` | Sirve localmente el build de producción para probarlo antes de desplegar |
| `pnpm typecheck` | Verifica tipos de TypeScript en todo el proyecto sin compilar |
| `pnpm lint` | Revisa estilo de código |

## Estructura del proyecto

```
el-yiguirro-escribe/
├── app/
│   ├── assets/scss/        # Tokens de diseño y estilos globales
│   ├── components/
│   │   ├── game/            # GameCanvas.vue — el puente Vue ↔ PixiJS
│   │   └── ui/               # Header y futuros componentes de interfaz
│   ├── composables/         # usePixiGame.ts — ciclo de vida del motor
│   ├── game/
│   │   ├── data/              # words.ts — TODO el contenido educativo vive aquí
│   │   ├── engine/            # PixiGame.ts, SceneManager.ts
│   │   ├── entities/          # LetterTile.ts, YiguirroSprite.ts
│   │   ├── mechanics/         # DragDropSystem.ts, SyllableMechanic.ts
│   │   └── scenes/            # WorldMapScene, LevelScene, ResultsScene
│   ├── layouts/              # default.vue
│   ├── pages/                # index.vue (página única — el juego)
│   ├── stores/                # gameStore.ts (Pinia, deliberadamente mínimo)
│   └── types/                 # game.ts — todos los tipos TypeScript centralizados
├── docs/
│   └── architecture.md      # Por qué cada decisión técnica es como es
├── public/                  # favicon, robots.txt
├── nuxt.config.ts
├── package.json
└── tsconfig.json
```

Para entender **por qué** está organizado así — el sistema de escenas, por
qué Pinia se mantiene mínimo, cómo el arte pixel-art se genera por código en
lugar de usar imágenes — lee
[`docs/architecture.md`](./docs/architecture.md). Es la lectura obligatoria
antes de hacer cambios estructurales.

## Editar el contenido educativo (sin tocar código del motor)

Todo el contenido — palabras, sílabas, pistas, mensajes del Yiguirro — vive
en un solo archivo: `app/game/data/words.ts`. Añadir una palabra nueva no
requiere entender PixiJS ni TypeScript avanzado; solo seguir la forma de los
objetos ya existentes. Esto es intencional: un maestro colaborador debería
poder revisar o sugerir contenido directamente en este archivo.

**Antes de publicar contenido nuevo a estudiantes reales:** la división en
sílabas y el nivel de dificultad deberían ser revisados por un maestro de
primaria en ejercicio. El contenido actual es un punto de partida razonable,
no una validación pedagógica final.

## Despliegue gratuito (sin backend, sin servidor)

```bash
pnpm generate
```

Esto crea `.output/public` — una carpeta 100% estática que puedes subir a
cualquiera de estas opciones gratuitas:

**GitHub Pages**
1. Sube el proyecto a un repositorio de GitHub.
2. En la configuración del repositorio → Pages, selecciona la rama y
   carpeta donde está tu build, o usa una GitHub Action que corra
   `npm run generate` y publique `.output/public`.
3. Tu juego queda en `https://tuusuario.github.io/el-yiguirro-escribe/`.

**Netlify o Vercel**
1. Conecta tu repositorio de GitHub desde el panel de Netlify/Vercel.
2. Comando de build: `pnpm generate`
3. Carpeta de publicación: `.output/public`
4. Despliega — ambos ofrecen un plan gratuito más que suficiente para este
   proyecto.

Ningún paso de estos requiere tarjeta de crédito ni un servidor que pagar
mensualmente.

## Desarrollo continuo con Claude Code (opcional)

Si quieres seguir desarrollando con asistencia de IA directamente en tu
editor y con control de Git real (commits, push a GitHub) en lugar de
copiar y pegar código manualmente, **Claude Code** es la herramienta
indicada — corre en tu propia terminal, sobre tus propios archivos.

```bash
# Instalación nativa (recomendada, no requiere Node.js para el instalador)
curl -fsSL https://claude.ai/install.sh | bash

# Verifica la instalación
claude --version
```

> En Windows, sigue el instalador nativo para Windows desde la documentación
> oficial — el comando `curl` anterior es para macOS/Linux.
> Alternativa para cualquier sistema operativo con Node.js ya instalado:
> `npm install -g @anthropic-ai/claude-code`

Luego, desde la carpeta del proyecto:

```bash
cd el-yiguirro-escribe
claude
```

La primera vez te pedirá autenticarte (con tu cuenta de Claude si tienes
suscripción Pro/Max, o con una API key de
[platform.claude.com](https://platform.claude.com) si prefieres pago por
uso). Una vez dentro, puedes pedirle directamente cosas como *"añade 10
palabras nuevas a Heredia con la mecánica de oraciones"* o *"haz commit y
push de estos cambios"*, y Claude Code edita los archivos reales de este
repositorio y puede operar Git por ti. Para más detalle, consulta la
documentación oficial en
[docs.claude.com](https://docs.claude.com/en/docs/claude-code/overview).

## Hoja de ruta

En orden de prioridad según el plan original del proyecto:

1. Validar la mecánica de sílabas con un grupo pequeño de estudiantes reales
   y un maestro colaborador.
2. Curar contenido real (no marcador de posición) para Heredia y activar la
   mecánica de oraciones.
3. Sustituir el arte generado por código (`LetterTile`, `YiguirroSprite`)
   por un sprite-sheet pixel-art dibujado a mano.
4. Añadir sonido (efectos al acertar/fallar, música ambiental opcional).
5. Expandir a las provincias restantes y a la mecánica de párrafos.

## Licencia

Pendiente de decisión por el autor. Hasta entonces, todos los derechos
reservados — contacta al autor antes de redistribuir o reutilizar el
código o el contenido educativo.

## Autor

Jorge Chavarría — [GitHub](https://github.com/Jorchava) ·
[LinkedIn](https://linkedin.com/in/jorgechavarriachaves) ·
[Portfolio](https://jorchava.github.io)
