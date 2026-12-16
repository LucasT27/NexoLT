# 27 · Auditoría de QA, seguridad y temas legales

Fecha: 16 de diciembre de 2026. Rama `feat/home-centro-control`.

No es asesoramiento legal: la parte legal sale de leer las normas vigentes y conviene que la revise un abogado o un contador antes de publicar.

## Resumen

| Área | Estado | Qué falta |
|---|---|---|
| Front | Funciona en todas las páginas, en compu y celular | Nada bloqueante |
| Back (formulario) | Valida, maneja errores y no expone datos | Contrato con Formspree (ver legal) |
| Seguridad | Se agregaron CSP y HSTS; sin secretos ni vulnerabilidades en producción | Configurar ESLint (opcional) |
| Legal | Aviso de privacidad, consentimiento y leyenda de la AAIP agregados; permisos de los clientes conseguidos | Datos del responsable si se quiere cumplir del todo |
| Publicación | Listo para Netlify con dominio propio; `robots.txt` y `sitemap.xml` agregados | Dominio `sdtcode.com` comprado; falta crear el sitio (docs/28) |

## 1. Front

Probado con `next build` + `next start` en el navegador.

- Las 8 páginas responden bien: `/`, `/proyectos`, `/contacto`, `/privacidad`, las 4 de soluciones; una ruta inexistente da 404 con `noindex`.
- Las redirecciones viejas (`/soluciones`, `/integraciones`, `/rubros`, `/implementacion`) siguen funcionando.
- Cada página tiene un solo `h1`, título, descripción, canónica e imagen para compartir.
- Todas las imágenes tienen `alt`. Todos los enlaces internos y anclas existen.
- Sin desborde horizontal a 320, 390 y 1440 px.
- Menú de celular: abre, cierra con Escape y devuelve el foco al botón.
- Ninguna página pide nada a otros sitios: las fuentes se sirven desde el propio sitio.
- Peso: unos 131 KB de JS y 10 KB de CSS; el contenido principal aparece en unos 250 ms en local.
- 233 pruebas automáticas pasan y TypeScript no da errores.

## 2. Back (formulario de contacto)

El sitio no tiene servidor propio ni base de datos: el formulario envía directo a Formspree, que reenvía la consulta por email.

- Validación: nombre (mínimo 2), email con formato, mensaje (mínimo 10, máximo 5000) y ahora el consentimiento. Los errores aparecen en cada campo y el foco va al primero.
- Estados probados con el envío simulado: enviando, enviado y error. Si falla, el texto escrito se conserva.
- Campo trampa contra bots (`campo_oculto`). **Corregido (16/12):** era `_gotcha` y, si venía completo, la página mostraba "Consulta recibida" sin enviar nada. El autocompletado del navegador o un gestor de contraseñas puede llenarlo, así que una persona real podía perder su consulta. Ahora la consulta siempre se envía y, si el campo trampa viene completo, llega con el asunto "Posible spam: consulta desde el sitio".
- **Corregido:** si alguien enviaba antes de que cargara el script, el navegador ponía nombre, email y mensaje en la dirección de la página. Ahora en ese caso envía por POST directo a Formspree.
- **Corregido:** el mensaje no tenía límite de largo; ahora tiene 5000 caracteres.

## 3. Seguridad

- **Agregado:** política de seguridad de contenido (CSP) en todas las páginas. Scripts, estilos, fuentes e imágenes solo del propio sitio; el formulario solo puede hablar con Formspree; ningún sitio puede meter estas páginas en un iframe. Probado: las páginas funcionan y un pedido a otro sitio queda bloqueado.
- **Agregado:** HSTS (obliga HTTPS por un año).
- Ya estaban, en `netlify.toml`: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`.
- La CSP permite scripts en línea porque Next.js los necesita para arrancar la página; cerrarlo más obliga a volver dinámicas todas las páginas.
- No hay claves, tokens ni `.env` en el repositorio. El id de Formspree es público por diseño.
- No se usa `dangerouslySetInnerHTML`. Los enlaces externos abren con `noopener noreferrer`.
- `npm audit`: 0 vulnerabilidades en lo que se publica. Hay 1 moderada solo en herramientas de desarrollo (`semver` dentro de Babel); no llega al sitio.
- `npm run lint` no corre: el proyecto no tiene ESLint configurado y Next.js 16 va a quitar ese comando. Opcional: configurar ESLint.

## 4. Legal

### Hecho

- **Aviso y consentimiento (Ley 25.326 arts. 5, 6 y 12):** el formulario tiene una casilla sin marcar que nombra el envío a Formspree (Estados Unidos) y enlaza la política. Sin marcarla no se envía. El email que llega dice `privacidad: aceptada`.
- **Leyenda de la AAIP (Res. AAIP 14/2018 art. 3):** textual, debajo del formulario y en la política.
- **Página `/privacidad`:** responsable, datos que se piden, para qué, quién más los recibe (Formspree y Netlify), cuánto tiempo, derechos y plazos (acceso en 10 días corridos, corrección o borrado en 5 días hábiles), y que no hay cookies. Enlazada desde el pie.
- **Cookies:** el sitio no usa cookies ni analítica, así que no hace falta banner.

### Falta, y lo tiene que decidir o hacer el dueño

1. **Datos del responsable: decidido, solo SDT.** La ley pide identidad y domicilio de quien guarda los datos, y con solo "SDT" no se cumple del todo. El 16/12/2026 el dueño eligió dejar solo SDT, sabiendo que es un riesgo bajo: como referencia, osole.com.ar no tiene política de privacidad, ni consentimiento, ni la leyenda de la AAIP. Si más adelante se quiere cumplir del todo, alcanza con completar nombre o razón social, CUIT, domicilio y email en `src/content/legal.ts`.
2. **Plazo de guarda.** La política dice "hasta dos años después del último contacto". Es una propuesta; cambiarla si se prefiere otro plazo.
3. **Contrato con Formspree (transferencia a EE. UU.).** Estados Unidos no está en la lista de países adecuados de la AAIP. Además del consentimiento, lo prolijo es tener un acuerdo de tratamiento de datos con cláusulas modelo (Disp. 60/2016 Anexo II, Res. AAIP 198/2023 o Res. AAIP 188/2026). Pedirle a Formspree su acuerdo de procesamiento de datos (DPA). Si no lo ofrece, la alternativa es enviar el email con una función propia en Netlify.
4. **Fotos con personas reconocibles (Código Civil y Comercial art. 53): listo.** La licencia de Unsplash no cubre el uso de la imagen de las personas que aparecen, y tres fotos tenían caras. El 16/12/2026 se cambiaron por fotos de Unsplash sin caras ni marcas legibles (créditos en docs/26):
   - `hero-planillas.jpg` (portada y banda de Proyectos): una notebook con planillas sobre un escritorio. Antes mostraba dos hombres y carteles de marcas reales.
   - `sistemas-de-gestion.jpg`: manos con una tablet con un listado de stock. Al nombre de la aplicación que se veía en la pantalla se le aplicó un desenfoque.
   - `webs-y-tiendas.jpg`: una persona armando un paquete, sin que se le vea la cara.
5. **Permiso de los clientes: listo.** El dueño confirmó el 16/12/2026 que tiene el permiso de los clientes. Conviene guardarlo por escrito (un email de cada uno alcanza). En la captura de la tienda se ven productos de otras marcas: queda cubierto si la tienda confirma que tiene los derechos de esas fotos.
6. **Registro de la base en la AAIP.** No está claro si una casilla de consultas obliga a registrarse. Es gratis (trámite por TAD con clave fiscal). Consultarlo con el contador.
7. **Data Fiscal (ARCA, RG 1415 arts. 24-25, según RG 4042/2017).** Obliga a quien vende o presta servicios por internet a mostrar el formulario 960/D en la portada. Un sitio que solo muestra servicios a empresas probablemente no está alcanzado; si se factura a consumidores finales, conviene ponerlo. También muestra el nombre del titular.

### No aplica

- Botón de arrepentimiento y botón de baja: la Disp. 954/2025 los exige a quien vende a distancia; el sitio no vende ni contrata en línea.
- Ley 26.653 de accesibilidad web: alcanza al Estado y a quien le presta servicios. Igual el sitio ya cumple buenas prácticas (contraste, foco, etiquetas, movimiento reducido).

## 5. Publicación

- El sitio todavía no existe en la cuenta de Netlify. Se va a publicar ahí con un dominio propio que falta comprar.
- **Resuelto:** las canónicas y las vistas previas para compartir apuntaban a `https://nexolt.netlify.app`, que da 404. Ahora toman el dominio que Netlify define al compilar (`src/lib/site-url.ts`), así que comprar el dominio no requiere cambiar código.
- **Agregado:** `robots.txt` y `sitemap.xml` (8 páginas). En las versiones de prueba de Netlify, `robots.txt` cierra el sitio a los buscadores.
- Pasos para publicar: docs/28-publicar-en-netlify.md.

## Cómo probarlo

```powershell
npx vitest run
npx tsc --noEmit
npm run build
```

Después, con el servidor de producción (`npm run start -- -p 3001`):

- `/contacto`: enviar vacío muestra los 4 errores; sin marcar la casilla no envía.
- `/privacidad`: muestra las 7 secciones y la leyenda de la AAIP.
- Los encabezados de cualquier página incluyen `Content-Security-Policy` y `Strict-Transport-Security`.

## Fuentes

- Ley 25.326: https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/texto
- Res. AAIP 14/2018: https://www.argentina.gob.ar/normativa/nacional/norma-307621/texto
- Transferencias internacionales (AAIP): https://www.argentina.gob.ar/aaip/datospersonales/transferencias-internacionales
- Disp. 954/2025: https://www.boletinoficial.gob.ar/detalleAviso/primera/330827/20250904
- RG 1415 actualizada: https://www.argentina.gob.ar/normativa/nacional/norma-81316/actualizacion
- Términos de Unsplash: https://unsplash.com/terms
- Ley 26.653: https://www.argentina.gob.ar/normativa/nacional/ley-26653-175694/texto
