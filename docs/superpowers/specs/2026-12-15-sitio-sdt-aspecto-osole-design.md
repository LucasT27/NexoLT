# Sitio SDT con el aspecto de osole

Fecha: 2026-12-15. Reemplaza la parte visual de `2026-12-15-sitio-sdt-estructura-osole-design.md`; los datos, las páginas por solución y las reglas de contenido siguen valiendo.

## Por qué

El dueño quiere arrancar desde una página que se vea como osole.com.ar, sección por sección, y desde ahí ir cambiando. La reestructura anterior copió el orden y el portafolio, pero dejó el estilo oscuro "centro de control", y eso no era lo pedido.

## Qué se replica

El aspecto y la composición de osole: fondo claro, hero con foto a pantalla completa, títulos centrados en mayúsculas con una rayita de acento, tarjetas redondeadas con sombra suave, una sección oscura para los logos, un pie oscuro de tres columnas y un botón flotante de WhatsApp.

## Qué no se copia

El código, los textos, las fotos y el logo de osole son de ellos. Se rehace con el código propio (Next.js) y con contenido de SDT. Rige lo mismo que antes:
- Solo se lee "SDT".
- Voseo e impersonal, sin "nosotros".
- No se inventan clientes, cifras ni testimonios; proyectos y logos se muestran solo con `published`.

## Decisiones del dueño (2026-12-15)

- **Colores de SDT con el estilo de osole:** el verde lima de osole pasa a ser el cian del logo, y las secciones oscuras usan el azul navy.
- **Fotos libres de Unsplash o Pexels** para el hero y las tarjetas de servicios. Se bajan a `public/photos/` y el dueño las puede cambiar.
- **Se saca el simulador "¿Qué te pasa hoy?"** de la portada. Queda en la historia de git.

## Secciones, en orden

1. **Encabezado fijo.**
   - Va transparente sobre el hero y pasa a navy casi opaco al bajar.
   - Logo SDT a la izquierda.
   - Menú en mayúsculas chicas: Inicio, Servicios, Soluciones (desplegable con las cuatro páginas), Proyectos (solo con algo publicado) y Contacto.
   - En el celular, botón de menú con panel lateral.
2. **Hero a pantalla completa**, con foto, capa oscura y contenido centrado.
   - Arriba, una línea chica en mono y en cian, del estilo "// sistemas a medida", con cursor.
   - El titular, la bajada y dos botones redondeados: "Contá tu problema" relleno en cian y "Ver servicios" con borde blanco.
   - Dos diapositivas, igual que osole:
     - **1:** el titular actual, "Dejá las planillas. Tu negocio en un solo sistema.", con su bajada.
     - **2:** integraciones y automatizaciones.
   - Pasan solas cada unos 7 s, con indicadores. Se pausan con el mouse encima o con el foco, y no pasan solas con movimiento reducido.
3. **Qué hace SDT.** Título centrado, un subtítulo, un párrafo que incluye "La misma persona que lee tu consulta diseña y construye la solución." y tres puntos con ícono de tilde.
4. **Servicios**, sobre fondo gris muy claro.
   - **Cuatro tarjetas con foto**, de dos en dos: foto arriba, línea en mono ("// sistemas de gestión"), título, intro de la solución y el botón "Ver más →" a `/soluciones/<slug>`.
   - **"Qué se puede armar"**: grilla de tarjetas chicas con el ícono de cada módulo en un cuadrado de cian claro, título y una línea.
   - **"Cómo se trabaja"**: los cuatro pasos actuales en tarjetas con el número grande y tenue, ícono y flechas entre tarjetas.
5. **Proyectos**, sobre fondo claro con un tinte del acento, solo con algo publicado. Es el portafolio actual con el estilo claro: lista con contador a la izquierda, marcos a la derecha y debajo el nombre, el rubro, el link para visitar, la descripción y las etiquetas.
6. **Empresas que trabajan con sistemas de SDT**, sobre navy con un brillo cian, solo con logos publicados. Título a la izquierda, grilla de logos en celdas con borde y una celda final con "¿Tu negocio necesita su propio sistema?" y el botón "Contá tu caso". Los textos son propios: los de osole no se copian.
7. **Contacto**, sobre fondo gris claro.
   - Título centrado.
   - Tarjetas de datos, solo las reales: WhatsApp cuando haya número, y redes.
   - El formulario actual con el aspecto de osole: campos de dos en dos, selector a lo ancho, mensaje y botón cian centrado. No cambian sus campos ni su validación.
8. **Pie oscuro.**
   - Logo a la izquierda.
   - Columna "Soluciones", con las cuatro páginas y Proyectos.
   - Columna "Contacto", con WhatsApp, redes y `/contacto`.
   - Columna con el lema.
   - Abajo, el renglón de copyright de SDT.
9. **Flotantes:** botón de WhatsApp abajo a la derecha (solo con número cargado) y botón para volver arriba.

## Se va de la portada

El simulador, el diagrama del hero y los chips de problemas, el bloque de preguntas frecuentes (osole no lo tiene) y la banda "Formá parte de nuestro equipo" de osole, que no aplica a una sola persona.

## Páginas de solución y `/contacto`

Toman el mismo estilo claro: una banda de título con foto o en navy, y después las secciones actuales con tarjetas. `/contacto` usa la sección de contacto nueva.

## Estilo, a cargo del constructor

- **Tipografía:** Montserrat 700 para los títulos (centrados, en mayúsculas, unos 32 px) y Open Sans para el texto, ambas por `next/font`. Las líneas chicas van en JetBrains Mono.
- **Formas:** tarjetas con radio de unos 16 px y botones en píldora.
- **Animación:** entrada suave hacia arriba al aparecer las secciones, como osole, y nada con movimiento reducido.
- **Rendimiento:** la foto del hero pasa a ser el elemento más grande al cargar. Se carga con prioridad y bien optimizada. Las demás fotos cargan a medida que aparecen.

## Fuera de alcance

Nuevos textos de marketing más allá de los necesarios para llenar las secciones (quedan listados para que el dueño los revise), analítica y cookies.
