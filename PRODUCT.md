# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Audiencia abierta: empresas, comercios, profesionales y particulares que sienten que su operación se traba: stock que no coincide, información repartida en planillas y WhatsApp, tareas que se hacen a mano, una web que no trae clientes.

Situación principal de llegada: reciben un mail de SDT pensado para su tipo de negocio (por ejemplo talleres de autos o motos, administraciones de consorcios, empresas que necesitan un ERP) y entran al sitio desde el link. Llegan con poco tiempo y algo de desconfianza, muchas veces desde el celular. Su tarea en el sitio: reconocer rápido su propio problema, entender que tiene solución a medida y decidir si vale la pena escribir.

Audiencias secundarias: gente que llega por Instagram, LinkedIn o por recomendación.

## Product Purpose

El sitio existe para conseguir clientes para soluciones IT a medida: sistemas de gestión (tipo ERP), automatizaciones, integraciones entre herramientas y desarrollo web.

Éxito: que el visitante se identifique con un problema concreto en segundos, vea de forma clara e interactiva cómo se vería resuelto, entienda que todo se adapta a su negocio y deje su consulta.

## Positioning

- Todo es a medida: no se vende software enlatado ni plantillas. Lo que se muestra son ejemplos de soluciones que después se diseñan para cada negocio.
- SDT se presenta como un desarrollador de soluciones IT que construye cualquier tipo de solución, para cualquiera: análisis, diseño, desarrollo, puesta en marcha y soporte. Voz impersonal ("SDT desarrolla…"), sin decir nunca que es una sola persona ni que es un equipo.
- Se conecta con lo que el negocio ya usa (planillas, WhatsApp, MercadoLibre, MercadoPago, email) en lugar de obligar a cambiar todo.

## Operating Context

- El tráfico principal viene de campañas de mail segmentadas por rubro que envía el dueño de SDT. Cada mail ofrece la solución que corresponde a ese tipo de empresa.
- El visitante compara mentalmente con planillas, cuadernos, grupos de WhatsApp y sistemas genéricos que ya probó o conoce.
- Contacto disponible hoy: formulario del sitio (Formspree), Instagram y LinkedIn.

## Capabilities and Constraints

- Sitio en Next.js 15 + TypeScript + Tailwind, deploy en Netlify. Contenido centralizado en `src/content/` (problemas, módulos, soluciones, proyectos, clientes y los textos del sitio). `projects.ts` y `clients.ts` salen vacíos y `whatsappNumber` sale como `''`: lo que depende de datos del dueño no se muestra hasta que se cargan.
- Tipos de solución que se ofrecen: sistemas de gestión y ERP, sistemas para talleres (autos/motos), sistemas para administración de consorcios, automatizaciones, integraciones, webs y ecommerce.
- El sitio es anónimo: sin nombre ni foto del dueño. No decir que SDT es una sola persona ni insinuar un equipo; la voz es impersonal.
- Posicionamiento (decisión del dueño, 2026-12-16): SDT se presenta como un desarrollador profesional de soluciones IT a medida, para cualquier público, no solo pymes.
- Voz: neutral y centrada en el visitante (voseo imperativo: "Elegí", "Contá"), sin "nosotros" ni primera persona.
- Los proyectos y logos reales se muestran solo con el OK de cada cliente, mediante `published` en `src/content/projects.ts` y `src/content/clients.ts`. Sin esa marca, o sin datos cargados, la sección no se muestra. Las capturas no deben traer datos reales de los clientes de los clientes.
- Campaña CannaERP (asociaciones y clubes): el sitio general les muestra un ERP genérico y lo que se puede hacer con él, no el producto específico.
- No mostrar cifras, testimonios ni casos inventados. Las estadísticas actuales del sitio (18+ procesos, 240+ horas, 32+ integraciones, 12+ proyectos) no son reales y deben eliminarse.
- Idioma: español rioplatense (voseo), con tildes correctas.
- El sitio no nombra un país ni una ciudad (decisión del dueño, 2026-12-16).
- Indecisos:
  - Páginas de entrada por rubro (talleres, consorcios, ERP) para linkear desde cada mail: confirmadas como necesidad futura, sin diseñar todavía.
  - Si se publica el número de WhatsApp: el bloque de contacto ya existe y aparece solo cuando `whatsappNumber` en `src/content/site.ts` tiene un número.

## Brand Commitments

- Nombre: SDT (decisión del dueño, 2026-12-15; antes NexoLT). Se escribe solo la sigla: qué significa no aparece en ningún lado (textos, metadatos, textos alternativos, comentarios ni imagen social). Slogan existente: "Si tiene solución, no es un problema."
- Logo: `public/brand/sdt-logo.svg`, vector aprobado por el dueño (2026-12-15) y usado tal cual: letras blancas `#FFFFFF`, el chevron de la D en cian `#2BC6E9` sobre su cara azul petróleo `#0878A0`, fondo transparente pensado para el azul marino `#23335D`. El favicon (`src/app/icon.svg`) es la D del logo sobre un cuadrado azul marino. Los PNG de la raíz (`LOGO_PAGINA.png`, `LOGO_INSTAGRAM.png`, en verde `#007d5b`) son de la marca anterior; Instagram y mails pueden actualizarse después.
- Paleta (2026-12-15): la del logo. Páginas claras con el azul marino `#23335D` y el cian del logo como acentos y en las bandas oscuras; el azul petróleo es la forma legible del cian sobre fondo claro. Tokens y contrastes en `src/app/globals.css`, `src/lib/palette.ts` y `docs/26-decisiones-y-pendientes-home.md`.
- Perfiles: Instagram `@nexolt.ar` y LinkedIn (`nexo-lt-8b2152410`), todavía con el nombre anterior. El sitio los muestra solo como "Instagram" y "LinkedIn"; si cambian de usuario, actualizar los links en `src/content/site.ts`.
- Dirección visual vigente (2026-12-15): páginas claras con la composición de osole.com.ar (ritmo, bandas, carrusel de fotos), con el azul marino y el cian de SDT como acentos y en las bandas oscuras. Antes (2026-12-14) fue "cibernética profesional" / "Centro de control".
- Cambio de dirección (2026-12-15): el dueño pasó al aspecto de osole en los colores de SDT: página clara con bandas oscuras. Reemplazó al "Centro de control" de fondo azul marino; ver `docs/26-decisiones-y-pendientes-home.md`.
- Requisito explícito: el diseño no tiene que parecer genérico ni hecho con IA.

## Evidence on Hand

- Existen proyectos reales entregados (gestión con ventas multicanal y MercadoLibre, gestión para asociaciones con WhatsApp, ecommerce con MercadoPago, automatización de publicaciones en redes). Sirven para respaldar qué se sabe hacer; se muestran como proyectos solo con el OK de cada cliente (ver Capabilities and Constraints).
- No hay testimonios, métricas verificadas, logos de clientes ni prensa. No inventarlos.
- Imágenes actuales en `public/assets/images/` (fotos de stock).

## Product Principles

1. El problema del visitante va primero y se dice con sus palabras, no con jerga técnica.
2. Mostrar en lugar de explicar: el visitante tiene que ver cómo se vería su negocio ordenado.
3. Todo es adaptable: cada ejemplo deja claro que se diseña a medida.
4. Honestidad total: nada de cifras, clientes ni testimonios inventados.
5. Claridad rápida: en segundos se entiende qué se resuelve y cómo dar el siguiente paso.

## Accessibility & Inclusion

- Toda pantalla responsive; el celular es un escenario principal de llegada.
- Formularios con validación y estados de carga, error y éxito (regla de `AGENTS.md`).
- Respetar la preferencia de movimiento reducido en todas las animaciones.
