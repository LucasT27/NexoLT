# Sitio SDT con estructura de portafolio: diseño

Fecha: 2026-12-15. Aprobado por el dueño en la conversación ("Sí, así").
Rama: `feat/home-centro-control` (PR #1 abierto, sin mezclar). Este diseño reemplaza buena parte de `2026-12-14-home-centro-control-design.md` y se apoya en lo decidido en `docs/26-decisiones-y-pendientes-home.md` (fase 1 anti-IA, marca SDT y paleta).

## Intención

El sitio de SDT (antes NexoLT) pasa a tener la estructura de un estudio de software con trabajos reales:
- servicios;
- páginas por solución;
- portafolio de proyectos reales;
- logos de clientes;
- contacto.

La referencia es osole.com.ar. Lo que el dueño valoró de ella es que se ve como una empresa real con trabajos reales, y eso le da confianza a quien llega desde un mail frío, muchas veces en el celular.

Se toma de osole la **estructura** y la **interacción del portafolio**: lista de proyectos, cada uno dentro de un marco de navegador y otro de teléfono que se recorren con el mouse o el dedo. No se toman su código, sus textos, sus imágenes ni su estética. Osole es un competidor del mismo mercado, y la copia se notaría.

## Objetivos

- Mostrar los proyectos reales del dueño como prueba, en el formato de portafolio con marcos de compu y celular.
- Ordenar la oferta en cuatro soluciones con página propia, para quien quiere ver más que la portada. Los mails fríos por rubro siguen llevando a la portada con `?problema=` (ver Decisiones de la revisión previa).
- Conservar el simulador "¿Qué te pasa hoy?", que es lo más original del sitio, y su estado compartido (`?problema=`, `origen`).
- Mantener lo ganado: la marca SDT, la paleta del logo, la voz, la fase 1 sin cromo de plantilla, la velocidad y la accesibilidad.

## No objetivos

- No se inventan proyectos, clientes, logos, cifras ni testimonios. Si no hay datos reales cargados, la sección correspondiente no se muestra.
- No hay blog, panel de administración ni CMS. Los proyectos se cargan como datos en el código.
- El dominio, las redes y el envío real del formulario siguen como pendientes del dueño (docs/26).

## Anti-objetivos (sería un fracaso aunque funcione)

- **Que parezca un clon de osole:** mismos textos, misma paleta verde, foto de stock en el hero, etiquetas "// ..." en mono, tarjetas numeradas, todo apareciendo al hacer scroll.
- **Volver al molde que sacó la fase 1:** grilla de fondo, etiquetas mono decorativas, cuatro tarjetas iguales con ícono, flechas en todo.
- **Que el hero con capturas de proyectos empeore la velocidad en el celular,** por ejemplo que una imagen pesada pase a ser el elemento LCP.
- **Mostrar datos de clientes de los clientes en las capturas.**

## Restricciones

- **Marca:** en el sitio solo dice "SDT", nunca el significado de la sigla. El logo es `public/brand/sdt-logo.svg`.
- **Paleta:** la del logo, con los tokens actuales de `globals.css` (marino #23335D, cian #2BC6E9, petróleo #0878A0). Rojo es caos, cian es sistema, verde es resultado. Todo cumple WCAG AA.
- **Voz:** voseo, impersonal, sin "nosotros" ni primera persona, sin promesas nuevas (precios, plazos, garantías, tiempos de respuesta). Ver PRODUCT.md.
- **Proyectos y logos de clientes:** solo se muestran los que el dueño cargue con el OK del cliente. Cada registro lleva una marca explícita de publicación, y si no la tiene, no se muestra.
- **Stack:** Next.js 15 App Router + TypeScript + Tailwind 3 / `globals.css` + framer-motion, y Vitest para los tests.
- **Rendimiento:** el LCP sigue siendo texto del servidor (el h1 del hero). Las imágenes van optimizadas (WebP/AVIF, tamaños declarados) y las capturas largas del portafolio se cargan en diferido. Sin desborde horizontal a 390, 768 y 1440 px.
- **Accesibilidad:** el recorrido de las capturas también funciona con teclado y con el dedo, y respeta `prefers-reduced-motion`. Los marcos tienen nombre accesible ("Captura de <proyecto> en compu/celular").

## Enfoques considerados

| Enfoque | Qué gana | Qué pierde |
|---|---|---|
| **A. Conservar el simulador y sacar 3D, configurador y rubros** (elegido) | Lo más original del sitio se queda. El portafolio ocupa el lugar del 3D como prueba. Sale three.js y la página pesa menos. | Se pierde el configurador de módulos. |
| B. Sacar todo lo interactivo | Lo más parecido a osole. | El sitio queda igual a cualquier otro de software a medida. |
| C. Conservar todo y sumar lo nuevo | No se pierde nada. | La página queda muy larga para el celular y repite ideas. |

## Diseño

### Portada (`/`)
1. **Encabezado:** logo SDT; navegación Servicios, Proyectos, Proceso, Contacto; botón para escribir, que sigue siendo "Contá tu problema". En el celular, el menú se comporta como hoy.
2. **Hero:** se mantiene el titular "Dejá las planillas. Tu negocio en un solo sistema." con su bajada, los botones y la línea "La misma persona que lee tu consulta…".
   - A la derecha va el proyecto destacado (`featured`), dentro de los marcos de compu y celular.
   - Si todavía no hay proyectos publicados, queda el diagrama 2D actual. No se inventa un proyecto.
   - En el celular, los marcos van debajo del texto, o solo el de teléfono si no entran los dos.
3. **Servicios:** cuatro soluciones, cada una con el problema que resuelve en palabras del cliente y un link a su página:
   - sistemas de gestión;
   - integraciones;
   - webs y tiendas;
   - automatizaciones.

   No van como cuatro tarjetas iguales con ícono: la jerarquía y la composición tienen que ser propias.
4. **Proyectos:** el portafolio.
   - **Escritorio:** lista de proyectos a la izquierda (nombre + dominio o tipo); a la derecha el marco de navegador y, encimado, el de teléfono, con la captura del proyecto elegido.
   - **Recorrido:** pasando el mouse sobre la pantalla, la captura de página completa baja suavemente. En pantallas táctiles el área de la pantalla se desliza con el dedo, y con teclado se recorre con las flechas cuando tiene foco.
   - **Debajo de los marcos:** nombre, rubro, una o dos líneas de qué se hizo, etiquetas y "Visitar" si hay link público.
   - **Celular:** la lista pasa a ser un selector horizontal arriba, o una lista desplegable; el builder elige y lo justifica.
5. **"¿Qué te pasa hoy?":** el simulador tal como está hoy (Antes / Con sistema, frases del caos, selección por `?problema=`).
6. **Proceso y dudas:** la lista actual de la fase 1.
7. **Logos de clientes:** solo los publicados. Si no hay ninguno, la sección no aparece.
8. **Contacto:** el formulario actual (validación, campo trampa, envío a Formspree, `problema` y `origen`) y las redes.
   - Se suma un botón de WhatsApp solo si el dueño carga un número. Sin número, no aparece.
   - El campo `modulos` del configurador desaparece junto con el configurador.

### Páginas de solución (`/soluciones/<slug>`)
Son cuatro: `sistemas-de-gestion`, `integraciones`, `webs-y-tiendas` y `automatizaciones`. Cada una muestra:
- el problema en palabras del cliente;
- qué se construye, con ejemplos concretos tomados del contenido existente (problemas y módulos) y sin promesas nuevas;
- los proyectos publicados de ese tipo, en el mismo formato de marcos;
- el contacto, preseleccionando el problema cuando corresponde.

Cada página lleva metadatos propios (título, descripción, canonical, og). La navegación "Servicios" lleva a la sección de la portada, y desde ahí a cada página.

### Datos
- **`src/content/projects.ts`**, con un registro por proyecto:
  - `slug`, `name`, `rubro`, `url?`, `summary`, `tags[]`;
  - `solutions[]` (qué páginas de solución lo muestran);
  - `screenshots` (`desktop` y `mobile`: ruta, ancho y alto);
  - `featured?`, para el hero, y `published: boolean`.
  - Las capturas van en `public/projects/<slug>/`. Las de webs públicas se pueden sacar con el navegador a página completa en 1440 y 390 px. Las de sistemas internos las pasa el dueño, con datos de prueba o tapados.
- **`src/content/clients.ts`**, para los logos: `name`, `logo` (ruta), `published`.
- **El número de WhatsApp** es una constante de contenido, opcional y vacía por defecto.

### Qué sale
- El hero 3D (`flow-scene-3d.tsx` y lo que use solo él) y las dependencias `three`, `@react-three/fiber` y `@react-three/drei`. También sale `capability.ts` si queda sin uso.
- El configurador de módulos (`custom-builder-section` y `assembled-mockup`), con su contenido y tests. `modules.ts` y `board` de `problems.ts` salen si nada más los usa. El simulador usa su propio contenido.
- La sección de rubros (`rubros-section`). Los rubros siguen vivos en el simulador y en los problemas.

### Redirecciones
Las de `next.config.ts` todavía no se publicaron (la rama no se mezcló), así que se pueden ajustar:
- `/soluciones` → `/#servicios`;
- `/integraciones` → `/soluciones/integraciones`;
- `/proyectos` → `/#proyectos`;
- `/rubros` → `/#problemas`;
- `/implementacion` → `/#proceso`.

Ninguna puede tapar las rutas nuevas `/soluciones/<slug>`.

### Marcos
Los marcos de navegador y teléfono se basan en los componentes Safari e iPhone de Magic UI (licencia MIT). Se pueden instalar con el CLI de shadcn o copiar el código y adaptarlo. El área de pantalla tiene que admitir una captura alta que se desplaza, ya sea un contenedor con overflow o una transformación. La estética de los marcos se ajusta a la paleta SDT.

## Decisiones de la revisión previa

Un revisor leyó este diseño como si tuviera que construirlo y planteó siete dudas. Ninguna necesitaba al dueño, así que todas se resolvieron como **decisiones de Claude**, que el dueño puede corregir:

1. **Sitio sin proyectos publicados**, que es lo más probable en el primer deploy:
   - "Proyectos" aparece en la navegación (encabezado y pie) solo si hay al menos un proyecto publicado.
   - La redirección `/proyectos` → `/#proyectos` queda fija. Si el ancla no existe, el navegador cae arriba de la portada, sin error.
2. **Problemas → soluciones:**

   | Problema (`id`) | Solución |
   |---|---|
   | `stock`, `planillas`, `turnos`, `consorcios` | `sistemas-de-gestion` |
   | `integraciones` | `integraciones` |
   | `online` | `webs-y-tiendas` |
   | `repetitivo` | `automatizaciones` |

   - El contacto de cada página de solución lleva `origen=<slug>`.
   - Preselecciona el problema solo cuando la solución tiene uno solo: `integraciones`, `online` y `repetitivo`. En `sistemas-de-gestion` no se preselecciona nada, porque tiene cuatro problemas.
   - La lista de problemas de cada página sale de este mapa, que vive en el contenido (por ejemplo `src/content/solutions.ts`).
3. **Mails fríos por rubro** (talleres, consorcios, pymes/ERP): siguen llevando a `/?problema=<id>`, que preselecciona el simulador como hoy. No hay páginas por rubro; sería otro alcance. Las páginas de solución son para quien busca por servicio o llega desde la portada.
4. **`modules.ts`:** las páginas de solución usan sus módulos (`label`) como ejemplos de "qué se construye", agrupados por solución, así que el archivo se queda. Salen el campo `state` y `board`/`boardState()` de `problems.ts`, que solo usaba el configurador.
5. **PRODUCT.md se actualiza en este trabajo:** los proyectos y logos reales se muestran con el OK de cada cliente, y eso reemplaza las líneas que hoy lo prohíben. Se suma a `docs/26` una sección con estas decisiones.
6. **Página de solución sin proyectos de su tipo:** se publica igual, sin el bloque de proyectos (problema, qué se construye, contacto). No hay mensajes del tipo "próximamente".
7. **Sin página `/soluciones`:** la redirección va a `/#servicios`. Cada página de solución linkea a las otras tres y a `/#servicios`.

## Lo que queda a criterio del builder

- La composición exacta de servicios y del portafolio en el celular, dentro de las restricciones.
- Instalar Magic UI con el CLI o copiar el código.
- La duración y la curva del recorrido de las capturas, que tiene que ser proporcional al alto.
- Los textos de las páginas de solución, armados con contenido existente y sin promesas nuevas. Cada texto nuevo se lista para que el dueño lo revise.

## Lo que aporta el dueño

- **Qué proyectos van,** con nombre, rubro, qué se hizo, etiquetas, link y el OK de cada cliente. El dueño dijo que define él cuáles, cómo se suben y qué se diseña para cada uno.
- **Capturas de los sistemas internos.**
- **Logos de clientes con permiso,** si los quiere mostrar.
- **El número de WhatsApp,** si lo quiere publicar.

Hasta que estén, las secciones que dependen de esos datos no se muestran: proyectos, hero con proyecto, logos y WhatsApp. Todo se puede construir y probar con datos de prueba que viven solo en los tests.
