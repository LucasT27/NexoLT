# 28 · Publicar el sitio en Netlify con dominio propio

Fecha: 16 de diciembre de 2026.

## Qué ya está listo en el código

- `netlify.toml` define el build (`npm run build`), Node 22, el plugin de Next.js y los encabezados de seguridad.
- La dirección del sitio sale de la variable `URL` que Netlify define al compilar (`src/lib/site-url.ts`). Cuando agregues el dominio en Netlify, las canónicas, las vistas previas para compartir, `robots.txt` y `sitemap.xml` lo toman solos: no hay que tocar código.
- Las versiones de prueba de Netlify (deploy previews y ramas) salen con `robots.txt` cerrado, para que no aparezcan en buscadores.
- No hace falta cargar variables de entorno ni claves en Netlify.

## Antes de publicar

1. Completar los datos del responsable en `src/content/legal.ts` (lo exige la Ley 25.326; ver docs/27).
2. Unir el PR #1 a `main`, que es la rama que publica Netlify.

## Pasos

### 1. Comprar el dominio

- Para un `.com.ar`: en NIC Argentina (nic.ar), con clave fiscal o Mi Argentina.
- Para un `.com` u otro: en cualquier registrador, o directamente en Netlify (Domains → Register a domain), que deja el DNS configurado solo.

### 2. Crear el sitio en Netlify

1. Netlify → Add new project → Import an existing project → GitHub → repositorio `LucasT27/NexoLT`.
2. Rama de producción: `main`. El resto de la configuración la lee de `netlify.toml`; no hace falta cambiar nada.
3. Deploy. Queda publicado en una dirección `algo.netlify.app`; revisarlo ahí antes de conectar el dominio.

### 3. Conectar el dominio

1. En el sitio: Domain management → Add a domain → escribir el dominio.
2. Elegir una de dos formas:
   - **DNS de Netlify (más simple):** Netlify muestra cuatro servidores de nombres; cargarlos en el registrador (en NIC Argentina: Delegaciones del dominio).
   - **DNS del registrador:** registro `A` del dominio raíz a `75.2.60.5` y `CNAME` de `www` a `algo.netlify.app`.
3. Esperar la propagación (de minutos a 48 horas). Netlify emite el certificado HTTPS solo.
4. Dejar como dominio principal el que prefieras (con o sin `www`); el otro redirige.
5. Volver a publicar una vez (Deploys → Trigger deploy) para que el sitio se compile con el dominio nuevo.

### 4. Formspree

En el panel del formulario de Formspree, limitar los envíos al dominio nuevo (opción de dominios permitidos) para que nadie use el formulario desde otro sitio. Confirmar que las consultas llegan al email correcto.

## Cómo verificar

- `https://tu-dominio/robots.txt` muestra `Allow: /` y la dirección del sitemap con tu dominio.
- `https://tu-dominio/sitemap.xml` lista 8 páginas con tu dominio.
- En cualquier página, ver código fuente: la canónica usa tu dominio.
- Las herramientas para desarrolladores del navegador muestran los encabezados `Content-Security-Policy` y `Strict-Transport-Security`.
- Enviar una consulta de prueba real y confirmar que llega.

## Volver atrás

En Netlify → Deploys, elegir una publicación anterior y tocar "Publish deploy". El sitio vuelve a esa versión al instante; el dominio no cambia.
