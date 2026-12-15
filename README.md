# SDT - Sitio web

Sitio de SDT para conseguir clientes de soluciones IT a medida: sistemas de gestión, automatizaciones, integraciones y webs para pymes y emprendimientos de Argentina.

URL pública: <https://nexolt.netlify.app/> (el dominio todavía lleva el nombre anterior; cambiarlo es una decisión aparte).

La home es un "Centro de control" en el azul marino del logo: el visitante elige su problema, ve cómo se resolvería, arma su propio sistema y escribe con el problema ya cargado. Contexto de producto en [PRODUCT.md](PRODUCT.md); diseño aprobado en [docs/superpowers/specs/2026-12-14-home-centro-control-design.md](docs/superpowers/specs/2026-12-14-home-centro-control-design.md).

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
| Animación | framer-motion 12 (respeta `prefers-reduced-motion`) |
| Escena 3D del hero | three 0.182 + @react-three/fiber 9 + @react-three/drei (solo `Line`), cargada a demanda |
| Íconos | lucide-react |
| Tipografías | `next/font/google`: Archivo (variable, eje `wdth`) para títulos y texto, JetBrains Mono para etiquetas técnicas |
| Imagen social | `next/og` (`src/app/opengraph-image.tsx`, generada en el build; baja Archivo de Google Fonts y, si no hay red, usa la fuente por defecto) |
| Formulario | Formspree (envío desde el cliente, sin backend propio) |
| Tests | Vitest 5 + Testing Library + jsdom |
| Hosting | Netlify + `@netlify/plugin-nextjs` |

No hay base de datos, API propia, analítica ni cookies.

`three` está fijado por debajo de 0.183: desde esa versión avisa que `THREE.Clock` está deprecado y @react-three/fiber 9.8 todavía lo usa.

## Rutas

| Ruta | Qué es |
|------|--------|
| `/` | Home: 01 hero (`#inicio`), 02 simulador de problemas (`#problemas`), 03 armado a medida (`#a-medida`), 04 proceso (`#proceso`), 05 rubros (`#rubros`), 06 contacto (`#contacto`) |
| `/contacto` | El formulario de contacto como página propia |
| `/opengraph-image`, `/contacto/opengraph-image` | Imagen social 1200×630, generada en el build (Next la enlaza sola como `og:image` y `twitter:image`) |
| `/icon.svg` | Favicon |

Parámetros de entrada (para los links de los mails por rubro):

- `?problema=<id>` elige un problema al llegar: `stock`, `planillas`, `repetitivo`, `online`, `integraciones`, `turnos`, `consorcios`. Se normaliza (mayúsculas y espacios) y un valor desconocido se ignora. Ejemplo: `/?problema=turnos#problemas`.
- `?origen=` o `utm_source` / `utm_campaign` viajan con la consulta como `origen`.

Las rutas del sitio anterior redirigen de forma permanente (308, en `next.config.ts`):

| Ruta vieja | Destino |
|------|--------|
| `/soluciones` | `/#problemas` |
| `/integraciones` | `/#problemas` |
| `/rubros` | `/#rubros` |
| `/implementacion` | `/#proceso` |
| `/proyectos` | `/` |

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
│   │   ├── layout.tsx         # Fuentes, metadata SEO/OG, header, footer y estado compartido
│   │   ├── page.tsx           # Home: las seis secciones en orden
│   │   ├── contacto/          # Página de contacto (con su propia imagen social, la misma tarjeta)
│   │   ├── opengraph-image.tsx # Imagen social: logo, titular y slogan
│   │   ├── icon.svg           # Favicon: la D del logo sobre azul marino
│   │   └── globals.css        # Tokens (colores del logo, con significado fijo) y estilos de cada sección
│   ├── content/               # Textos del sitio, tipados
│   │   ├── problems.ts        # Catálogo de problemas: frase, caos, resultados, módulos, eventos
│   │   ├── modules.ts         # Módulos que se prenden y apagan en "Armalo a tu manera"
│   │   └── site.ts            # Navegación, redes, rubros, pasos del proceso, FAQs, slogan
│   ├── lib/                   # Lógica pura, con tests
│   │   ├── problem-state.tsx  # ProblemProvider: problema elegido, módulos y origen
│   │   ├── url-params.ts      # Lectura de ?problema= / ?origen= / utm_*
│   │   ├── capability.ts      # Decide si el equipo puede cargar el 3D
│   │   ├── use-motion-allowed.ts
│   │   ├── contact.ts         # Validación, armado del envío y endpoint de Formspree
│   │   ├── palette.ts         # Copia de los colores para el 3D, la imagen social y el color del navegador (test: igual a globals.css)
│   │   └── metadata.ts        # Campos Open Graph compartidos
│   └── components/
│       ├── site/              # Header, footer, logo, encabezado de sección
│       ├── hero/              # 01: chips, diagrama 2D permanente y escena 3D a demanda
│       ├── problems/          # 02: lista de problemas y maqueta Antes / Con sistema
│       ├── custom/            # 03: interruptores de módulos y maqueta armada en vivo
│       ├── process/           # 04: pasos y preguntas frecuentes
│       ├── rubros/            # 05: rubros que eligen su problema típico
│       ├── contact/           # 06: sección y formulario de contacto
│       └── modules/           # Íconos de módulos compartidos
├── public/brand/sdt-logo.svg  # Logo aprobado (vector); lo usan el header, el footer y la imagen social
├── public/assets/             # Restos del sitio anterior que Next sigue sirviendo (no los usa la home)
├── docs/                      # Diagnóstico, planes, specs y reportes por tarea
├── prospecting/               # Material de prospección comercial (no forma parte del sitio)
└── tools/                     # Scripts auxiliares (no forman parte del sitio)
```

Los textos se editan en `src/content/`. Toda maqueta usa datos ficticios y muestra "Ejemplo ilustrativo. Se diseña a medida de tu negocio."

> `index.html` y `assets/` en la raíz son restos de la versión estática anterior: Next no los usa.

### Escena 3D

El hero siempre pinta el diagrama 2D (SVG). La escena 3D se carga recién después del evento `load` y en un momento ocioso, y solo si el equipo cumple todo esto (`src/lib/capability.ts`): ventana de 1024 px o más, puntero fino (mouse o trackpad), memoria suficiente cuando el navegador la informa, WebGL disponible, sin `prefers-reduced-motion` y sin ahorro de datos. Celulares y tablets nunca la descargan. Si el chunk falla, se pierde el contexto WebGL o caen los cuadros por segundo, el hero vuelve al 2D sin saltos.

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

Lo visual (responsive, 3D, movimiento) se revisa en el navegador; ver la checklist de QA abajo.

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
- Revisar movimiento reducido: el hero queda en 2D y nada se mueve solo.
- Revisar metadata SEO/OG si se tocó `layout.tsx`, una página o `opengraph-image.tsx`.
- Lighthouse mobile contra el build de producción: rendimiento ≥ 85, accesibilidad ≥ 95, LCP < 2,5 s.

Checklist detallado: [docs/03-checklist-qa-security.md](docs/03-checklist-qa-security.md).

## Seguridad

- No guardar claves, tokens ni credenciales en el repo.
- Mantener `rel="noopener noreferrer"` en enlaces `target="_blank"`.
- El formulario valida en el cliente, corta el envío a los 15 segundos y usa un campo trampa (`_gotcha`) contra bots.
- No mostrar nombres, logos ni datos de clientes reales, ni cifras o testimonios inventados.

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

- [Spec de la home "Centro de control"](docs/superpowers/specs/2026-12-14-home-centro-control-design.md)
- [25 - Reporte de la home "Centro de control"](docs/25-reporte-home-centro-control.md)
- [12 - Migración a Next.js](docs/12-reporte-migracion-next.md)
- [14 - Formulario real](docs/14-reporte-formulario-real.md)
