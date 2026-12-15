# NexoLT - Sitio web

Sitio institucional de NexoLT para promocionar soluciones IT: sistemas de gestión, automatizaciones, integraciones y desarrollo web para equipos y emprendimientos de Argentina.

URL pública: <https://nexolt.netlify.app/>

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
| Estilos | Tailwind CSS 3 + `src/app/globals.css` (estilos propios del sitio) |
| Componentes UI | shadcn / 21st.dev (`src/components/ui`), Base UI, Radix Slot |
| Animación | framer-motion, tw-animate-css |
| Íconos | lucide-react |
| Tipografías | `next/font/google`: Manrope (display), Inter (texto), Geist (sans) |
| Formulario | Formspree (envío desde el cliente, sin backend propio) |
| Hosting | Netlify + `@netlify/plugin-nextjs` |

No hay base de datos ni API propia.

## Estructura

```text
.
├── AGENTS.md                 # Flujo de trabajo y reglas de calidad
├── netlify.toml              # Build y headers de Netlify
├── components.json           # Configuración de shadcn
├── tailwind.config.ts
├── public/assets/            # Imágenes, CSS/JS legacy y og-image servidos por Next
├── src/
│   ├── app/
│   │   ├── layout.tsx        # Layout raíz, metadata SEO/OG, fuentes, header y footer
│   │   ├── page.tsx          # Home
│   │   ├── data.ts           # Contenido del sitio (servicios, rubros, proyectos, FAQs...)
│   │   ├── components.tsx    # Header, footer, hero de página, bandas de contacto
│   │   ├── contact-form.tsx  # Formulario con validación y estados
│   │   ├── home-diagnostic.tsx
│   │   ├── model-case-tabs.tsx / model-case-demo.tsx  # Proyectos + demo de software
│   │   ├── soluciones/  rubros/  integraciones/
│   │   ├── implementacion/  proyectos/  contacto/
│   │   └── globals.css
│   ├── components/ui/        # Componentes reutilizables (bento, navbar, tabs, cards, button)
│   └── lib/utils.ts          # Helper `cn` (clsx + tailwind-merge)
├── docs/                     # Diagnóstico, backlog, planes y reportes por tarea
├── prospecting/              # Material de prospección comercial (no forma parte del sitio)
└── tools/                    # Scripts auxiliares (no forman parte del sitio)
```

Los textos del sitio se editan en `src/app/data.ts`.

> `index.html` y `assets/` en la raíz son restos de la versión estática anterior: Next no los usa.

## Desarrollo local

Requisitos: Node.js 20 o superior y npm.

```powershell
npm install
```

```powershell
npm run dev
```

Abrir <http://localhost:3000>.

Otros scripts:

```powershell
npm run build
```

```powershell
npm run start
```

## Variables de entorno

Hoy no se necesitan. El endpoint de Formspree es público por diseño y vive en `src/app/contact-form.tsx`.
Si en el futuro se agregan claves, van en `.env.local` (ignorado por Git) y en las variables de entorno de Netlify, nunca en el código.

## QA mínimo antes de cerrar una tarea

- `npm run build` sin errores.
- `npm audit --audit-level=moderate`.
- Revisar desktop y mobile (390px) sin overflow horizontal.
- Revisar consola del navegador sin errores.
- Probar navegación entre páginas y menú.
- Probar formulario vacío, inválido y válido.
- Revisar metadata SEO/OG si se tocó `layout.tsx` o imágenes sociales.

Checklist detallado: [docs/03-checklist-qa-security.md](docs/03-checklist-qa-security.md).

## Seguridad

- No guardar claves, tokens ni credenciales en el repo.
- Mantener `rel="noopener noreferrer"` en enlaces `target="_blank"`.
- El formulario valida en el cliente y usa un campo trampa (`_gotcha`) contra bots.
- No exponer nombres ni datos de clientes en los proyectos de referencia sin autorización.

## Deploy

Netlify despliega automáticamente cada push a `main` (repo `LucasT27/NexoLT`).

Configuración (`netlify.toml`):
- Build command: `npm run build`
- Publish directory: `.next`
- Plugin: `@netlify/plugin-nextjs`

## Rollback

- Un commit por tarea validada por QA.
- Para volver atrás: en Netlify, *Deploys* → elegir el último deploy estable → *Publish deploy*.
- Alternativa por Git: `git revert <commit>` y push a `main`.

## Documentación

Historial completo en [`docs/`](docs/). Los más relevantes del estado actual:

- [12 - Migración a Next.js](docs/12-reporte-migracion-next.md)
- [15 - Sitio multipágina](docs/15-reporte-multipagina.md)
- [16 - Home orientada a soluciones IT](docs/16-reporte-home-it-solutions.md)
- [22 - Integración de componentes 21st](docs/22-reporte-integracion-componentes-21st.md)
- [23 - Proyectos reales y demo de software](docs/23-reporte-proyectos-reales-demo-software.md)
