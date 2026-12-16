# SDT - Sitio web

Sitio de SDT para conseguir clientes de soluciones IT a medida: sistemas de gestión, automatizaciones, integraciones y webs para pymes y emprendimientos.

URL pública: <https://nexolt.netlify.app/> (el dominio todavía lleva el nombre anterior; cambiarlo es una decisión aparte).

La home tiene un aspecto claro, con bandas oscuras, que sigue el de osole.com.ar con los colores, los textos y el logo de SDT: hero con carrusel de fotos, problemas del día a día ("¿Te pasa algo de esto?"), presentación, soluciones, trabajos realizados (solo los publicados), clientes y contacto. Cada solución tiene además su propia página. Contexto de producto en [PRODUCT.md](PRODUCT.md); diseño base en [docs/superpowers/specs/2026-12-14-home-centro-control-design.md](docs/superpowers/specs/2026-12-14-home-centro-control-design.md) y estructura actual (servicios, soluciones y portafolio) en [docs/superpowers/specs/2026-12-15-sitio-sdt-estructura-osole-design.md](docs/superpowers/specs/2026-12-15-sitio-sdt-estructura-osole-design.md).

## Flujo de trabajo obligatorio

Este proyecto se trabaja siguiendo [AGENTS.md](AGENTS.md):

```text
Diagnóstico → Backlog → Tarea 1 → Implementación → QA → Corrección → Tarea 2 → Deploy → Documentación
```

Cada tarea cerrada deja un reporte numerado en `docs/`.

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 15 (App Router) + React 19 |
| Lenguaje | TypeScript 5 |
| Estilos | Tailwind CSS 3 (sin preflight) + `src/app/globals.css` con los tokens y estilos del sitio |
| Animación | Solo CSS y un poco de JavaScript propio (respeta `prefers-reduced-motion`) |
| Íconos | lucide-react |
| Tipografías | `next/font/google`: Montserrat para títulos, Open Sans para texto y JetBrains Mono para las líneas técnicas chicas |
| Imagen social | `next/og` (`src/app/opengraph-image.tsx` y la de cada solución, generadas en el build; baja Montserrat de Google Fonts y, si no hay red, usa la fuente por defecto) |
| Formulario | Formspree (envío desde el cliente, sin backend propio) |
| Tests | Vitest 5 + Testing Library + jsdom |
| Hosting | Netlify + `@netlify/plugin-nextjs` |

No hay base de datos, API propia, analítica ni cookies.

El sitio no usa ninguna librería 3D ni de animación: el movimiento es CSS y código propio, y el hero es un carrusel de dos fotos.

## Rutas

| Ruta | Qué es |
|------|--------|
| `/` | Home: hero (`#inicio`), problemas (`#problemas`), presentación, soluciones (`#servicios`), trabajos realizados (`#proyectos`, solo con trabajos publicados), proceso (`#proceso`), logos de clientes (`#clientes`, solo con clientes publicados) y contacto (`#contacto`) |
| `/contacto` | El formulario de contacto como página propia |
| `/soluciones/[slug]` | Una página por solución (`sistemas-de-gestion`, `integraciones`, `webs-y-tiendas`, `automatizaciones`), estáticas |
| `/opengraph-image`, `/contacto/opengraph-image`, `/soluciones/[slug]/opengraph-image` | Imagen social 1200×630, generada en el build (Next la enlaza sola como `og:image` y `twitter:image`) |
| `/icon.svg` | Favicon |

Parámetros de entrada (para los links de los mails por rubro):

- `?problema=<id>` elige un problema al llegar: `stock`, `planillas`, `repetitivo`, `online`, `integraciones`, `turnos`, `consorcios`. Se normaliza (mayúsculas y espacios) y un valor desconocido se ignora. Preselecciona el problema en el formulario de contacto. Ejemplo: `/?problema=turnos#contacto`.
- `?origen=` o `utm_source` / `utm_campaign` viajan con la consulta como `origen`.

Las rutas del sitio anterior redirigen de forma permanente (308, en `next.config.ts`):

| Ruta vieja | Destino |
|------|--------|
| `/soluciones` | `/#servicios` |
| `/integraciones` | `/soluciones/integraciones` |
| `/rubros` | `/#servicios` |
| `/implementacion` | `/#proceso` |
| `/proyectos` | `/#proyectos` |

## Estructura

```text
.
├── AGENTS.md                  # Flujo de trabajo y reglas de calidad
├── PRODUCT.md                 # Contexto de producto, voz y restricciones de marca
├── netlify.toml               # Build y headers de Netlify
├── next.config.ts             # Redirecciones de las rutas viejas
├── vitest.config.ts           # Tests (jsdom, alias @/)
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Fuentes, metadata SEO/OG, header, footer, botones flotantes y estado compartido
│   │   ├── page.tsx           # Home: las secciones en orden (hero, problemas, presentación, soluciones; portafolio y logos solo con datos publicados)
│   │   ├── contacto/          # Página de contacto (con su propia imagen social, la misma tarjeta)
│   │   ├── soluciones/[slug]/ # Página de cada solución y su imagen social
│   │   ├── opengraph-image.tsx # Imagen social: logo, titular y slogan
│   │   ├── icon.svg           # Favicon: la D del logo sobre azul marino
│   │   └── globals.css        # Tokens (colores del logo, con significado fijo) y estilos de cada sección
│   ├── content/               # Textos del sitio, tipados
│   │   ├── problems.ts        # Catálogo de problemas: id, frase (en primera persona, la del visitante), `outcome` (la línea de abajo) y módulos
│   │   ├── modules.ts         # Módulos que las páginas de solución usan como ejemplos de "qué se construye"
│   │   ├── solutions.ts       # Las cuatro soluciones: textos, problemas que cubren y contacto
│   │   ├── projects.ts        # Trabajos realizados (sale vacío; `challenge` y `done` en palabras de todos los días, sin tecnologías; `published` con el OK del cliente)
│   │   ├── clients.ts         # Logos de clientes (sale vacío; `published` con el OK del cliente)
│   │   └── site.ts            # Navegación, redes, WhatsApp, pasos del proceso, FAQs (guardadas, sin pantalla), slogan
│   ├── lib/                   # Lógica pura, con tests
│   │   ├── problem-state.tsx  # ProblemProvider: problema elegido y origen (también el que fija cada página de solución)
│   │   ├── url-params.ts      # Lectura de ?problema= / ?origen= / utm_*
│   │   ├── use-motion-allowed.ts
│   │   ├── contact.ts         # Validación, armado del envío y endpoint de Formspree
│   │   ├── palette.ts         # Copia de los colores para la imagen social y el color del navegador (test: igual a globals.css)
│   │   └── metadata.ts        # Campos Open Graph compartidos
│   └── components/
│       ├── site/              # Header, footer, logo, botones flotantes, banda de página, encabezado de sección, kicker y reveal
│       ├── problems/          # Problemas: "¿Te pasa algo de esto?", una tarjeta por problema con el link a su solución
│       ├── about/             # Presentación: texto y puntos
│       ├── hero/              # Hero: carrusel de dos fotos con titular y botones
│       ├── services/          # Soluciones: las cuatro soluciones, los módulos de ejemplo y el proceso
│       ├── portfolio/         # Trabajos realizados: marcos de compu y celular, pantalla con recorrido, vitrina con la historia y sección
│       ├── process/           # Proceso: los pasos del trabajo (los muestra la sección de servicios)
│       ├── clients/           # Logos de clientes publicados
│       ├── solutions/         # Página de cada solución y su entrada al estado compartido
│       ├── contact/           # Contacto: sección (con WhatsApp si hay número) y formulario
│       └── modules/           # Tarjeta e íconos de los módulos (los usan servicios y las páginas de solución)
├── public/brand/sdt-logo.svg  # Logo aprobado (vector); lo usan el header, el footer y la imagen social
├── public/assets/             # Restos del sitio anterior que Next sigue sirviendo (no los usa la home)
├── docs/                      # Diagnóstico, planes, specs y reportes por tarea
├── prospecting/               # Material de prospección comercial (no forma parte del sitio)
└── tools/                     # Scripts auxiliares (no forman parte del sitio)
```

Los textos se editan en `src/content/`. Toda maqueta usa datos ficticios y muestra "Ejemplo ilustrativo. Se diseña a medida de tu negocio."

> `index.html` y `assets/` en la raíz son restos de la versión estática anterior: Next no los usa.

### Proyectos, logos y WhatsApp

Lo que depende de datos del dueño sale vacío y no se muestra hasta que se carga: `projects` en `src/content/projects.ts`, `clients` en `src/content/clients.ts` y `whatsappNumber` en `src/content/site.ts`. Cada proyecto y cada cliente lleva `published`, que solo va en `true` con el OK del cliente. Las capturas van en `public/projects/<slug>/` (página completa, a 1440 y 390 px) y los logos en `public/clients/`. Cómo cargarlos, paso a paso: sección "Sitio con estructura de portafolio" de [docs/26](docs/26-decisiones-y-pendientes-home.md).

## Desarrollo local

Requisitos: Node.js 20.9 o superior (lo pide `sharp`, que Next usa para las imágenes) y npm. Netlify compila con Node 22, fijado en `netlify.toml`.

```powershell
npm install
```

```powershell
npm run dev
```

Abrir <http://localhost:3000>.

Otros scripts:

```powershell
npm test
```

```powershell
npm run build
```

```powershell
npm run start
```

`npm run dev` y `npm run build` usan la misma carpeta `.next`: cortar el servidor de desarrollo antes de hacer un build.

## Tests

```powershell
npm test
```

Corre `vitest run --configLoader runner` sobre `src/**/*.test.{ts,tsx}`: lógica de `src/lib`, catálogos de contenido, redirecciones, metadata y comportamiento de cada sección con Testing Library. Vite muestra un aviso de que el config loader `runner` está deprecado: es conocido y no afecta los resultados.

Lo visual (responsive, marcos con recorrido, movimiento) se revisa en el navegador; ver la checklist de QA abajo.

## Variables de entorno

Hoy no se necesitan. El endpoint de Formspree es público por diseño y vive en `src/lib/contact.ts`.
Si en el futuro se agregan claves, van en `.env.local` (ignorado por Git) y en las variables de entorno de Netlify, nunca en el código.

## QA mínimo antes de cerrar una tarea

- `npm test`, `npx tsc --noEmit` y `npm run build` sin errores.
- `npm audit --audit-level=moderate`.
- Revisar 1440, 1024, 768 y 390 px sin overflow horizontal.
- Revisar consola del navegador sin errores ni avisos de hidratación.
- Probar todo con teclado (foco visible).
- Probar formulario vacío, inválido y válido (sin enviar a Formspree desde pruebas).
- Probar `?problema=` válido, con mayúsculas o espacios y desconocido.
- Revisar movimiento reducido: el hero no avanza solo, el cursor no parpadea, `Reveal` no oculta nada y las capturas no se recorren solas.
- Revisar metadata SEO/OG si se tocó `layout.tsx`, una página o `opengraph-image.tsx`.
- Lighthouse mobile contra el build de producción: rendimiento ≥ 85, accesibilidad ≥ 95, LCP < 2,5 s.

Checklist detallado: [docs/03-checklist-qa-security.md](docs/03-checklist-qa-security.md).

## Seguridad

- No guardar claves, tokens ni credenciales en el repo.
- Mantener `rel="noopener noreferrer"` en enlaces `target="_blank"`.
- El formulario valida en el cliente, corta el envío a los 15 segundos y usa un campo trampa (`_gotcha`) contra bots.
- Mostrar proyectos y logos de clientes solo con `published` y el OK de cada cliente; nunca cifras o testimonios inventados.

## Deploy

Netlify despliega automáticamente cada push a `main` (repo `LucasT27/NexoLT`).

Configuración (`netlify.toml`):
- Build command: `npm run build`
- Publish directory: `.next`
- Plugin: `@netlify/plugin-nextjs`
- Node: 22 (`[build.environment] NODE_VERSION`)
- Encabezados de seguridad básicos en todas las rutas: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` y `Permissions-Policy` sin cámara, micrófono ni ubicación. Todavía sin CSP.

## Rollback

- Un commit por tarea validada por QA.
- Para volver atrás: en Netlify, *Deploys* → elegir el último deploy estable → *Publish deploy*.
- Alternativa por Git: `git revert <commit>` y push a `main`.

## Documentación

Historial completo en [`docs/`](docs/). Los más relevantes del estado actual:

- [Spec del aspecto de osole](docs/superpowers/specs/2026-12-15-sitio-sdt-aspecto-osole-design.md)
- [Spec de la home "Centro de control"](docs/superpowers/specs/2026-12-14-home-centro-control-design.md)
- [25 - Reporte de la home "Centro de control"](docs/25-reporte-home-centro-control.md)
- [12 - Migración a Next.js](docs/12-reporte-migracion-next.md)
- [14 - Formulario real](docs/14-reporte-formulario-real.md)
