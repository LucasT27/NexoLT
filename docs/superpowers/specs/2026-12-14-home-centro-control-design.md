# Diseño: Home "Centro de control" de NexoLT

Fecha: 2026-12-14
Estado: aprobado por el dueño (2026-12-14)
Contexto de producto: [PRODUCT.md](../../../PRODUCT.md)

## 1. Intención

El sitio de NexoLT tiene que conseguir clientes para soluciones IT a medida (sistemas de gestión, automatizaciones, integraciones, webs). La mayoría de los visitantes va a llegar desde mails que el dueño envía según el rubro (talleres, consorcios, pymes que necesitan un ERP), con poco tiempo, algo de desconfianza y muchas veces desde el celular.

La home nueva reemplaza el enfoque actual (proyectos de clientes, varias páginas, estética clara) por una experiencia que:

1. Engancha en los primeros segundos con una escena 3D tipo "centro de control": los problemas del negocio entran, pasan por "tu sistema a medida" y salen ordenados.
2. Hace que el visitante se reconozca: elige su problema con sus propias palabras y ve una maqueta animada de cómo se vería resuelto.
3. Deja claro que todo es a medida: el visitante arma su propio sistema prendiendo y apagando módulos.
4. Lleva al contacto con el problema ya cargado.

## 2. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
- Que en menos de 5 segundos se entienda qué hace NexoLT y que se puede interactuar.
- Que el visitante encuentre su problema y vea una solución ilustrativa sin leer párrafos.
- Que el mensaje "todo se adapta a tu negocio" aparezca en cada ejemplo.
- Que contactar requiera el menor esfuerzo posible.
- Que la estructura permita sumar después páginas por rubro reutilizando las mismas piezas.

**No-objetivos (en esta etapa)**
- Páginas por rubro (talleres, consorcios, ERP pyme): se diseñan después, cuando se armen las campañas de mail.
- Blog, CMS, precios, panel de administración, backend propio.
- WhatsApp como canal de contacto (decisión pendiente del dueño).
- Apartado de empresas con las que trabajó NexoLT, con imágenes y validación de cada empresa: posible etapa futura, solo con permiso de cada una. En esta etapa no se muestran clientes.
- Página específica de CannaERP: el sitio general muestra un ERP genérico y lo que se puede hacer con él.

**Anti-objetivos (fracaso aunque funcione)**
- Que parezca un sitio genérico hecho con IA: gradientes violeta, Inter en todo, tarjetas dentro de tarjetas, ícono redondeado arriba de cada título, partículas de fondo sin significado.
- Que el 3D sea decoración: si la escena no cuenta "problemas → sistema → resultados", no va.
- Que el celular cargue lento o se trabe por la escena 3D.
- Mostrar clientes reales, cifras, testimonios o casos inventados.
- Que el visitante sienta que le venden un producto enlatado.

## 3. Restricciones

- Stack existente: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind 3, framer-motion ya instalado, deploy en Netlify con `@netlify/plugin-nextjs`. No se cambia de framework.
- Contacto por Formspree (endpoint actual en `src/app/contact-form.tsx`).
- NexoLT es una sola persona y el sitio es anónimo: sin nombre ni foto del dueño, sin insinuar equipo.
- Voz neutral centrada en el visitante: imperativos en voseo ("Elegí", "Contá", "Escribí"), sin "nosotros" ni primera persona ("yo", "Contame", "Cómo trabajo").
- Sin cifras, clientes, testimonios ni logos inventados. Se eliminan las estadísticas actuales (`stats` en `data.ts`).
- Español rioplatense (voseo) con tildes correctas. El contenido actual tiene tildes faltantes: el contenido nuevo no.
- Reglas de `AGENTS.md`: todo responsive, formularios validados, estados loading/empty/error/success en componentes importantes, QA antes de cerrar.
- Respetar `prefers-reduced-motion` en todas las animaciones.
- Dirección visual elegida por el dueño: "Centro de control" (ver sección 6).

## 4. Enfoques considerados

| Enfoque | Qué es | A favor | En contra |
|---|---|---|---|
| A · Liviano y fluido | Diagramas y maquetas en SVG/HTML animados con framer-motion | Rápido en celular, sin dependencias nuevas, reutilizable | Menos impacto inicial |
| **B · Con capa 3D (elegido)** | Lo mismo que A, más una escena 3D en el arranque | Máximo impacto en los primeros segundos | +200–300 KB, riesgo en celulares de gama media, necesita versión alternativa, el 3D de fondo es un cliché de sitios IA |
| C · Relato fijado al scroll | La sección de problemas queda fija y avanza con el scroll | Muy inmersivo en escritorio | Secuestra el scroll en celular, el visitante apurado no puede saltar |

**Elegido: B**, por decisión del dueño, que prioriza el impacto inicial. Para contener sus riesgos, este diseño fija:
- La escena 3D no es decorativa: es el diagrama "problemas → tu sistema → resultados" de la dirección A, llevado a tres dimensiones.
- Se carga después del primer pintado y nunca bloquea el contenido.
- Existe una versión 2D (SVG animado) que se usa como cartel mientras carga y como alternativa permanente en los casos de la sección 7.3.
- Las secciones 2 a 6 usan el enfoque A (SVG/HTML + framer-motion).

## 5. Estructura del sitio

**Rutas que quedan**
- `/` (home nueva, secciones 01 a 06)
- `/contacto` (formulario completo, misma lógica que la sección 06)

**Rutas que se eliminan, con redirección permanente (301)**
| Ruta vieja | Destino |
|---|---|
| `/soluciones` | `/#problemas` |
| `/integraciones` | `/#problemas` |
| `/rubros` | `/#rubros` |
| `/implementacion` | `/#proceso` |
| `/proyectos` | `/` |

**Navegación del header:** Problemas · A medida · Proceso · Rubros · botón "Contá tu problema" (lleva a `#contacto`). En celular, menú compacto.

**Footer:** marca, slogan "Si tiene solución, no es un problema.", Instagram, LinkedIn, link a contacto. Sin cifras.

## 6. Dirección visual (decidida)

Base "cibernética profesional", dirección "Centro de control", elegida entre tres maquetas:
- Fondo azul noche (aprox. `#060a13`) con una grilla técnica sutil que se desvanece hacia los bordes.
- Acento principal cian (aprox. `#38bdf8`); rojo apagado para "problema/caos" y verde para "resuelto". Esos tres significados de color se mantienen en todo el sitio.
- Estética de tablero vivo: líneas finas, datos que circulan, etiquetas técnicas pequeñas.
- Serio y profesional, no "gamer" ni "hacker".
- Logo en la web: el logotipo "Nexo**LT**" lleva el "LT" en cian. El verde de marca anterior (`#007d5b`) deja de usarse en el sitio; en el sitio, verde significa solo "resuelto". Instagram y los mails pueden actualizarse después para coincidir.

Referencia: `.superpowers/brainstorm/350-1797293462/content/estetica-base.html` (opción A).

La tipografía no se hereda: el sitio actual usa Inter, Manrope y Geist, y la regla es no caer en las fuentes genéricas. Ver sección 10.

## 7. Secciones de la home

Todas las secciones comparten un estado: **el problema elegido**. Elegirlo en cualquier lugar (01, 02 o por URL) actualiza la escena del arranque, la simulación y el formulario de contacto.

Además, la URL acepta `?problema=<id>` (por ejemplo `/?problema=stock#problemas`), para que los mails por rubro puedan llevar al visitante directo a su problema.

### 7.1 Catálogo de problemas (contenido base)

Vive en `src/app/data.ts`. Cada problema tiene: `id`, la frase del visitante, el tipo de solución, qué "entra" al sistema (el caos), qué "sale" (los resultados), los módulos sugeridos y la secuencia de eventos de la simulación.

| id | Frase del visitante | Solución ilustrada |
|---|---|---|
| `stock` | El stock nunca coincide | Gestión de stock, ventas y caja |
| `planillas` | Todo vive en planillas y WhatsApp | Sistema centralizado con avisos automáticos |
| `repetitivo` | Pierdo horas en tareas repetitivas | Automatización de pasos y avisos |
| `online` | No me encuentran ni me compran online | Web comercial o tienda online con cobro |
| `integraciones` | Mis herramientas no se hablan | Integración entre MercadoLibre, MercadoPago, planillas y sistema |
| `turnos` | Turnos y órdenes de trabajo en papel | Sistema de turnos y órdenes (talleres, servicios) |
| `consorcios` | Expensas y reclamos por todos lados | Gestión de consorcios: expensas, reclamos, avisos |

Todos los datos de las maquetas son ficticios y genéricos (sin nombres de negocios reales).

Cada problema tiene sus módulos sugeridos dentro de la lista de la sección 7.5 (por ejemplo `consorcios` → Expensas, Reclamos, Avisos por WhatsApp; `integraciones` → Integraciones, Ventas, Stock). Las campañas de mail eligen el `?problema=` que mejor representa a su rubro; la campaña actual (asociaciones y clubes) usa un problema genérico de ERP como `planillas`.

### 7.2 Sección 01 · Arranque "Centro de control" (3D)

- Titular, bajada corta y dos acciones: "Contá tu problema" (a `#contacto`) y "Ver cómo se resuelve" (a `#problemas`).
- Escena 3D: un plano de grilla en perspectiva. A la izquierda, fragmentos del problema (en rojo apagado) que viajan por trazos de luz hacia un núcleo central "Tu sistema a medida" (cian); del núcleo salen los resultados (en verde).
- Debajo del titular, chips con 4 a 7 problemas. Tocar uno cambia qué entra y qué sale de la escena, con una transición visible.
- Interacción: la escena reacciona levemente al mouse (parallax). En celulares potentes que muestran 3D, solo la animación propia, sin giroscopio.
- La escena nunca tapa el texto ni compite con el titular por legibilidad.

### 7.3 Escena 3D: carga y versión alternativa

- Librerías: `three` + `@react-three/fiber` (+ `@react-three/drei` solo si hace falta). Se cargan con import dinámico, sin SSR, después del primer pintado.
- Mientras carga: se ve la versión 2D (SVG animado del mismo diagrama). El cambio de 2D a 3D es un fundido, sin saltos de layout.
- **Regla de prioridad (decidida por el dueño): si el 3D choca con que el sitio cargue rápido en un celular común, gana la rapidez.** El 3D se carga solo en computadoras y en dispositivos con capacidad suficiente; celulares y tablets de gama media o baja ven siempre la versión 2D animada.
- Se queda en 2D de forma permanente si:
  - el dispositivo no alcanza el umbral de capacidad (criterio con `navigator.deviceMemory`, `navigator.hardwareConcurrency` y tamaño de pantalla; valores concretos en manos de quien construye),
  - `prefers-reduced-motion: reduce` (en ese caso, además, el 2D queda quieto),
  - no hay WebGL disponible o falla la inicialización,
  - el navegador pide ahorro de datos (`Save-Data`),
  - los cuadros por segundo caen de forma sostenida en los primeros segundos (umbral a definir por quien construye, ver sección 10).
- La escena se pausa cuando sale de pantalla y cuando la pestaña no está visible.
- Presupuesto: la escena no puede empeorar el LCP; el LCP es el titular, no el canvas.

### 7.4 Sección 02 · "¿Qué te pasa hoy?" (`#problemas`)

- A la izquierda, la lista de problemas (grupo de opciones con selección única, accesible por teclado).
- A la derecha, una maqueta de sistema con datos ficticios y un interruptor "Antes / Con sistema":
  - **Antes:** el caos animado (mensajes que se acumulan, una planilla con celdas en conflicto, anotaciones sueltas), siempre ligado al problema elegido.
  - **Con sistema:** la maqueta funcionando con la secuencia de eventos del problema (por ejemplo: venta registrada → stock baja → aviso por WhatsApp → caja actualizada).
- Al entrar en pantalla se reproduce sola una vez (de "Antes" a "Con sistema"); después la controla el visitante.
- Etiqueta visible: "Ejemplo ilustrativo. Se diseña a medida de tu negocio."
- Acción al pie: "Me pasa esto" lleva al contacto con el problema cargado.
- En celular: lista horizontal deslizable arriba y maqueta abajo, en formato de pantalla de celular.

### 7.5 Sección 03 · "Armalo a tu manera" (`#a-medida`)

- Módulos que se prenden y apagan: Stock, Ventas, Caja, Clientes, Socios, Turnos, Órdenes de trabajo, Expensas, Reclamos, Facturación, Reportes, Avisos por WhatsApp, Integraciones, Tienda online. La lista es abierta: se pueden sumar módulos si un problema lo necesita.
- Los módulos prendidos forman parte del estado compartido y viajan con la consulta (sección 7.8).
- Con el problema elegido, arrancan prendidos sus módulos sugeridos.
- La maqueta se arma en vivo: el menú lateral y el tablero cambian según los módulos prendidos.
- Estado vacío (ningún módulo): la maqueta invita a prender uno.
- Cierre: "Esto es un ejemplo. El tuyo se diseña con vos." + acción al contacto.

### 7.6 Sección 04 · "Cómo es el proceso" (`#proceso`)

- Cuatro pasos: Diagnóstico, Diseño, Desarrollo, Acompañamiento. Una línea por paso, con voz neutral centrada en el visitante (qué recibe en cada paso), sin "equipo", sin "agencia" y sin primera persona.
- Los pasos se iluminan en secuencia al hacer scroll (sin fijar el scroll).
- Puede incluir preguntas frecuentes breves (las actuales de `faqs` corregidas), sin precios ni plazos inventados.

### 7.7 Sección 05 · "Pensado para tu rubro" (`#rubros`)

- Lista de rubros: talleres, consorcios, comercios, servicios, distribución, asociaciones y clubes (ajustable). "Asociaciones y clubes" se presenta de forma genérica (gestión de socios, pedidos, stock), sin mencionar CannaERP.
- Por ahora sin páginas propias: cada rubro selecciona el problema más cercano y lleva a `#problemas`.
- Cierre: "¿Tu rubro no está? Escribí igual."
- No afirmar experiencia con rubros puntuales.

### 7.8 Sección 06 · Contacto (`#contacto`) y página `/contacto`

- Campos: Nombre, Email, Problema (desplegable con el catálogo + "Otro"), Mensaje.
- El problema llega precargado desde el estado compartido o desde `?problema=`.
- Se envía a Formspree con estos campos extra, ocultos para el visitante:
  - `problema`: el problema elegido,
  - `modulos`: los módulos prendidos en la sección 03 (si tocó alguno),
  - `origen`: de dónde llegó (`utm_source`/`utm_campaign` o `?origen=` del link del mail).
- Sin scripts de analítica ni cookies.
- Mantiene: validación, campo trampa anti-bots, estados enviando / error / enviado.
- Muestra también Instagram y LinkedIn.

## 8. Qué se elimina o reemplaza del código actual

- Páginas: `soluciones`, `rubros`, `integraciones`, `implementacion`, `proyectos`.
- Componentes de casos y demos de proyectos (`model-case-tabs.tsx`, `model-case-demo.tsx`), el diagnóstico actual (`home-diagnostic.tsx`, reemplazado por la sección 02), `solutions-bento.tsx`.
- Componentes de 21st/shadcn que dejen de usarse (tubelight navbar, display-cards, expandable-tabs, bento-grid): se borran si no tienen uso en el diseño nuevo.
- En `data.ts`: `stats`, `projects`, `modelCases` y todo contenido que dependa de las páginas eliminadas.
- `globals.css`: se reemplaza el sistema visual claro por el de la dirección "Centro de control".
- Metadata SEO/OG: se actualiza (título, descripción, imagen social acorde a la nueva estética).

## 9. Calidad y verificación

- `npm run build` sin errores y `npm audit --audit-level=moderate` limpio.
- QA en navegador a 1440, 1024, 768 y 390 px: sin desborde horizontal, sin errores de consola.
- Escena 3D probada en: escritorio, celular emulado, `prefers-reduced-motion`, WebGL deshabilitado.
- Lighthouse en celular: rendimiento ≥ 85, accesibilidad ≥ 95; LCP < 2,5 s.
- Teclado: todo lo interactivo se puede usar y se ve el foco.
- Revisión con `/impeccable audit` y `/impeccable critique`, y revisión de animaciones con `review-animations`.
- Reporte de la tarea en `docs/25-...md` y README actualizado (rutas y dependencias nuevas).

## 10. Qué queda en manos de quien construye

- Tipografía: elegir fuentes con carácter, alejadas de Inter/Geist/Manrope y de las elecciones genéricas, coherentes con un tablero técnico profesional.
- Textos finales de cada sección, dentro de las reglas de PRODUCT.md.
- Composición exacta de la escena 3D (cantidad de elementos, cámara, materiales, iluminación), mientras cuente "problemas → sistema → resultados".
- Umbrales concretos para pasar a 2D: capacidad del dispositivo y caída de cuadros.
- Diseño interno de las maquetas (pantallas, tablas, tarjetas) y de las secuencias de eventos por problema.
- Orden fino de componentes y estructura de carpetas dentro de `src/`.
- Imagen social (OG) nueva.

## 11. Decisiones tomadas por quien diseñó (a revisar por el dueño)

- Voz neutral sin primera persona: el dueño pidió anonimato, y un "yo" sin nombre se siente raro, mientras que "nosotros" insinúa un equipo.
- Lista de módulos abierta, con Socios, Expensas, Reclamos e Integraciones agregados para cubrir todos los problemas.
- `modulos` y `origen` viajan con la consulta, sin analítica ni cookies.
- "Asociaciones y clubes" como rubro genérico, y la campaña actual apunta a `?problema=planillas`.
- Las rutas viejas redirigen a secciones de la home en vez de dar error 404.
