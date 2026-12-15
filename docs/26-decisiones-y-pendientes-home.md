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
- Siguen: el pie todavía dice "Soluciones IT a medida para negocios de Argentina." y la descripción de la página (metadatos) enumera las cuatro categorías; Distribución y Asociaciones comparten problema (fase 2); el detector de Impeccable no marca estos rasgos (mismo resultado antes y después: solo `nested-cards` en los fragmentos del caos y el marco del celular).
