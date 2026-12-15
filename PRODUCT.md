# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dueños, encargados y administradores de pymes, emprendimientos y empresas de Argentina que sienten que su operación se traba: stock que no coincide, información repartida en planillas y WhatsApp, tareas que se hacen a mano, una web que no trae clientes.

Situación principal de llegada: reciben un mail de NexoLT pensado para su tipo de negocio (por ejemplo talleres de autos o motos, administraciones de consorcios, pymes que necesitan un ERP) y entran al sitio desde el link. Llegan con poco tiempo y algo de desconfianza, muchas veces desde el celular. Su tarea en el sitio: reconocer rápido su propio problema, entender que tiene solución a medida y decidir si vale la pena escribir.

Audiencias secundarias: gente que llega por Instagram (@nexolt.ar), LinkedIn o por recomendación.

## Product Purpose

El sitio existe para conseguir clientes para soluciones IT a medida: sistemas de gestión (tipo ERP), automatizaciones, integraciones entre herramientas y desarrollo web.

Éxito: que el visitante se identifique con un problema concreto en segundos, vea de forma clara e interactiva cómo se vería resuelto, entienda que todo se adapta a su negocio y deje su consulta.

## Positioning

- Todo es a medida: no se vende software enlatado ni plantillas. Lo que se muestra son ejemplos de soluciones que después se diseñan para cada negocio.
- Una sola persona acompaña el proyecto de punta a punta: diagnóstico, diseño, desarrollo, puesta en marcha y mejora.
- Se conecta con lo que el negocio ya usa (planillas, WhatsApp, MercadoLibre, MercadoPago, email) en lugar de obligar a cambiar todo.

## Operating Context

- El tráfico principal viene de campañas de mail segmentadas por rubro que envía el dueño de NexoLT. Cada mail ofrece la solución que corresponde a ese tipo de empresa.
- El visitante compara mentalmente con planillas, cuadernos, grupos de WhatsApp y sistemas genéricos que ya probó o conoce.
- Contacto disponible hoy: formulario del sitio (Formspree), Instagram y LinkedIn.

## Capabilities and Constraints

- Sitio en Next.js 15 + TypeScript + Tailwind, deploy en Netlify. Contenido centralizado en `src/content/` (catálogos de problemas y módulos, y los textos del sitio).
- Tipos de solución que se ofrecen: sistemas de gestión y ERP para pymes, sistemas para talleres (autos/motos), sistemas para administración de consorcios, automatizaciones, integraciones, webs y ecommerce.
- NexoLT es una sola persona y el sitio es anónimo: sin nombre ni foto del dueño. No mostrar ni insinuar un equipo que no existe.
- Voz: neutral y centrada en el visitante (voseo imperativo: "Elegí", "Contá"), sin "nosotros" ni primera persona.
- No mostrar nombres, logos ni datos de clientes reales en esta etapa. A futuro puede haber un apartado de empresas con las que se trabajó, con imágenes y validación, solo con permiso de cada empresa.
- Campaña CannaERP (asociaciones y clubes): el sitio general les muestra un ERP genérico y lo que se puede hacer con él, no el producto específico.
- No mostrar cifras, testimonios ni casos inventados. Las estadísticas actuales del sitio (18+ procesos, 240+ horas, 32+ integraciones, 12+ proyectos) no son reales y deben eliminarse.
- Idioma: español rioplatense (voseo), con tildes correctas.
- Indecisos:
  - Páginas de entrada por rubro (talleres, consorcios, ERP pyme) para linkear desde cada mail: confirmadas como necesidad futura, sin diseñar todavía.
  - Si se suma WhatsApp como canal de contacto.

## Brand Commitments

- Nombre: NexoLT. Slogan existente: "Si tiene solución, no es un problema."
- Logos: `LOGO_PAGINA.png`, `LOGO_INSTAGRAM.png` (raíz del repo), en verde `#007d5b`. En la web nueva, el "LT" del logotipo pasa a cian (decisión del dueño, 2026-12-14); Instagram y mails pueden actualizarse después.
- Perfiles: Instagram `@nexolt.ar`, LinkedIn de NexoLT.
- Dirección visual elegida por el dueño (2026-12-14): base "cibernética profesional", dirección "Centro de control".
- Requisito explícito: el diseño no tiene que parecer genérico ni hecho con IA.

## Evidence on Hand

- Existen proyectos reales entregados (gestión con ventas multicanal y MercadoLibre, gestión para asociaciones con WhatsApp, ecommerce con MercadoPago, automatización de publicaciones en redes). Sirven para respaldar qué se sabe hacer, pero no se muestran por nombre ni como casos.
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
