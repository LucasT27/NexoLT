# 25 - Reporte home "Centro de control"

Fecha: 2026-12-15
Rama: `feat/home-centro-control`

## Objetivo

Rehacer la home de NexoLT como un "centro de control": el visitante elige el problema que tiene hoy, ve cómo se ordena con un sistema a medida, arma su sistema con módulos y escribe con el problema ya cargado. Sin proyectos de clientes: soluciones genéricas para pymes, con estética técnica y sobria. Esta tarea cierra el trabajo con la imagen social, la metadata, la documentación y la QA completa.

## Archivos creados/modificados

Esta tarea (10):

- Creados
  - `src/app/opengraph-image.tsx`: imagen social 1200×630 con `next/og` (grilla oscura, logo con "LT" en cian, titular, eslogan y un motivo problema → sistema → resultado). Se genera en el build.
  - `src/app/contacto/opengraph-image.tsx`: la misma imagen para `/contacto` (al definir su propio `openGraph`, Next deja de heredar la imagen de la raíz).
  - `src/app/icon.svg`: favicon con las letras "LT". Antes `/favicon.ico` daba 404 y dejaba un error en la consola.
  - `src/lib/metadata.ts`: campos de Open Graph que comparten todas las rutas.
  - `src/app/metadata.test.ts`: tests de la metadata de la raíz, la home y `/contacto`, y de qué fuente se precarga.
  - `src/app/opengraph-image.test.ts`: `/contacto` usa la misma imagen que la raíz, y la imagen se genera aunque no se pueda bajar la fuente.
  - `docs/25-reporte-home-centro-control.md`: este reporte.
- Modificados
  - `src/app/layout.tsx`: metadata sin el jpg viejo; la imagen sale de la convención de archivos. JetBrains Mono ya no se precarga (solo Archivo, la fuente del titular).
  - `vitest.setup.ts`: el stub de canvas se aplica solo cuando hay DOM (el test de la imagen corre en entorno node).
  - `src/app/page.tsx`: canonical `/` (los links de los mails agregan `?problema=`, `?origen=` y `utm_*`).
  - `src/app/contacto/page.tsx`: canonical `/contacto` y `openGraph` propio (título, descripción y URL).
  - `src/components/hero/hero-section.tsx` y `src/app/globals.css`: el titular es un solo bloque de texto con saltos generados (ver "LCP" abajo). El texto del h1 no cambió.
  - `README.md`: reescrito (stack, estructura, rutas, parámetros, redirecciones, 3D, tests, deploy, rollback).
  - `package-lock.json`: `npm audit fix` (Next 15.5.19 → 15.5.29 y dependencias transitivas). `package.json` no cambió.
- Borrados
  - `components.json`: config de shadcn sin uso.
  - `public/assets/social/og-image.jpg`: la reemplaza la imagen generada.

Toda la rama (tareas 1 a 10), resumida: catálogos tipados de contenido (`src/content`), estado compartido del problema con parámetros de URL (`src/lib/problem-state.tsx`, `src/lib/url-params.ts`), sistema visual y redirecciones, hero con diagrama 2D y escena 3D opcional, simulador antes/después (§02), configurador de módulos (§03), proceso + FAQ, rubros y contacto con formulario validado (Formspree).

## Qué se implementó

- **Imagen social**: `og:image` y `twitter:image` con tamaño, tipo y texto alternativo, en `/` y en `/contacto`. Usa Archivo, bajada de Google Fonts en el build. Si la API de fuentes de Google (CSS2) responde con error o no contesta a tiempo, la imagen sale con la fuente por defecto de `next/og` y el build sigue. Sin red, en cambio, el build se corta antes: `next/font` también baja de Google Fonts las fuentes del sitio.
- **Metadata**: `metadataBase` `https://nexolt.netlify.app`, Open Graph común (`siteName`, `locale es_AR`, `type website`), canonical por página, `summary_large_image` en Twitter.
- **LCP**: el elemento LCP medido por Lighthouse pasó de ser el párrafo de introducción a ser el titular. Las dos frases del h1 eran dos `span` en bloque y Chrome las medía por separado (cada una más chica que el párrafo). Ahora son inline con saltos generados por CSS, así el titular es un solo bloque. Los cortes de línea quedan igual que antes: "Dejá las planillas. / Tu negocio en / un solo sistema." en 390, 768, 1024 y 1440 px.
- **Seguridad de dependencias**: `npm audit` pasó de 8 vulnerabilidades (1 crítica en Next, 5 altas, 2 moderadas) a 0 con `npm audit fix`, sin `--force`.
- **README** al día con el stack real y con los comandos.

## Cómo probarlo

```bash
npm install
npm test                 # 18 archivos, 144 tests
npx tsc --noEmit
npm run build
npm run start            # http://localhost:3000
```

Resultados de esta tarea:

| Chequeo | Resultado |
| --- | --- |
| `npm test` | 17 archivos, 132 tests pasan. Vitest muestra el aviso "The `runner` config loader is deprecated and will be removed in Vite 9": es conocido y no se cambió. |
| `npx tsc --noEmit` | Sin errores. |
| `npm run build` | OK. `/` 52,8 kB (161 kB de primera carga), `/contacto` 1,25 kB (109 kB), `/opengraph-image`, `/contacto/opengraph-image`, `/icon.svg`. |
| `npm audit --audit-level=moderate` | 0 vulnerabilidades. |
| `impeccable detect src/` | Sin hallazgos. En la página renderizada marca "cards anidadas" en los fragmentos del simulador y en el marco del teléfono: falsos positivos (son la ilustración del caos y el marco del dispositivo). |

QA en el navegador (build de producción, Chrome sin interfaz, 1440, 1024, 768 y 390 px; 768 y 390 con táctil):

- Sin scroll horizontal en `/` ni en `/contacto`. Tampoco en 320 y 360 px.
- Sin errores en la consola ni avisos de hidratación.
- Todo se usa con teclado: salto al contenido, menú móvil (Enter, Tab, Escape), chips del hero, selector de problemas (flechas, Inicio, Fin), Antes/Con sistema, "Me pasa esto", módulos, FAQ, rubros y formulario (errores, foco en el primer campo inválido, error de red que conserva el texto, envío correcto). Los envíos se respondieron localmente: nunca llegaron a Formspree.
- Redirecciones 308: `/soluciones` y `/integraciones` → `/#problemas`, `/rubros` → `/#rubros`, `/implementacion` → `/#proceso`, `/proyectos` → `/`.
- `/?problema=turnos#problemas` llega con "Turnos y órdenes de trabajo en papel"; `/?problema=STOCK%20` elige stock; `/?problema=xyz`, `?problema=` vacío y un escape roto cargan el estado por defecto.
- 3D en 1440 y 1024 con puntero fino. En 390 y 768 táctil, y en 1440 con movimiento reducido, queda el diagrama 2D y no se piden los 5 chunks de la escena 3D.
- Perder el contexto WebGL (`WEBGL_lose_context`) o bloquear el chunk 3D deja el diagrama 2D visible, con la misma altura.
- Movimiento reducido: nada se mueve en la primera pantalla y el simulador arranca en "Con sistema".
- Interrupciones rápidas (clics cada 30 a 40 ms en chips, problemas, vistas y módulos): el estado final es correcto y no queda ningún elemento invisible o duplicado.

Lighthouse mobile contra un build de producción limpio, con el código final (`npx lighthouse@12`, modo por defecto):

| Corrida | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | Elemento LCP |
| --- | --- | --- | --- | --- | --- | --- |
| fix1-1 | 94 | 100 | 100 | 100 | 2,88 s | `h1#hero-title` |
| fix1-2 | 94 | 100 | 100 | 100 | 2,86 s | `h1#hero-title` |
| fix1-3 | 92 | 100 | 100 | 100 | 3,02 s | `h1#hero-title` |
| fix1-4 | 93 | 100 | 100 | 100 | 2,86 s | `h1#hero-title` |
| fix1-5 | 93 | 100 | 100 | 100 | 2,86 s | `h1#hero-title` |
| **Mediana** | **93** | **100** | **100** | **100** | **2,86 s** | titular |

Desglose del LCP (mediana): TTFB 0,45 s y "render delay" 2,41 s. Las corridas anteriores (7 a 12) dieron lo mismo: rendimiento 92 a 94, LCP 2,9 s. Con estrangulamiento real (`--throttling-method=devtools`) el LCP medido fue 2,1 a 2,2 s en una primera tanda, con un build anterior (rendimiento 89 a 94), y 2,4 a 2,9 s en la última (rendimiento 73 a 76), con un juego abierto en la misma PC. Ese modo depende mucho de la carga de la máquina.

## Riesgos o pendientes

- **LCP simulado de 2,86 s, por encima de la meta de 2,5 s.** El cálculo simulado de Lighthouse pone en el camino del LCP todo lo que termina de bajar antes del primer cuadro. En estas pruebas eso es todo: unos 318 kB (169 kB de JS y 128 kB de fuentes) terminan en los primeros 210 ms y el primer cuadro llega entre 0,4 y 0,9 s. A la velocidad simulada (1,47 Mbps) bajar eso lleva unos 1,8 s, más 0,45 s de TTFB. Se probaron estos recortes, cada uno con 3 corridas:
  - No precargar JetBrains Mono: queda aplicado. En Lighthouse no cambia el número, porque la fuente igual se pide antes del primer cuadro. Sí evita que compita con Archivo en el build de Netlify.
  - framer-motion con `LazyMotion` + `m`: descartado. El configurador anima el layout, así que necesita `domMax`, que pesa lo mismo que `motion`. Cargarlo aparte bajó el JS inicial de 44 a 35 kB, pero sumó un chunk de 14 kB que también baja antes del primer cuadro: LCP 3,11 s contra 3,01 s sin el cambio.
  - CSS inline (`experimental.inlineCss`): descartado, el LCP no cambió (3,01 s, igual que sin el cambio).
  - `content-visibility` en las secciones de abajo: descartado. Bajó el trabajo del hilo principal de 3,6 a 2,5 s, pero el LCP quedó en 2,86 s, porque lo frena la red y no la CPU.
- **Precarga de fuentes en builds de Windows**: Next 15.5 no precarga las fuentes de `next/font` cuando se compila en Windows (el plugin busca la ruta del loader con `/` y Windows usa `\`). En Linux, por ejemplo en Netlify, sí las precarga. Probado con un parche temporal, sin commitear: el FCP baja de 1,7 a alrededor de 1,0 s y el LCP simulado queda en 3,0 s.
- **Qué falta para llegar a 2,5 s**: sacar unos 80 a 100 kB de lo que baja antes del primer cuadro. Las opciones que quedan cambian el diseño o el código de forma más grande y necesitan aprobación: un Archivo propio recortado a los rangos de peso y ancho que se usan (hoy 88 kB), cambiar la fuente mono por una del sistema (40 kB), o pasar las animaciones de framer-motion a CSS (44 kB). Conviene medir antes en Netlify, que usa HTTP/2 y brotli; en local es HTTP/1.1 con gzip.
- **Texto agrandado por el usuario.** Con el tamaño de letra del navegador en 20 o 24 px aparece scroll horizontal en el marco de teléfono de los mockups (320 y 390 px), en las tarjetas del configurador (1024 px con 24 px) y en 768 px. Con el tamaño normal y con zoom no pasa. El titular sí se corrigió en esta tarea.
- **Foco en la tira de módulos del celular**: al tabular, un módulo cortado en el borde no se desplaza entero a la vista.
- **CLS 0,011**: el "LT" del logo se corre un poco cuando carga la fuente. Está muy debajo del límite de 0,1.
- **Formulario**: falta una prueba real contra Formspree desde el sitio publicado. Le llega un mail al dueño, así que la hace él.
- **Assets viejos sin uso** en `public/assets` (`css/styles.css`, `js/main.js`, `images/*`): se pueden borrar en otra tarea.
- **Pendientes de producto**:
  - Páginas por rubro (talleres, consorcios, comercios, servicios, distribución, asociaciones y clubes).
  - WhatsApp como canal de contacto.
  - Alinear los colores de Instagram y de los mails con la paleta nueva.
  - Apartado futuro de empresas que trabajaron con NexoLT, solo con su permiso.
- **Propuestas de texto para revisar con el dueño** (no se cambiaron; la de rubros se aplicó en la ronda final, ver abajo):
  - FAQ: "Sí. El alcance se adapta…" afirma demasiado; y "APIs" es jerga para el público.
  - Distribución y Asociaciones y clubes muestran la misma frase ("Todo vive en planillas y WhatsApp"). Una de las dos podría usar "Mis herramientas no se hablan".

## Ronda final de correcciones

Después de la revisión completa de la rama (2026-12-15):

- **Hero en celulares**: debajo de 768 px los chips no se muestran (decisión del dueño): el selector de §02, justo después, es el que elige el problema. La grilla del hero queda con dos filas, así no sobra espacio debajo del diagrama. `?problema=` sigue llegando al diagrama. Tablets y computadoras mantienen los chips.
- **Formulario**: al enviar con errores, los mensajes quedan aplicados antes de mover el foco al primer campo inválido, así un lector de pantalla llega a un campo que ya dice qué está mal.
- **Módulos en la consulta**: `modulos` viaja solo si el visitante tocó algún módulo en §03 (spec 7.8, "si tocó alguno"). Elegir un problema sin tocar módulos manda el problema y `modulos` vacío.
- **Escena 3D**: el canvas ya no toma el puntero (r3f le ponía `pointer-events: auto`); el parallax sigue funcionando porque escucha en `window`. El monitor de cuadros lentos no mide los dos primeros cuadros (compilación de shaders), que en una GPU integrada débil podían forzar el 2D sin motivo; ahora es una función pura con tests (`createFrameMonitor` en `src/lib/capability.ts`).
- **Mismo ciclo en 2D y 3D**: los tiempos del ciclo (duración, llegada al núcleo, salida, destello) viven en `src/components/hero/flow-timing.ts`.
- **Header en `/contacto`**: "Contá tu problema" va a `#contacto` de la misma página en lugar de recargar la home. Los links a secciones de la home usan `next/link`, una navegación del lado del cliente que conserva el problema elegido, los módulos y el origen.
- **Proceso**: los pasos esperan el primer aviso del observer antes de atenuarse, así `/implementacion` (que redirige a `/#proceso`) ya no hace el parpadeo encendido → apagado → encendido.
- **Rubros**: la bajada dice "Elegí el tuyo y mirá un problema típico." y la etiqueta de cada rubro pasa de "Se suele decir" a "Problema típico", sin afirmar frecuencias.
- **Imagen social**: usa las dos variantes de Archivo o ninguna (con una sola mezclaba fuentes y le faltaban caracteres). El titular sale de `src/content/site.ts`, el mismo texto que el h1.
- **Netlify**: encabezados de seguridad básicos para todas las rutas (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, todavía sin CSP) y Node 22 fijado con `NODE_VERSION`. El README pide Node 20.9 o superior (lo exige `sharp`).
- **Orden**: `*.tsbuildinfo` en `.gitignore`, `PRODUCT.md` apunta a `src/content/`, se borró la clase `.tabular` sin uso y dos detalles de código.

Resultado: 18 archivos y 144 tests pasan, `npx tsc --noEmit` y `npm run build` sin errores.

## Siguiente paso recomendado

1. Merge a `main`.
2. Deploy en Netlify, Lighthouse contra la URL publicada, revisar con `curl -I` que lleguen los encabezados nuevos y una consulta de prueba del dueño por el formulario.
3. Revisar las propuestas de texto que quedan y empezar por las páginas por rubro.
