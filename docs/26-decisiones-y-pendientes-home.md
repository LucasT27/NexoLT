# 26 - Decisiones y pendientes de la home "Centro de control"

Registro de las decisiones tomadas mientras se construyó la rama `feat/home-centro-control` (plan en `docs/superpowers/plans/2026-12-14-home-centro-control.md`, diseño en `docs/superpowers/specs/2026-12-14-home-centro-control-design.md`). Complementa el reporte [25](25-reporte-home-centro-control.md).

Cada decisión dice qué se decidió, por qué y qué cuesta si estuvo mal. Revisalas: cualquiera se puede cambiar.

## Decisiones del dueño

- **Titular del hero:** "Dejá las planillas. Tu negocio en un solo sistema." (elegido después de investigar: claridad y foco en el problema; las páginas por rubro vendrán después para que coincidan con cada mail).
- **3D:** solo en computadoras; en celulares gana la velocidad.
- **Botones de problemas del hero en el celular:** se sacan por debajo de 768 px, porque la sección 02 aparece enseguida con los mismos problemas. En tablet y compu se mantienen (ahí cambian el diagrama).

## Decisiones tomadas durante la construcción

| # | Decisión | Por qué | Costo si estuvo mal |
|---|----------|---------|---------------------|
| R1 | Trabajar en la rama `feat/home-centro-control` dentro de la misma carpeta, sin worktree aparte. | El plan aprobado lo indicaba; las skills y `node_modules` viven acá. | La carpeta principal queda en la rama nueva hasta volver a `main`. |
| R2 | Cada commit con autor "Lucas" por comando (`git -c user.name=... -c user.email=...`) y la línea Co-Authored-By. | El repo no tiene identidad de git configurada; no se tocó la configuración. | Se puede corregir la autoría antes de subir. |
| R3 | Nombres de rubros con mayúscula: Talleres, Consorcios, Comercios, Servicios, Distribución, Asociaciones y clubes. | Los tests de la sección rubros los usan así. | Un ajuste de texto. |
| R4 | Entre las tareas 3 y 9, `/contacto` se vio con estilos viejos rotos. | Solo en la rama; la tarea 9 la rehízo. | Ninguno fuera de la rama. |
| R5 | La etiqueta corta de cada sección (por ejemplo "Simulador") va después del título, en mono. | La guía de diseño evita la etiqueta arriba del título. | Un ajuste visual en un componente. |
| R6 | En el celular, el botón "Contá tu problema" del encabezado vive dentro del menú. | El botón del hero ya cubre la primera pantalla. | Agregar una barra con botón más adelante. |
| R7 | Las rutas viejas redirigen con 308 (permanente de Next) en vez de 301. | Son equivalentes para buscadores y navegadores. | Cambiar a 301. |
| R8 | El titular del hero es HTML del servidor; lo interactivo vive en componentes aparte. | Que el titular aparezca lo antes posible. | Un refactor chico. |
| R9 | El primer titular lo propuso el implementador; después lo reemplazó la elección del dueño. | El diseño no fijaba texto. | Ninguno (ya decidido por el dueño). |
| R10 | En el celular el orden del hero es: titular, texto, botones, diagrama (y los botones de problemas, hoy ocultos). | Que tocar un problema muestre el cambio en pantalla. | Reordenar en CSS. |
| R11 | Nada de 3D por debajo de 1024 px de ancho, sin importar memoria o procesador. | "En celulares gana la velocidad"; 253 kB no valen la pena con datos móviles. | Tablets potentes en vertical ven el 2D. |
| R12 | WebGL con preferencia de GPU "default" en vez de "alto rendimiento". | Cuida la batería en notebooks con dos GPU; la escena es liviana. | Algunos cuadros menos en GPUs integradas débiles (si cae, pasa a 2D). |
| R13 | Elegir un problema distinto carga sus módulos sugeridos; volver a elegir el mismo conserva los módulos que tocó el visitante (salvo que estén todos apagados, que vuelven los sugeridos). | "Me pasa esto" nunca debe borrar lo que armó el visitante. | Una rama del reducer. |
| R14 | El formulario manda `modulos` solo si el visitante tocó algún módulo (como dice el diseño, §7.8). Primero se había decidido mandarlos también cuando eligió un problema; se corrigió en la revisión final. | Si no, los módulos sugeridos llegaban como si el visitante los hubiera elegido. | Perdés la pista de módulos sugeridos para quien eligió problema pero no tocó módulos (el problema sí llega). |
| — | El envío real a Formspree no se probó: queda para el dueño después de publicar. | Mandar un mail real es decisión del dueño; el formato JSON es el que documenta Formspree. | Los visitantes verían el estado de error hasta corregirlo; lo detecta la primera prueba. |
| — | Si un bot completa el campo trampa, el formulario muestra "enviado" sin mandar nada. | Práctica estándar: no le da señales al bot. El campo está oculto, fuera del teclado y del lector de pantalla. | Un mensaje humano autocompletado por error se perdería (muy raro). |
| R15 | Se paró el servidor de desarrollo para poder armar el build de producción (servidor en el puerto 3001). | `next build` y `next dev` comparten la carpeta `.next`. | Ninguno. |
| R16 | La skill "review-animations" del plan no existe acá: se reemplazó por pruebas de movimiento en el navegador y la revisión final. | No había otra herramienta equivalente. | Algún detalle de animación aparece más tarde. |
| — | La meta de LCP (< 2,5 s) queda en suspenso hasta medir en Netlify. Se probaron los recortes de bajo riesgo; el titular queda en 2,86 s simulados (rendimiento 93, accesibilidad 100). | El build local en Windows no precarga tipografías (error de Next 15.5), así que la medición local no es representativa. Lo que falta (80–100 kB menos) requiere cambios que tocan la marca. | Los visitantes de celular ven el titular unos 0,4 s más tarde que la meta hasta que se recorte. |
| — | Rubros: "mirá el problema que más se repite" → "mirá un problema típico" y "Se suele decir" → "Problema típico". | Regla de honestidad: no afirmar frecuencias sin datos. | Cambiar dos textos. |

## Pendientes menores

Detectados en las revisiones. "Resuelto" indica que se arregló en la ronda final; el resto queda para después.

**Resueltos en la ronda final**

- `components.json` sin uso: borrado.
- Copy y metadata de `/contacto` con "nosotros" y sin tildes: reescritos.
- README con el stack viejo y la ubicación vieja del endpoint: actualizado.
- Vista previa social de `/contacto` heredaba la de la home: tiene la suya.
- El canvas 3D tomaba eventos del puntero: ya no.
- El control de cuadros lentos contaba el primer cuadro (compilación de shaders): ya no, y está testeado.
- El formulario ponía el foco antes de marcar el error: ahora el lector de pantalla anuncia el motivo.
- Botón del encabezado en `/contacto` recargaba la home: ahora baja al formulario en el lugar; los links a otras páginas usan navegación de Next.
- Pasos del proceso parpadeaban al llegar a `#proceso`: ya no, con test.
- Constantes de tiempo del diagrama 2D y 3D duplicadas: unificadas.
- Imagen social con una sola tipografía cargada: ahora usa las dos o ninguna.
- Titular repetido en tres lugares: sale de `src/content/site.ts`.
- Node sin fijar y README con "Node 20": Netlify fija Node 22 y el README dice 20.9 o superior.
- Espacio faltante en `EMPTY_STATE_TEXT`, comentario viejo de `SectionHeading`, CSS `.tabular` sin uso: corregidos.
- Textos de docs/25 (caso sin red, kB sin usar, mediciones de un build anterior, cantidad de tests): corregidos.

**Siguen pendientes**

- Tests y configuración: `@testing-library/dom` como dependencia explícita; el script de tests usa `--configLoader runner` (aviso de Vite 9); arrays mutables dentro del catálogo de problemas.
- Copy: la FAQ "¿Sirve para cualquier rubro? Sí." suena absoluta; conviene suavizarla.
- Tests que no pueden fallar o faltan: parámetro mal formado en el estado compartido, foco al cerrar el menú, crossfade del hero, regla de "primer render sin movimiento", disparadores de fallback del 3D dentro de la escena, test del hero con timer real, animación de los pasos del proceso más allá del parpadeo, timeout del formulario solo testeado en la librería, `aria-hidden` en piezas que salen del armador.
- Menú del celular: Escape siempre devuelve el foco al botón; no se cierra con clic afuera, al perder el foco ni al cambiar el tamaño.
- Estilos: colores de selección y del encabezado copiados como rgba en vez de tokens; sombras, radios y 150 ms fijos en varias reglas; reglas de los pasos del proceso lejos de las demás; el riel con degradé no anima.
- Accesibilidad: `<main>` sin `tabIndex={-1}` para el salto de contenido; ítems pendientes de la actividad del simulador quedan en el árbol de accesibilidad; el contador del armador no está en una región "live"; nombres largos en los links de rubros; región de éxito del formulario con foco y "live" a la vez (posible doble anuncio).
- Hero: el blur del crossfade no es solo de composición; la animación SVG sigue corriendo fuera de pantalla en el celular; el chip "stock" aparece presionado antes de elegir; entre 768 y 1023 px el orden visual difiere del orden del DOM.
- 3D: errores de carga sin aviso en consola; pequeñas asignaciones por cuadro; colores duplicados entre TS y CSS; archivo de 760 líneas.
- Simulador: comentario incorrecto y salto de 16 px en el selector al recibir foco; el movimiento reducido se lee una vez al montar; los mensajes del "caos" aparecen casi juntos.
- Armador: el primer ítem que sale queda "activo" hasta 140 ms.
- Formulario: `try/finally` alrededor del envío, `maxLength` en el mensaje, abortar el envío al desmontar (hoy es deliberado no hacerlo).
- Tipografía mono sin precarga: puede haber un cambio de fuente en las etiquetas (CLS medido 0,011).
- Con la letra del navegador en 20–24 px, los marcos de los mockups y las fichas del armador se desbordan.
- Mensajes de commit de las tareas 7 y 9 distintos de los del plan (sin efecto).

## Fase 1 anti-IA: restar (2026-12-15)

Primera fase del informe `reports/Web inmersiva sin aspecto de IA.md` (filas 1 a 6 del plan). Es casi toda resta: se saca la "piel" de plantilla y se reescribe el texto genérico, sin tocar el simulador, el banco de frases del caos, el configurador, el estado compartido (`?problema=`, `origen`), los colores, la lógica 2D/3D del hero ni el titular. No se agregaron animaciones, librerías ni dependencias.

### Qué cambió

1. **Cuadrícula de fondo:** `.tech-grid` sale de las cinco secciones, junto con sus variables (`--grid-line`, `--grid-size`, `--grid-focus`) y los puntos focales por sección.
2. **Mono solo para datos reales:** `SectionHeading` queda en título y bajada (sin etiqueta mono, en todas las secciones y en `/contacto`); las tarjetas de rubros pierden el "PROBLEMA TÍPICO". La mono queda solo en las horas de los chats, las horas del registro de actividad y las celdas de planilla. Pasan a texto normal (clase `.group-label` o estilos propios): "Entra"/"Sale" del diagrama (2D y 3D), "Módulos", "Actividad", "Resultado", "Tablero", "Punto de partida", "Redes", el origen de cada fragmento (WhatsApp, Planilla, Nota) y el estado de la pantalla ("4 sin resolver", "Al día", "3 módulos"). `.mono-label` se borró.
3. **Cromo de plantilla:** sin corchetes tipo HUD alrededor del núcleo (2D y 3D), sin flechas decorativas, y el proceso pasa a ser una lista simple: sin 01–04, sin riel y sin el encendido en cascada al hacer scroll (`IntersectionObserver` borrado; el componente ya no es de cliente). Los tests de la cascada se reemplazaron por tests de orden y contenido.
4. **Texto:** bajada del hero, títulos y bajadas de proceso, rubros y contacto, pasos del proceso y FAQ reescritos como afirmaciones concretas. Ninguna promesa nueva: cada línea reformula una que el sitio ya hacía. El detalle antes/después está en el informe de la tarea.
5. **Una sola persona:** "La misma persona que lee tu consulta diseña y construye la solución." va debajo de los botones del hero, y "Tu consulta la lee y la responde la misma persona que después diseña y construye la solución." cierra la sección de contacto en letra grande. Sale de la columna lateral gris. Un test de la página la limita a esos dos lugares.
6. **Tablero del configurador:** las métricas redondas inventadas (12, 38, 240, 86 %, 42 de 48…) se reemplazan por estados del sistema que responden al caos del problema elegido ("Stock: 14 / Real: 9" → "Stock: 9 · sincronizado"; "Orden 118: falta el repuesto" → "Orden 118 · repuesto pedido"). Cada problema define `board` para sus módulos sugeridos; un módulo que el problema no sugiere muestra su `state` propio. La nota "Ejemplo ilustrativo" sigue.

### Decisiones

| # | Decisión | Por qué | Costo si estuvo mal |
|---|----------|---------|---------------------|
| F1 | La cuadrícula no se conservó en ningún lado, tampoco en el "Con sistema" del simulador. | El mockup del sistema ya es denso (barra lateral, registro, resultados); una grilla detrás suma ruido. La fase 3 ("dos materiales") decide si vuelve como material del sistema. | Agregarla con una clase acotada al mockup. |
| F2 | El piso con rejilla del 3D y la grilla de la imagen social (`opengraph-image.tsx`) quedan como están. | El 3D no se toca en esta fase (fila 16 del plan) y la imagen social no es una sección. | Revisarlos en la fase 3. |
| F3 | El estado de la pantalla ("4 sin resolver", "Al día") pasó a texto normal, no mono. | Es una etiqueta de interfaz, no un dato que el visitante leería en su herramienta. | Volver a poner `font-family` en una regla. |
| F4 | En 2D el núcleo ya no "parpadea" cuando llegan los problemas: ese destello vivía en los corchetes. En 3D el brillo del piso sigue pulsando. | Pasar el destello a otro elemento habría sido una animación nueva. | Animar el borde del núcleo si se extraña. |
| F5 | También se sacaron las flechas de los botones ("Me pasa esto", "Contá qué necesitás", "Ver cómo se resuelve", "Enviar consulta"), no solo las de rubros y links de texto. Queda la flecha ↗ en LinkedIn e Instagram, que abren pestaña nueva. | Los únicos íconos que se conservan son los funcionales: menú, cerrar y aviso de pestaña nueva. | Volver a poner la flecha en un botón puntual. |
| F6 | Los pasos del proceso son una lista vertical (título al lado del texto desde 768 px), no cuatro columnas. | Las cuatro columnas iguales eran parte del molde; la secuencia la da el orden de lectura. La fase 2 reestructura proceso y FAQ. | Volver a la grilla de cuatro columnas sin nodos. |
| F7 | La bajada del hero nombra WhatsApp y MercadoLibre como ejemplos y no nombra las planillas. | Decir "se conecta con las planillas" justo después de "Dejá las planillas" se contradice. Los dos ejemplos ya aparecen en el sitio (módulos y problemas). | Cambiar los ejemplos. |
| F8 | El título de contacto pasó de "Contá tu problema" a "Contá qué se traba en tu negocio"; los botones del encabezado y del hero siguen diciendo "Contá tu problema". | El brief pedía titulares concretos; el botón y el título siguen hablando del mismo pedido. | Si se pierde la orientación al llegar desde el botón, volver a igualarlos. |
| F9 | El subtítulo de la FAQ pasó de "Preguntas frecuentes" a "Dudas antes de escribir". | "Frecuentes" afirma una frecuencia sin datos (misma regla que "problema típico"). | Un texto. |
| F10 | Dos versiones de la frase "una sola persona": corta en el hero, completa en el cierre de contacto. `/contacto` muestra el mismo cierre (es la misma sección). | Repetirla idéntica dos veces en la misma página se leía como relleno. | Unificar en una sola versión. |
| F11 | Los estados del tablero viven en `problems.ts` (`board`) con un estado por defecto en `modules.ts` (`state`), y `AssembledMockup` recibe `problemId`. | Un módulo aparece en varios problemas (Ventas está en cuatro); un estado fijo por módulo no podía responder al caos de cada uno. | Mover los estados a un solo catálogo. |
| F12 | Los números que quedan en el tablero (9, 3, 118, 6) salen del caos de cada problema; ninguno es una cifra de negocio, y un test impide números sueltos y porcentajes. "Una sola versión, sin _final_v3" es un guiño a "clientes_final_v3.xlsx". | Continuidad con el simulador; humor seco como el del banco de frases. | Cambiar un texto si el guiño no convence. |
| F13 | No se corrió `npm run lint`. | El script es `next lint`, pero no hay ESLint instalado ni configurado: correrlo abre la instalación interactiva. | Configurar ESLint en otra tarea. |

### Pendientes que cambian con esta fase

- Resuelto: la FAQ "¿Sirve para cualquier rubro? Sí." (ahora "¿Sirve para mi rubro?", sin respuesta absoluta).
- Ya no aplican: la animación de los pasos del proceso, las reglas de los pasos "lejos de las demás" y el riel con degradé que no animaba (no hay riel). La decisión R5 (etiqueta después del título) quedó sin efecto: no hay etiqueta.
- Baja el riesgo del cambio de fuente de la mono: ahora solo la usan horas y celdas.
- Siguen: el pie decía "Soluciones IT a medida para negocios de Argentina." (hoy: "Soluciones IT a medida para tu negocio.") y la descripción de la página (metadatos) enumera las cuatro categorías; Distribución y Asociaciones comparten problema (fase 2); el detector de Impeccable no marca estos rasgos (mismo resultado antes y después: solo `nested-cards` en los fragmentos del caos y el marco del celular).

## Marca SDT y paleta (2026-12-15)

La marca pasa de NexoLT a **SDT** y la paleta pasa a los colores del logo nuevo. Decisiones del dueño: el sitio muestra solo la sigla "SDT" (qué significa no se escribe en ningún lado: textos, metadatos, textos alternativos, comentarios ni imagen social); la voz sigue como en `PRODUCT.md`; el fondo es el azul marino del logo; el código de color se mantiene (rojo = caos, cian = sistema, verde = resultado) con el rojo y el verde ajustados al azul marino. No cambian el layout, el espaciado, la tipografía, el movimiento ni los resultados de la Fase 1: no vuelven la grilla, las etiquetas mono, el brillo, los degradés ni el vidrio.

### Qué cambió

1. **Nombre:** títulos ("SDT · Soluciones IT a medida para tu negocio", "Contacto · SDT"), `og:site_name` ("SDT"), nombre de los links al inicio del encabezado y el pie ("SDT, inicio"), texto alternativo del logo ("SDT") y de la imagen social ("SDT: Todo tu negocio, en un solo lugar."). `PRODUCT.md` y `README.md` dicen SDT.
2. **Logo:** el vector aprobado está en `public/brand/sdt-logo.svg`, sin tocar. `Logo` lo muestra como imagen de 22 × 89 px en el encabezado y el pie. Sale el logotipo de texto "Nexo" + "LT" en cian.
3. **Paleta:** tokens nuevos en `globals.css` (tabla abajo). El azul petróleo del logo entra como `--accent-deep`: la cara del cian.
4. **Literales copiados a tokens:** la selección de texto, el fondo del encabezado, las sombras y los respaldos del formulario usaban `rgba(...)` copiados; ahora leen `--accent-deep`, `--bg-rgb`, `--shadow-rgb`, `--problem-rgb` y `--solved-rgb`. Los tres rellenos "cian al 11–12 %" de los controles elegidos y la caja del sistema pasan a `--accent-fill`.
5. **Código que no lee CSS:** la escena 3D (WebGL), la imagen social y el color del navegador toman los valores de `src/lib/palette.ts`. `mixHex` se mudó ahí desde la escena 3D.
6. **Imagen social:** el logo (el mismo archivo), el titular, el slogan y la línea problema → sistema → resultado sobre el azul marino. Sin grilla de fondo.
7. **Favicon:** la D del logo (asta blanca, cara petróleo, chevron cian), con los trazos sin modificar, sobre un cuadrado azul marino redondeado.
8. **Tests nuevos:** `palette.test.ts` (valores iguales a `globals.css`, tripletes iguales a su hex, la mezcla de `--accent-fill`, contraste AA de cada par de la tabla, y que no quede en `src/` el casi negro, el sky-400 ni el emerald-400), `icon.test.ts` (el favicon usa solo colores y trazos del logo), `site-footer.test.tsx`, y casos nuevos en `metadata.test.ts` (título, `themeColor`, ninguna mención a la marca anterior), `site-header.test.tsx` y `opengraph-image.test.ts` (texto alternativo y el archivo del logo dentro de la tarjeta).

### Decisiones

| # | Decisión | Por qué | Costo si estuvo mal |
|---|----------|---------|---------------------|
| M1 | El fondo de la página es exactamente el azul marino del logo, `#23335d`, no un paso más oscuro. | Es el fondo para el que se dibujó el logo, y el logo del encabezado se apoya en su propio color. La profundidad sale como antes: superficies un paso más claras en el mismo tono y pozos (campos, interruptores, marco del celular) en el color de la página. Con las capturas a 1440, 768 y 390 se leen bien las capas. | Si falta profundidad (el 3D y las sombras rinden más sobre un fondo más oscuro): bajar `--bg` un paso (`#1d2b52`, mismo tono) y su triplete; `palette.test.ts` avisa si algún par deja de cumplir. |
| M2 | El azul petróleo `#0878a0` es la cara del cian: relleno de la caja "Tu sistema a medida" (2D y 3D), de los controles elegidos (chip y problema elegidos, módulo prendido), del lavado del sistema (`--accent-soft`: hover del botón secundario, módulo activo, interruptor prendido, pulgar "Con sistema") y de la selección de texto (con texto blanco, 4,99:1). | En el logo es la cara en sombra del chevron cian: borde cian, cara petróleo. Sobre azul marino no sirve como texto ni como borde (2,47:1), solo como relleno. | Si se lee verdoso o pesado: volver `--accent-fill` a cian al 12 % sobre `--surface` (un valor). |
| M3 | Rojo coral `#f47c6e` (OKLCH 0,72 / 0,15 / 28°) y verde `#69d98d` (0,80 / 0,15 / 152°), con tintes claros para texto (`#fec6be`, `#bfefcb`). | El coral viejo (`#e0716b`) quedaba en 3,4:1 sobre las superficies nuevas y el emerald-400 salía de la paleta de Tailwind. El verde se corrió a 152° para separarse del cian del logo (218°): sistema y resultado no se confunden. El caos sigue cálido, el resultado fresco. | Cambiar dos valores por color (el test controla el contraste). |
| M4 | El logo es un archivo (`<img>`), no SVG en línea. | Sus trazos pesan unos 16 kB; en línea irían dos veces (encabezado y pie) en el HTML de cada página, en el payload RSC y en el bundle del encabezado, que es un componente de cliente. Como archivo se descarga una vez y queda en caché; ancho y alto reservan el lugar antes de que cargue. | Pasarlo a un componente SVG si hiciera falta animarlo o recolorearlo. |
| M5 | El logo mide 22 px de alto (1,375rem) en el encabezado y el pie. | Las letras llenan todo el alto de su viewBox; 22 px queda apenas más alto que la mayúscula del logotipo anterior y equilibra con la navegación de 15 px. | Un valor en `.logo`. |
| M6 | La imagen social pierde la grilla de fondo; el piso del 3D conserva su rejilla, recoloreada. | El sitio ya no tiene grilla (Fase 1) y sobre azul marino la grilla cian se leía como plano técnico; el logo carga la identidad. Revierte F2 solo para la imagen social. El 3D no se rediseña en esta tarea. | Volver a poner el componente `Grid` (está en git). |
| M7 | La imagen social lee el logo de `public/brand/` al generarse (se genera una vez, en el build). | Un solo archivo de logo para el sitio y la tarjeta. Si el archivo faltara, el build falla a propósito. La descarga de Archivo y su respaldo (ambas fuentes o ninguna) no cambiaron. | Ninguno conocido; no se corrió `npm run build` (el servidor de desarrollo usa `.next`): la tarjeta se probó en desarrollo y en los tests. |
| M8 | El favicon usa los trazos de la D tal como están en el logo, incluidas 14 astillas petróleo del trazado original (invisibles a 16–64 px). Pesa 12 kB. | "SDT" completo no se lee a 16 px (las letras quedarían de 4 px); la D sí. No editar trazos evita redibujar el logo. | Sacar las astillas baja el archivo a 7 kB sin diferencia visible (diferencia máxima de 2/255 a 64 px). |
| M9 | Los colores con transparencia usan tripletes (`--bg-rgb: 35 51 93`) con `rgb(var(--bg-rgb) / 0.74)`, no `color-mix`. | Una declaración con `var()` no cae a la anterior si el navegador no la entiende; `rgb()` con barra funciona en todos los navegadores actuales. El encabezado no puede quedar transparente. | Cada triplete repite su hex; el test los compara. |
| M10 | `src/lib/palette.ts` copia los valores para el 3D, la imagen social y `theme-color`; `palette.test.ts` falla si se separan de `globals.css`. | WebGL y el servidor no leen variables CSS. Atiende el pendiente "3D: colores duplicados entre TS y CSS": siguen duplicados, pero vigilados. | Al cambiar un color hay que tocar dos archivos (el test lo recuerda). |
| M11 | Las sombras son azul marino muy oscuro (`#081025`), no negras. | Sobre azul, el negro ensucia; la sombra teñida se lee como profundidad del mismo material. | Un valor (`--shadow-rgb`). |
| M12 | `theme-color` pasa a `#23335d`. | La barra del navegador en el celular continúa la página. | Un valor. |
| M13 | Siguen diciendo NexoLT, a propósito: la URL y `metadataBase` (`nexolt.netlify.app`), los links a Instagram (`@nexolt.ar`) y LinkedIn (`nexo-lt-…`), `package.json`, el repo y la carpeta, los docs 00–25 y los planes, `index.html` y `assets/` de la raíz, `public/assets/js/main.js` y los PNG viejos del logo. | Decisión del dueño (dominio, repo, historia) o cuentas reales que no se pueden renombrar desde el código. En pantalla los links dicen solo "LinkedIn" e "Instagram". | Cuando cambien el dominio o los usuarios de las redes: `layout.tsx` (`metadataBase`) y `src/content/site.ts`. |
| M14 | El envío a Formspree no se tocó. | No manda asunto (`_subject`) ni nombra la marca. | Ninguno. |
| M15 | La lista "conservar" del informe (`reports/`) incluía "el logo con 'LT' en cian". | Queda reemplazada por la decisión del dueño de pasar a SDT. | Ninguno. |

### Tokens

| Token | Antes | Ahora | OKLCH (L / C / h) |
|---|---|---|---|
| `--bg` | `#060a13` | `#23335d` (logo) | 0,330 / 0,077 / 267° |
| `--surface` | `#0b111d` | `#2b3c67` | 0,364 / 0,078 / 266° |
| `--surface-2` | `#111a2a` | `#364773` | 0,405 / 0,077 / 267° |
| `--line` | `#1d2a3e` | `#42547e` | 0,450 / 0,073 / 266° |
| `--line-strong` | `#56698a` | `#8493b7` | 0,664 / 0,056 / 267° |
| `--ink` | `#e6edf6` | `#f0f3fb` | 0,964 / 0,011 / 270° |
| `--muted` | `#8d9bb0` | `#b6c1d9` | 0,810 / 0,036 / 266° |
| `--accent` | `#38bdf8` (sky-400) | `#2bc6e9` (logo) | 0,766 / 0,129 / 218° |
| `--accent-ink` | `#a5e1fb` | `#a1e7fc` | 0,889 / 0,075 / 219° |
| `--accent-hover` | `#6fd0fa` | `#6fd8f5` | 0,830 / 0,105 / 218° |
| `--on-accent` | `#04121f` | `#0d1730` | 0,211 / 0,052 / 266° |
| `--accent-deep` | — | `#0878a0` (logo) | 0,537 / 0,106 / 231° |
| `--on-accent-deep` | — | `#ffffff` | — |
| `--accent-fill` | (cian 12 % sobre surface, repetido) | petróleo 34 % sobre surface = `#1f507a` | — |
| `--accent-soft` | cian al 10 % | petróleo al 32 % | — |
| `--problem` | `#e0716b` | `#f47c6e` | 0,720 / 0,150 / 28° |
| `--problem-ink` | `#f4c3be` | `#fec6be` | 0,874 / 0,065 / 28° |
| `--problem-soft` | coral al 12 % | coral al 14 % | — |
| `--solved` | `#34d399` (emerald-400) | `#69d98d` | 0,800 / 0,150 / 152° |
| `--solved-ink` | `#a7f0cf` | `#bfefcb` | 0,909 / 0,069 / 152° |
| `--solved-soft` | verde al 10 % | verde al 12 % | — |
| `--shadow-rgb` | (negro) | `8 16 37` | — |

### Contraste (WCAG 2.x, AA)

Texto: 4,5:1. Controles, bordes de campos, marcadores y anillo de foco: 3:1. Los fondos traslúcidos se calcularon sobre lo que tienen debajo. La misma tabla vive en `src/lib/palette.test.ts`. Referencias: blanco del logo sobre `--bg` 12,33:1; petróleo sobre `--bg` 2,47:1 (por eso solo relleno); `--line` sobre `--bg` 1,64:1 (separadores decorativos, sin requisito).

| Color | Sobre | Fondo resultante | Contraste | Mínimo |
|---|---|---|---|---|
| `--ink` #f0f3fb | bg | #23335d | 11.11:1 | 4.5:1 |
| `--ink` #f0f3fb | surface | #2b3c67 | 9.73:1 | 4.5:1 |
| `--ink` #f0f3fb | surface-2 | #364773 | 8.20:1 | 4.5:1 |
| `--ink` #f0f3fb | encabezado (bg 74 % sobre surface-2) | #283863 | 10.30:1 | 4.5:1 |
| `--ink` #f0f3fb | ficha del tablero (bg 55 % surface) | #273762 | 10.46:1 | 4.5:1 |
| `--ink` #f0f3fb | --accent-fill (control elegido, caja del sistema) | #1f507a | 7.61:1 | 4.5:1 |
| `--ink` #f0f3fb | --accent-soft sobre bg (hover secundario, pulgar "Con sistema") | #1a4972 | 8.45:1 | 4.5:1 |
| `--ink` #f0f3fb | celda en conflicto (problem 12 % surface-2) | #4d4d72 | 7.22:1 | 4.5:1 |
| `--ink` #f0f3fb | nota (problem 5 % surface) | #353f67 | 9.19:1 | 4.5:1 |
| `--ink` #f0f3fb | --problem-soft sobre bg (pulgar "Antes") | #403d5f | 9.23:1 | 4.5:1 |
| `--muted` #b6c1d9 | bg | #23335d | 6.82:1 | 4.5:1 |
| `--muted` #b6c1d9 | surface | #2b3c67 | 5.97:1 | 4.5:1 |
| `--muted` #b6c1d9 | surface-2 | #364773 | 5.04:1 | 4.5:1 |
| `--muted` #b6c1d9 | encabezado (bg 74 % sobre surface-2) | #283863 | 6.33:1 | 4.5:1 |
| `--muted` #b6c1d9 | barra lateral del mockup (bg 50 % surface) | #273862 | 6.36:1 | 4.5:1 |
| `--muted` #b6c1d9 | ficha del tablero (bg 55 % surface) | #273762 | 6.42:1 | 4.5:1 |
| `--muted` #b6c1d9 | nota (problem 5 % surface) | #353f67 | 5.65:1 | 4.5:1 |
| `--muted` #b6c1d9 | --problem-soft sobre bg (pulgar "Antes") | #403d5f | 5.67:1 | 4.5:1 |
| `--muted` #b6c1d9 | --accent-soft sobre bg (hover secundario, pulgar "Con sistema") | #1a4972 | 5.19:1 | 4.5:1 |
| `--accent-ink` #a1e7fc | bg | #23335d | 9.01:1 | 4.5:1 |
| `--accent-ink` #a1e7fc | surface | #2b3c67 | 7.89:1 | 4.5:1 |
| `--accent-ink` #a1e7fc | ficha del tablero (bg 55 % surface) | #273762 | 8.49:1 | 4.5:1 |
| `--accent-ink` #a1e7fc | --accent-fill (control elegido, caja del sistema) | #1f507a | 6.17:1 | 4.5:1 |
| `--accent-ink` #a1e7fc | --accent-soft sobre barra lateral (módulo activo) | #1d4c76 | 6.54:1 | 4.5:1 |
| `--accent-hover` #6fd8f5 | bg | #23335d | 7.53:1 | 4.5:1 |
| `--problem-ink` #fec6be | bg | #23335d | 8.24:1 | 4.5:1 |
| `--problem-ink` #fec6be | surface | #2b3c67 | 7.22:1 | 4.5:1 |
| `--problem-ink` #fec6be | surface-2 | #364773 | 6.09:1 | 4.5:1 |
| `--problem-ink` #fec6be | nodo de entrada (problem 9 % bg) | #363a5f | 7.28:1 | 4.5:1 |
| `--problem-ink` #fec6be | celda en conflicto (problem 12 % surface-2) | #4d4d72 | 5.36:1 | 4.5:1 |
| `--problem-ink` #fec6be | nota (problem 5 % surface) | #353f67 | 6.82:1 | 4.5:1 |
| `--problem-ink` #fec6be | --problem-soft sobre surface (aviso del formulario) | #474568 | 6.05:1 | 4.5:1 |
| `--solved-ink` #bfefcb | bg | #23335d | 9.64:1 | 4.5:1 |
| `--solved-ink` #bfefcb | surface | #2b3c67 | 8.44:1 | 4.5:1 |
| `--solved-ink` #bfefcb | nodo de salida (solved 8 % bg) | #294061 | 8.21:1 | 4.5:1 |
| `--solved-ink` #bfefcb | --solved-soft sobre surface (resultados, enviado) | #324f6c | 6.65:1 | 4.5:1 |
| `--on-accent` #0d1730 | accent (botón principal) | #2bc6e9 | 8.76:1 | 4.5:1 |
| `--on-accent` #0d1730 | accent-hover | #6fd8f5 | 10.84:1 | 4.5:1 |
| `--on-accent-deep` #ffffff | accent-deep (selección) | #0878a0 | 4.99:1 | 4.5:1 |
| `--accent` #2bc6e9 | bg | #23335d | 6.08:1 | 3:1 |
| `--accent` #2bc6e9 | surface | #2b3c67 | 5.33:1 | 3:1 |
| `--accent` #2bc6e9 | surface-2 | #364773 | 4.49:1 | 3:1 |
| `--accent` #2bc6e9 | --accent-fill (control elegido, caja del sistema) | #1f507a | 4.16:1 | 3:1 |
| `--line-strong` #8493b7 | bg | #23335d | 4.02:1 | 3:1 |
| `--line-strong` #8493b7 | surface | #2b3c67 | 3.52:1 | 3:1 |
| `--problem` #f47c6e | bg | #23335d | 4.67:1 | 3:1 |
| `--problem` #f47c6e | surface | #2b3c67 | 4.09:1 | 3:1 |
| `--problem` #f47c6e | surface-2 | #364773 | 3.45:1 | 3:1 |
| `--problem` #f47c6e | --accent-fill (control elegido, caja del sistema) | #1f507a | 3.20:1 | 3:1 |
| `--solved` #69d98d | bg | #23335d | 6.99:1 | 3:1 |
| `--solved` #69d98d | surface | #2b3c67 | 6.12:1 | 3:1 |
| `--solved` #69d98d | surface-2 | #364773 | 5.17:1 | 3:1 |

### Pendientes de esta tarea

- Dominio, usuarios de Instagram y LinkedIn, y los PNG viejos del logo (`LOGO_PAGINA.png`, `LOGO_INSTAGRAM.png`): decisión del dueño (M13).
- No se corrió `npm run build`: la tarjeta social leyendo `public/brand/` en el build de Netlify queda para el primer deploy (en desarrollo y en los tests funciona).
- El tema de Tailwind sigue extendiendo (no reemplazando) la paleta por defecto; reemplazarlo es la fila 12 del informe, junto con el DESIGN.md.
- Coral y verde siguen siendo un par rojo/verde para personas con deuteranopía; como antes, el significado no depende solo del color (rótulos "Entra" / "Sale", línea cortada contra línea continua, tilde en los resultados).

## Sitio con estructura de portafolio (2026-12-15)

Spec: `docs/superpowers/specs/2026-12-15-sitio-sdt-estructura-osole-design.md`. Plan: `docs/superpowers/plans/2026-12-15-sitio-sdt-estructura-osole.md`. El sitio pasa a tener la estructura de un estudio de software con trabajo real: servicios, portafolio de proyectos en marcos de compu y celular, el simulador de problemas, proceso, logos de clientes y contacto, más una página por solución.

### Qué salió y por qué

| Qué salió | Por qué |
|---|---|
| Escena 3D del hero (`three`, `@react-three/fiber`, `@react-three/drei` y `@types/three` desinstalados; `flow-scene-3d.tsx`, `hero-visual.tsx` y `src/lib/capability.ts` borrados) | El portafolio ocupa su lugar como prueba, y el 3D pesaba (unos 253 kB) solo para computadoras. El hero conserva el diagrama 2D (`FlowDiagram2D`). |
| Configurador de módulos ("armado a medida", `src/components/custom/`, ancla `#a-medida`) | Repetía la idea del simulador y alargaba la página en el celular. `modules.ts` se queda: las páginas de solución usan sus módulos como ejemplos de "qué se construye". Salen `state` y `board`/`boardState()` de `problems.ts`. |
| Sección de rubros (`src/components/rubros/`, `rubros` en `site.ts`, ancla `#rubros`) | Distribución y Asociaciones compartían problema y la sección repetía el simulador. Los mails por rubro siguen entrando por `/?problema=<id>`. |

### Estructura nueva

- Contenido: `src/content/solutions.ts` (cuatro soluciones), `src/content/projects.ts` (`Project`, `Screenshot`, `projects = []`, `published`, `featured`) y `src/content/clients.ts` (`clients = []`, `published`). En `src/content/site.ts`, `whatsappNumber = ''` y `whatsappHref`.
- Componentes: `src/components/portfolio/` (marcos de navegador y de celular, pantalla con recorrido, vitrina y sección), `src/components/services/`, `src/components/clients/`, `src/components/solutions/` (página de solución y `SolutionEntry`) y el bloque de WhatsApp dentro de la sección de contacto.
- Orden de la home: hero (`#inicio`), servicios (`#servicios`), portafolio (`#proyectos`, solo con proyectos publicados), simulador (`#problemas`), proceso y FAQ (`#proceso`), logos (`#clientes`, solo con clientes publicados) y contacto (`#contacto`).
- Rutas: `/`, `/contacto` y `/soluciones/[slug]` (cuatro páginas estáticas, cada una con su `opengraph-image`). Redirecciones permanentes en `next.config.ts`: `/soluciones` → `/#servicios`, `/integraciones` → `/soluciones/integraciones`, `/rubros` → `/#problemas`, `/implementacion` → `/#proceso`, `/proyectos` → `/#proyectos`.
- Estado compartido: `ProblemState` pasa a `{ problemId, problemChosen, origin, problemFromPage, originFromPage }`. Cada página de solución fija su problema y su origen con la acción `pageEntry`; los parámetros de la URL y lo que eligió el visitante ganan siempre.
- Encabezado y pie: "Proyectos" aparece solo con un proyecto publicado; el pie suma el grupo "Servicios".

### Decisiones de la revisión previa

Un revisor leyó el diseño y planteó siete dudas que no necesitaban al dueño. Se resolvieron como decisiones de Claude; el dueño puede corregirlas.

1. **Sin proyectos publicados** (lo más probable en el primer deploy): "Proyectos" aparece en la navegación (encabezado y pie) solo si hay al menos uno publicado. La redirección `/proyectos` → `/#proyectos` queda fija; si el ancla no existe, el navegador cae arriba de la portada, sin error.
2. **Problemas → soluciones:** `stock`, `planillas`, `turnos` y `consorcios` van a `sistemas-de-gestion`; `integraciones` a `integraciones`; `online` a `webs-y-tiendas`; `repetitivo` a `automatizaciones`. El contacto de cada página lleva `origen=<slug>` y preselecciona el problema solo cuando la solución tiene uno solo (`integraciones`, `webs-y-tiendas` y `automatizaciones`); `sistemas-de-gestion` no preselecciona nada.
3. **Mails fríos por rubro:** siguen llevando a `/?problema=<id>`. No hay páginas por rubro.
4. **`modules.ts` se queda:** las páginas de solución usan sus módulos como ejemplos de "qué se construye".
5. **PRODUCT.md:** los proyectos y logos reales se muestran con el OK de cada cliente (reemplaza las dos líneas que lo prohibían). Siguen prohibidas las cifras, testimonios y casos inventados.
6. **Página de solución sin proyectos de su tipo:** se publica igual, sin el bloque de proyectos. No hay mensajes del tipo "próximamente".
7. **Sin página `/soluciones`:** la redirección va a `/#servicios`. Cada página de solución linkea a las otras tres y a `/#servicios`.

8. **LCP del hero con proyecto publicado:** desde 768 px la captura de compu (el marco del navegador) pasa a ser el elemento LCP; en celulares (menos de 768 px) el LCP sigue siendo el h1 `#hero-title`, porque solo se ve el marco angosto del celular. Las capturas conservan `loading="lazy"` a propósito: con `eager` el celular bajaría la captura de compu que no se muestra. Si más adelante pesa más la velocidad en compu, las opciones son limitar el tamaño del marco del hero o darle prioridad a la imagen de compu del hero desde 768 px.

Decisión adicional: los botones de problemas del hero siguen ocultos por debajo de 768 px (decisión anterior del dueño, hecha cuando el simulador venía enseguida del hero). Ahora entre el hero y el simulador están los servicios, así que conviene revisar si en el celular esos botones deberían volver.

### Textos nuevos para que el dueño revise

Todos armados con contenido existente y sin promesas nuevas.

- Las cuatro introducciones de las soluciones (`src/content/solutions.ts`):
  - Sistemas de gestión: "Stock, ventas, caja, turnos o expensas en un solo sistema, armado según cómo trabaja tu negocio."
  - Integraciones: "Las herramientas que ya usás, como MercadoLibre, MercadoPago y tus planillas, pasándose los datos solas."
  - Webs y tiendas: "Una web para que te encuentren y una tienda para vender online, que se puede conectar con tu stock y tus cobros."
  - Automatizaciones: "Los pasos que hoy repetís a mano, como avisos, reportes o comprobantes, los hace el sistema."
- Títulos y rótulos: "Qué se puede resolver" (servicios), "Trabajos realizados" (título del portafolio), "Algunos trabajos entregados, con el permiso de cada cliente." (bajada del portafolio), "Elegí un trabajo" (rótulo del selector), "N trabajos" (contador), "Trabajos" (navegación y pie), "Qué había que resolver", "Qué se hizo", "Solución" y "Soluciones" (rótulos de cada trabajo), "Con quiénes se trabajó" (logos), "Lo que se suele trabar", "Qué se construye", "Trabajos de <solución en minúscula>" (título del portafolio en cada página de solución), "Otras soluciones", "Ver todos los servicios", el rótulo "WhatsApp" y el botón "Escribir por WhatsApp".
- Nombres accesibles: el enlace "Visitar" y cada pantalla se anuncian a los lectores de pantalla como "Captura de <nombre> en compu" y "Captura de <nombre> en celular".

### Cómo agregar un proyecto

1. Agregar un registro a `projects` en `src/content/projects.ts`, con estos campos:
   - `slug`: identificador en minúsculas y sin espacios; es también el nombre de la carpeta de las capturas.
   - `name` y `rubro`.
   - `url`: opcional. Hoy ningún proyecto lo lleva: la página muestra solo el rubro, sin nombres de clientes. Sin `url` no hay enlace "Visitar" y la barra de direcciones del marco muestra el nombre del proyecto.
   - `challenge`: qué necesitaba resolver el cliente, en palabras de todos los días.
   - `done`: qué se hizo, como resumen y sin tecnologías ni detalles técnicos.
   - No hay `tags` ni listas de tecnologías: el dueño escribe ambos textos en palabras de todos los días, en voz impersonal y sin promesas.
   - `solutions`: una o más de `sistemas-de-gestion`, `integraciones`, `webs-y-tiendas`, `automatizaciones`; se muestra como "Tipo de solución" con un enlace a cada una. Los proyectos ya no aparecen en las páginas de solución.
   - `screenshots`: `{ desktop, mobile? }`, cada una con `src`, `width` y `height` reales de la imagen. La de celular es opcional: sin ella la página muestra solo el marco de compu. Hoy los cuatro proyectos cargados tienen `desktop.jpg` de 1440 x 900 como valor provisorio (`// TODO dims`) y `published: false`.
   - `featured`: opcional; el destacado sale en el hero. Si ninguno lo tiene, sale el primero publicado.
   - `published`: `true` solo con el OK del cliente.
2. Los proyectos viven en su propia página, `/proyectos` (solo existe con al menos uno publicado; sin ninguno es un 404). El menú y el pie enlazan a ella solo en ese caso. Capturas con datos ficticios. Capturas de página completa, una a 1440 px de ancho (compu) y otra a 390 px (celular), en `public/projects/<slug>/` (por ejemplo `desktop.webp` y `mobile.webp`). Las imágenes largas se recorren dentro del marco, así que van enteras. Se cargan en diferido con `next/image`; ninguna es prioritaria.
3. Los sistemas internos se capturan con datos de prueba, nunca con datos reales de los clientes del cliente.
4. `published: true` solo cuando el cliente dio el OK. Con `published: false` el proyecto no se muestra en ningún lado.
5. Probar con `npm test`, `npx tsc --noEmit` y `npm run build`, y mirar `/proyectos` en 1440 y 390 px.

### Cómo agregar clientes y el número de WhatsApp

- **Clientes:** agregar un registro a `clients` en `src/content/clients.ts` con `name`, `logo` (`src`, `width` y `height`) y `published`. Los logos van en `public/clients/`. La banda pinta cada logo como silueta blanca sobre el azul marino (`filter: brightness(0) invert(1)`), así que cada logo necesita fondo transparente (SVG, o PNG con transparencia). Un fondo opaco se vuelve un recuadro blanco. `published: true` solo con el OK del cliente. Sin clientes publicados no hay sección ni ancla `#clientes`.
- **WhatsApp:** completar `whatsappNumber` en `src/content/site.ts` (con código de país, por ejemplo solo dígitos; `whatsappHref` descarta todo lo que no es dígito y necesita al menos 8). Con número aparece el bloque "WhatsApp" en el contacto de la home, de `/contacto` y de las cuatro páginas de solución (todas renderizan `ContactSection` con el número por defecto); sin número no aparece nada.

### Pendientes de esta tarea

- El dueño aporta: qué proyectos van (con el OK de cada cliente) y sus capturas, los logos con permiso y el número de WhatsApp. Hasta entonces el sitio sale sin portafolio, sin logos y sin WhatsApp.
- Revisar los textos nuevos listados arriba.
- Decidir si los botones de problemas del hero vuelven en el celular (ver arriba).

## Aspecto de osole (2026-12-15)

Spec: [2026-12-15-sitio-sdt-aspecto-osole-design.md](superpowers/specs/2026-12-15-sitio-sdt-aspecto-osole-design.md). Se rehízo el aspecto de todo el sitio para que siga el de osole.com.ar (composición, ritmo e interacción), con la paleta, los textos y el logo de SDT. Las rutas, los datos y las reglas de contenido siguen igual.

### Qué cambió

- La página pasa del azul marino del "centro de control" a un fondo claro con bandas oscuras. Los colores salen solo de los tokens de `src/app/globals.css`; los pares de contraste los verifica `src/lib/palette.test.ts`.
- Tipografías: Montserrat para títulos, Open Sans para texto y JetBrains Mono para las líneas técnicas chicas. La imagen social también usa Montserrat.
- Se rehicieron, una por una: el encabezado (transparente sobre el hero, sólido en el resto, con cajón en el celular), el hero con carrusel de dos fotos, la presentación (se nombra solo como SDT), los servicios, el portafolio, los clientes, el contacto, el pie y las páginas de solución.
- Salieron de la home: el simulador de problemas, el diagrama del hero y las preguntas frecuentes. El texto de las preguntas sigue en `faqs` (`src/content/site.ts`) por si vuelven; ninguna pantalla lo muestra.
- Se quitó el CSS sin uso, incluidos `.group-label` e `.illustrative-note`, y la función `solutionForProblem` con su prueba, que nada usaba.
- Movimiento: con "reducir movimiento" el hero no avanza solo, el cursor no parpadea y `Reveal` no oculta nada.

### Textos nuevos para que el dueño revise

- **Hero, diapositiva 2:** "integraciones y automatizaciones" / "Tus herramientas, trabajando juntas." / "Tus herramientas pasándose los datos solas, y los pasos que hoy repetís a mano, hechos por el sistema." Botones "Contá tu problema" y "Ver integraciones".
- **Texto y puntos de la sección de presentación:** título "Sistemas hechos a la medida de tu negocio"; texto "SDT diseña y construye sistemas de gestión, integraciones, webs y automatizaciones para pymes y emprendimientos. Cada sistema se arma según cómo trabajás y se conecta con lo que ya usás." más la línea de la misma persona; puntos "Hecho a medida", "Conectado con lo que ya usás" y "Entregado por etapas".
- **Resúmenes de los módulos** (`src/content/modules.ts`, campo `summary`): uno por módulo, por ejemplo Stock: "Cada entrada y salida queda registrada, y el stock coincide con lo que hay."
- **Bajadas de las soluciones** (`tagline`): "stock, ventas y caja"; "MercadoLibre, MercadoPago y tus planillas"; "web y tienda online"; "avisos, reportes y comprobantes".
- **Introducción de servicios:** "Sistemas de gestión, integraciones, webs y automatizaciones, armados según cómo trabaja tu negocio."
- **Clientes:** título "Empresas que trabajan con sistemas de SDT"; bajada "Negocios que usan todos los días un sistema armado a su medida."; llamado "¿Tu negocio necesita su propio sistema?" con el botón "Contá tu caso".
- **Pie, columna 4:** "¿Algo se traba en tu negocio?", el slogan y el botón "Contá tu problema".
- **Introducción de `/contacto`:** "Contá qué se traba en tu negocio. La respuesta llega a tu email."
- **Página 404 (`src/app/not-found.tsx`):** título "Esta página no existe", texto "Puede que el enlace esté mal escrito o que la página ya no esté." y botón "Volver al inicio".

### Logos de clientes

La banda de clientes pinta cada logo como silueta blanca sobre el azul marino. Por eso los logos tienen que venir con fondo transparente (SVG, o PNG con transparencia): un logo con fondo opaco se ve como un recuadro blanco.

### Cómo cambiar una foto

Reemplazar el archivo en `public/photos/` conservando el nombre. La foto tiene que ser apaisada y de al menos 1600 px de ancho. Solo la primera foto del hero se carga con prioridad; las demás se cargan en diferido.

### Créditos de las fotos

Las seis fotos están bajo la Unsplash License: uso comercial libre y sin atribución obligatoria. Se listan igual para poder reemplazarlas o citarlas.

| Archivo | Fotógrafo | Página en Unsplash |
| --- | --- | --- |
| `hero-planillas.jpg` | 2H Media | https://unsplash.com/photos/3q4V539j_bw |
| `hero-taller.jpg` | Anton Savinov | https://unsplash.com/photos/KeLUeVSplNY |
| `sistemas-de-gestion.jpg` | NSYS Group (con el nombre de la aplicación desenfocado) | https://unsplash.com/photos/3vLh3fmAfqw |
| `integraciones.jpg` | Firmbee.com | https://unsplash.com/photos/2mc2B5iX6as |
| `webs-y-tiendas.jpg` | Bench Accounting | https://unsplash.com/photos/MGaFENpDCsw |
| `automatizaciones.jpg` | Arnold Francisca | https://unsplash.com/photos/f77Bh3inUpE |

### Pendientes

- Revisar los textos nuevos de arriba y la descripción de la página (la meta de `src/app/layout.tsx`: "Sistemas de gestión, integraciones, webs y automatizaciones a medida para pymes y emprendimientos. Contá qué te pasa y la respuesta llega a tu email.").
- Las fotos son de archivo: reemplazarlas por fotos propias cuando existan.
- Hecho el 2026-12-16: recorrido en el navegador a 320, 390, 768 y 1440 px de `/`, `/soluciones/integraciones`, `/contacto` y una ruta inexistente. Encontró y se corrigió: el 404 claro, el título de la banda a 320 px, el espacio libre del pie, el contraste de la banda con foto y el botón "Volver arriba" (no hacía nada).

### Textos revisados (2026-12-16)

Revisión de textos aprobada por el dueño, más una sección nueva en la home. Las listas de textos de las secciones anteriores quedan como registro de su momento; para el estado actual vale esta lista. Todo está en voseo, sin "nosotros", y solo se muestra "SDT".

**Sección "¿Te pasa algo de esto?"** (`#problemas`, entre el hero y la presentación; `src/components/problems/problems-section.tsx`). Pasó de 8 tarjetas a un tablero compacto: bajada "Elegí un tema y mirá una posible solución."; cinco temas en pestañas (Datos, Stock, Ventas, Comunicación, Tiempos, de `src/content/problem-areas.ts`); cada uno muestra "El problema", "Una posible solución", los módulos relacionados y el link "Ver <solución en minúscula>". Textos de los cinco temas para revisar:
  - Datos: "Todo está repartido entre planillas, cuadernos y mensajes." / "Un solo sistema con la información ordenada y reportes que se arman solos."
  - Stock: "El stock nunca coincide con lo que hay." / "Cada venta y cada compra lo actualizan solas, en todos lados."
  - Ventas: "No te encuentran ni te pueden comprar online." / "Una tienda online que vende y cobra a cualquier hora."
  - Comunicación: "Turnos, pedidos y consultas se pierden entre mensajes." / "Cada turno, pedido o consulta queda registrado, con su aviso."
  - Tiempos: "Se van horas en tareas que se repiten todos los días." / "Recordatorios, reportes y comprobantes que salen solos."
  `problems.ts` sigue igual: lo usan el formulario de contacto y las páginas de solución. Se quitó `solutionForProblem`.

**Problemas** (`src/content/problems.ts`). Los ids se mantienen porque los mails llevan `?problema=turnos` y `?problema=consorcios`. `numeros` es nuevo. El campo `solution` pasó a llamarse `outcome`. Las frases están en primera persona porque son la voz del visitante, que contesta "¿Qué te pasa?"; el sitio nunca habla en primera persona. El selector del formulario lista estas 8 frases y "Otro".

| id | Frase | Resultado (`outcome`) |
| --- | --- | --- |
| `stock` | El stock nunca coincide con lo que hay. | Cada venta y cada compra mueven el stock solas. |
| `planillas` | Tengo los datos repartidos entre planillas, cuadernos y WhatsApp. | Toda la información del negocio, ordenada y fácil de encontrar. |
| `numeros` (nuevo) | No sé bien cuánto vendí ni cuánto entró este mes. | Ventas, caja y reportes muestran cómo viene el mes. |
| `turnos` | Los pedidos, turnos o trabajos se anotan en papel y se pierden. | Cada pedido, turno o trabajo queda cargado, con su estado y su aviso. |
| `consorcios` | Los reclamos y consultas de los clientes se pierden entre mensajes. | Cada consulta queda registrada, con quién la atiende y cómo sigue. |
| `integraciones` | Cargo lo mismo en MercadoLibre, en la planilla y en el sistema. | Se carga una vez y los datos pasan solos de un lado al otro. |
| `repetitivo` | Pierdo horas en tareas que se repiten todos los días. | El sistema se encarga y vos revisás. |
| `online` | No me encuentran en internet o no puedo vender online. | Tu negocio aparece en internet y te pueden comprar a cualquier hora. |

**Soluciones** (`src/content/solutions.ts`)
- Problemas de cada una: sistemas de gestión = `stock`, `planillas`, `numeros`, `turnos`, `consorcios`; integraciones = `integraciones`, `planillas`; webs y tiendas = `online`, `stock`; automatizaciones = `repetitivo`, `numeros`. Un problema puede estar en más de una solución; los módulos de cada página salen de la unión de sus problemas. El problema que preselecciona el formulario (`contactProblem`) no cambia.
- Bajadas (`tagline`): "para el día a día del negocio", "para no cargar dos veces", "para vender por internet", "para ganar tiempo".
- Introducción de sistemas de gestión: "Stock, ventas, caja, clientes y turnos, conectados en un mismo sistema." Las otras tres no cambian.
- Página de solución: "Lo que se suele trabar" pasa a "¿Te pasa algo de esto?" y "Ver todos los servicios" a "Ver todas las soluciones".

**Módulos** (`src/content/modules.ts`)
- Clientes: "Los datos y el historial de cada cliente, listos para consultar."
- Facturación: "Cada venta genera su comprobante."
- Integraciones: el rótulo pasa a "MercadoLibre y MercadoPago"; resumen "Las ventas y los cobros de MercadoLibre y MercadoPago entran solos al sistema."
- Tienda: el rótulo pasa a "Pedidos online"; resumen "Los pedidos de tu tienda entran al sistema con el stock y el cobro al día."

**Hero y titular** (`src/content/site.ts`)
- Titular: "Todo tu negocio, en un solo lugar." (antes "Dejá las planillas. Tu negocio en un solo sistema."). La imagen social y su texto alternativo lo toman de ahí.
- Diapositiva 1, bajada: "Sin datos repartidos entre planillas, cuadernos y WhatsApp. Se arma según cómo trabajás y se conecta con lo que ya usás. Nada enlatado." Botones "Contá qué te pasa" y "Ver soluciones".
- Diapositiva 2, rótulo "integraciones"; bajada "Tus planillas, MercadoLibre, MercadoPago y WhatsApp, con los mismos datos y sin cargar nada dos veces." Botones "Contá qué te pasa" y "Ver integraciones".

**Presentación**
- Texto: "SDT diseña y construye sistemas de gestión, integraciones, webs y automatizaciones para pymes y emprendimientos, de la primera charla a la puesta en marcha."
- Puntos: "Una sola persona de punta a punta", "Entregado por etapas", "Se sigue ajustando con el uso".
- La línea "La misma persona que lee tu consulta diseña y construye la solución." sale de la presentación y se elimina (`onePersonLine`). La frase sobre quién responde queda una sola vez, cerrando el contacto (`onePersonClose`). El test de la home pasa de dos lugares a uno.

**Proceso:** solo cambia "Diseño": "Antes de construir nada, ves cómo van a ser las pantallas y los avisos."

**Navegación**
- Se quita "Servicios". Orden: Inicio, Soluciones (desplegable), Proyectos (solo con un proyecto publicado), Contacto.
- El desplegable de Soluciones, en la barra y en el cajón del celular, empieza con "Todas las soluciones", que lleva a `#servicios` de la home (desde otras páginas, a `/#servicios`).

**Secciones y llamados**
- Sección de soluciones de la home (`#servicios`, el id se mantiene porque las redirecciones y los links lo usan): título "Soluciones", bajada "Cuatro tipos de solución que se pueden combinar entre sí."; el bloque "Qué se puede armar" pasa a "Algunos ejemplos de lo que se puede armar".
- Todos los "Contá tu problema" pasan a "Contá qué te pasa": botones del hero, botón del pie y la descripción de la página (meta de `src/app/layout.tsx`: "... Contá qué te pasa y la respuesta llega a tu email.").
- Introducción de contacto: "Alcanza con contar qué te pasa: no hace falta tener todo definido. La respuesta llega a tu email."

**Pendiente para el dueño:** revisar esta lista. Queda sin cambiar el título de la sección de contacto en `/contacto` ("Contá qué se traba en tu negocio") y la pregunta del pie ("¿Algo se traba en tu negocio?").

## Cuatro cambios (2026-12-16)

- **Sin lugares:** el sitio no nombra un país ni una ciudad (decisión del dueño). Se cambiaron el texto de presentación, el pie ("Soluciones IT a medida para tu negocio.") y la descripción de la página. `lang="es-AR"` se mantiene: es la variante del idioma, no se muestra y hace que los lectores de pantalla lean bien el voseo.
- **Módulos generales:** los 14 ejemplos de la home y de "Qué se construye" son simples y no dependen de una app externa ni de un rubro. Ids nuevos: `socios` pasa a `compras`, `expensas` a `cobros` y `whatsapp` a `avisos`. Textos nuevos para revisar: los 14 rótulos y resúmenes de `src/content/modules.ts`.
- **"Cómo se trabaja" con linterna:** cada tarjeta es oscura y se ilumina como con una linterna que revela un dibujo de línea del paso. Sin JS, con movimiento reducido o sin IntersectionObserver se ve iluminada y quieta. Con JS, cada tarjeta se ilumina una vez al cruzar la franja central de la pantalla (escalonadas 120 ms) y, con mouse, el haz sigue al puntero. Decisión: el `li` sostiene la flecha y una superficie interior recorta los efectos, porque `overflow: hidden` en el `li` cortaría las flechas entre tarjetas.
- **Trabajos realizados:** el selector pasa a una fila de botones sobre la vitrina; cada trabajo muestra los marcos a la izquierda y la historia a la derecha (desde 1024 px). Textos nuevos para revisar: ver la lista de títulos y rótulos de arriba.

## Proyectos solo en la home y textos recortados (2026-12-16)

- Los proyectos se muestran solo en la home y la sección se llama "Proyectos" (título, navegación y pie). Las capturas llevan datos ficticios. Las páginas de solución ya no muestran proyectos y se quitó `projectsForSolution`. El ancla sigue siendo `#proyectos`.
- Textos nuevos para revisar:
  - Proyectos: bajada "Sistemas en uso, mostrados con datos ficticios."; contador "N proyectos"; rótulo del selector "Elegí un proyecto"; rótulos de cada proyecto "Problema", "Solución" y "Tipo de solución" / "Tipos de solución".
  - Hero: "Se arma según cómo trabajás y se conecta con lo que ya usás." y "Los mismos datos en todas tus herramientas, sin cargar nada dos veces."
  - Tablero de problemas: bajada "Elegí un tema."; rótulos "Problema" y "Solución"; Datos: "Un solo sistema, con todo ordenado y reportes automáticos."; Stock: "Cada venta y cada compra lo actualizan solas."
  - Presentación: "SDT diseña y construye sistemas, integraciones, webs y automatizaciones para pymes y emprendimientos."
  - Servicios: bajada "Se combinan entre sí."; bloque "Ejemplos de lo que se arma"; reportes: "Cómo viene el negocio, en reportes automáticos."
  - Soluciones: "Las herramientas que ya usás, pasándose los datos solas."; "Una web para que te encuentren y una tienda conectada con tu stock y tus cobros."; "Avisos, reportes y comprobantes que hoy repetís vos, los hace el sistema."
  - Proceso: "Contás cómo trabajás y dónde se traba. Se elige qué resolver primero." / "Antes de construir, ves cómo van a ser las pantallas." / "Por etapas. Probás cada entrega y se ajusta." / "Con el sistema en uso, se ajusta y se suman módulos cuando hacen falta."
  - Contacto: "No hace falta tener todo definido. La respuesta llega a tu email." y "Te responde la misma persona que después construye la solución."
  - 404: "El enlace está mal escrito o la página ya no existe."

## Proyectos en su propia página (2026-12-16)

- Los proyectos salen de la home y pasan a `/proyectos` (banda con "Proyectos", índice de botones con un enlace por proyecto, un bloque por proyecto que alterna de lado desde 1024 px, y el contacto). La página solo existe con proyectos publicados; el menú ("Proyectos") y el pie enlazan a ella en ese caso. Se quitó la redirección `/proyectos` → `/#proyectos` y el selector de la sección.
- Se cargaron cuatro proyectos (taller de motos, consorcios, tienda online y dispensario), todos con `published: false` hasta tener las capturas. Textos nuevos para revisar: los nombres, rubros, problema y solución de `src/content/projects.ts`, y el rótulo del índice "Índice de proyectos".
- No hay sitemap en el proyecto, así que no se agregó la ruta a uno.

## SDT como desarrollador de soluciones IT (2026-12-16)

Decisión del dueño: SDT ya no se presenta como una sola persona ni como un negocio solo para pymes, sino como un desarrollador profesional de soluciones IT que construye cualquier solución, para cualquiera. La voz sigue impersonal ("SDT desarrolla…").

Textos nuevos para revisar:
- Presentación: título "Desarrollo de software a la medida de cada proyecto"; texto "SDT desarrolla soluciones IT a medida para empresas, comercios, profesionales y particulares: del análisis a la puesta en marcha y el soporte."; puntos "Análisis a medida", "Entregas por etapas" y "Soporte continuo".
- Se quitó la frase de cierre del contacto ("Te responde la misma persona…") y su estilo.
- Pie: "Desarrollo de soluciones IT a medida."
- Título del sitio: "SDT · Soluciones IT a medida". Descripción: "Desarrollo de soluciones IT a medida: sistemas, webs, integraciones, automatizaciones y lo que tu proyecto necesite. Contá qué necesitás y la respuesta llega a tu email."
- Servicios, bajada: "Las más comunes, combinables entre sí. También se desarrolla cualquier otra solución."
- FAQ (fuera de la home): "…El alcance se adapta a cómo trabajás hoy, sea cual sea el tamaño."
- PRODUCT.md: posicionamiento y audiencia abiertos; ya no hay reglas que digan que SDT es una sola persona.

## Botón "Contanos" y capturas más grandes (2026-12-16)

Pedido del dueño:
- Los botones "Contá qué te pasa" (las dos diapositivas del hero y el pie) pasan a decir "Contanos".
- La introducción del contacto queda solo en "No hace falta tener todo definido.". La banda de `/contacto` queda en "Contá qué se traba en tu negocio.". El aviso de envío ("La respuesta llega a tu email.") y la descripción del sitio no cambian.
- En `/proyectos` las pantallas se ven más grandes: la página usa un ancho máximo de 1320 px (el resto del sitio, 1140 px) y las pantallas ocupan dos tercios del bloque en vez de 7/12. A 1440 px el marco de compu pasa de unos 630 a 837 px de ancho (a 1280 px, de 630 a 788); las imágenes se piden para 860 px (compu) y 220 px (celular). Las capturas no se volvieron a sacar: ya tienen 2560 px de ancho, el límite era el tamaño del marco.

## Revisión de espacios y tipografías (2026-12-16)

Revisión de todas las páginas a 1440, 1024, 768 y 375 px: márgenes de cada sección, centrado del contenedor, alineación de textos, tamaños y fuentes por rol, cortes de línea y desbordes. La base estaba pareja (secciones a 80 px en compu y 56 px en celular, contenedor centrado, tres fuentes con un uso fijo cada una). Se corrigió:
- Las tarjetas de "Ejemplos de lo que se arma", "Cómo se trabaja" y los problemas de cada solución usan el mismo margen interno (`--card-pad`, 24 px). Antes el texto de cada grupo arrancaba en otra línea (24, 29 y 28 px).
- El texto de los pasos pasa de 14,5 a 15 px, como el de las tarjetas de soluciones.
- La página de privacidad tiene líneas de unos 70 caracteres (antes, unos 95).
- La leyenda de la AAIP queda centrada bajo el botón "Enviar consulta" y con líneas más cortas. Antes ocupaba todo el ancho en letra de 12 px.
- En celular, la barra de dirección de las capturas ya no corta "Seguimiento de consorcios".
