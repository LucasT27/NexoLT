# Sitio SDT con el aspecto de osole: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rehacer el aspecto de todo el sitio SDT para que se vea como osole.com.ar, sección por sección, con la paleta y los textos de SDT.

**Architecture:** Same Next.js App Router site, same content files and routes. The look moves from the navy "centro de control" to a light page with dark bands. Tokens and shared pieces come first: `Kicker`, `Reveal`, buttons, cards and the section heading. Then each area is rebuilt in turn: header, hero and about, services, portfolio, clients, contact, footer and solution pages. Each task replaces its own block in `src/app/globals.css`. The simulator, the hero diagram and the FAQ leave the home.

**Tech Stack:** Next.js 15.5 (App Router), React 19, TypeScript, plain CSS in `src/app/globals.css` (Tailwind preflight off, no utility classes in markup), `next/font/google`, `next/image`, lucide-react 1.x, Vitest + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-12-15-sitio-sdt-aspecto-osole-design.md`. Data, routes and content rules from `docs/superpowers/specs/2026-12-15-sitio-sdt-estructura-osole-design.md` still hold.

## Global Constraints

- **Brand:** the site reads only "SDT". Never write what it stands for, the owner's surname or name, and show no owner photo.
- **Voice:** voseo and impersonal ("se arma", "contá"). Never "nosotros" or the first person. Spanish accents must be correct.
- **No invented content:** no invented clients, numbers or testimonials. Projects and logos render only when `published`.
- **No copying osole:** layout, composition and interaction may follow osole. Its code, texts, images and logo may not be copied. Any copy that this plan pins is SDT's own; use it verbatim.
- **Colors:** only through the tokens of Task 1. Text needs ≥ 4.5:1 contrast and controls and icons ≥ 3:1; `src/lib/palette.test.ts` checks the pairs.
- **CSS location:** all CSS lives in `src/app/globals.css`, one block per area. Each block opens with a comment header `/* --- <Area> --- */`. Use BEM-like class names. A task deletes the old block of what it replaces.
- **Motion:** the global reduced-motion block turns every transition and animation off. Motion driven from JS checks `useMotionAllowed()` (`src/lib/use-motion-allowed.ts`).
- **Accessibility:**
  - Every control is keyboard operable and shows a visible focus ring (`--focus`).
  - Every link that opens a new tab says "(se abre en una pestaña nueva)" to screen readers.
  - Decorative photos and icons get `alt=""` or `aria-hidden="true"`.
- **Layout:** no horizontal overflow from 320 px wide. The content width is `.shell`, at most 1140 px.
- **Photos:** local files under `public/photos/`, rendered with `next/image`. The six were checked as free photos under the Unsplash License (free commercial use, no attribution required). Only the hero's first photo loads with `priority`.
- **Privacy:** no analytics, no cookies and no third-party scripts.
- **Checks before each commit:** `npm test` and `npx tsc --noEmit` both pass.
  - Tasks 1, 3 and 10 also run `npm run build`.
  - Stop the `nexolt-prod` preview first, because it shares `.next`.
- **Commits:**
  - Commit by path, as `git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "<type>: <summary>" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- <paths>`.
  - Never stage `prospecting/`, `tools/`, `reports/`, `research_notes/`, `docs/24-auditoria-categorias-stock.md`, `skills-lock.json` or `.superpowers/`.
  - No push.
- **Contact form:** never submit the real Formspree form. Its fields, validation and endpoint do not change.

## Review Focus

1. **Unknown paths** such as `/soluciones/foo` or `/otra` must render a solid header. A transparent header there leaves a white logo on a white page. Covered by Task 2: `headerOverlaysPage` tests.
2. **Reduced motion:** the hero never advances on its own, the cursor doesn't blink and `Reveal` never hides anything. Covered by Task 1 (`Reveal`) and Task 3 (no autoplay) tests.
3. **Hero carousel and keyboard:**
   - Focus can't land inside the hidden slide.
   - Autoplay pauses while focus or the pointer is inside the hero.
   - Covered by Task 3 tests (`inert`, `focusin`, `pointerenter`).
4. **Anchors under the fixed header:** jumping to `#servicios`, `#proceso` or `#contacto` must not hide the title under the header. Covered by Task 1: a test pins `scroll-padding-top`.
5. **Phones (390 px):** the header drawer, the hero title, the cards, the module grid and the footer fit with no sideways scroll. The drawer closes with Escape and on a link. Covered by Task 2 drawer tests and the Task 10 browser pass.

---

### Task 1: Light design foundation

**Files:**
- Modify: `src/app/globals.css`
  - Replace the token block, Base, Typography, Utilities, Buttons, Section heading and Reduced motion blocks.
  - Keep every other block as it is: later tasks replace them.
- Modify: `src/lib/palette.ts`, `src/lib/palette.test.ts`
- Modify: `src/app/layout.tsx` (fonts, `themeColor`, `colorScheme`)
- Modify: `src/app/opengraph-image.tsx` (palette keys, font)
- Modify: `src/components/site/section-heading.tsx`, `src/components/site/section-heading.test.tsx`
- Create: `src/components/site/kicker.tsx`, `src/components/site/reveal.tsx`, `src/components/site/reveal.test.tsx`, `src/components/site/kicker.test.tsx`
- Test: `src/app/globals-css.test.ts`

**Interfaces:**
- **Produces, CSS tokens** (`:root`, exact values):
  - **Page:** `--page #ffffff`, `--page-alt #f4f6fa`, `--page-tint #e9f5f9`.
  - **Text on light:** `--ink #16213f`, `--text #525d77`.
  - **Lines:** `--line #dfe4ee`, `--line-strong #848ea6`.
  - **Dark bands:** `--navy #23335d`, `--navy-deep #121b36`, `--on-dark #f0f3fb`, `--on-dark-muted #b6c1d9`.
  - **Accent:** `--accent #2bc6e9`, `--accent-hover #6fd8f5`, `--accent-soft #e0f6fb`, `--accent-deep #0878a0`, `--on-accent #0d1730`.
  - **States:** `--danger #b42318`, `--success #157f3c`, `--whatsapp #25d366`.
  - **Triplets:** `--navy-rgb`, `--navy-deep-rgb`, `--accent-rgb`.
  - **Layout:** `--radius-card 16px`, `--radius-field 6px`, `--shadow-card 0 10px 30px rgb(var(--navy-deep-rgb) / 0.08)`, `--header-h 84px`, `--header-h-compact 68px`, `--shell 1140px`, `--gutter 20px` (16 px below 480 px).
  - **Motion and focus:** keep `--ease-out`, `--dur-fast`, `--dur-base`; add `--focus: var(--accent-deep)`.
- **Produces, palette:** `palette` in `src/lib/palette.ts` with the same names in camelCase.
  - Keys: `page, pageAlt, pageTint, ink, text, line, lineStrong, navy, navyDeep, onDark, onDarkMuted, accent, accentHover, accentSoft, accentDeep, onAccent, danger, success, whatsapp`.
  - `accentFill = mixHex(palette.navy, palette.accentDeep, 0.34)` is kept for the social card only. Its `--accent-fill` CSS token goes.
- **Produces, shared classes:**
  - `.shell`: `width: min(100% - 2 * var(--gutter), var(--shell))`, centered.
  - `.section`: padding-block 80 px, 56 px below 768 px.
  - Section backgrounds: `.section--alt` uses page-alt, `.section--tint` uses page-tint.
  - `.section--dark` and `.on-dark` use navy, on-dark text and `--focus: var(--accent)`.
  - `.card`: page background, `--radius-card`, `--shadow-card`.
  - `.card--lift`: on hover-capable pointers it moves −4 px with a deeper shadow.
  - `.btn`: a pill, min-height 46 px, padding 0 28 px, display font 600 15 px.
  - Button variants:
    - `.btn--primary`: accent fill, on-accent text, accent-hover on hover.
    - `.btn--ghost`, for dark bands: 1.5 px on-dark border, on-dark text, white 10 % fill on hover.
    - `.btn--outline`, for light surfaces: 1.5 px accent border, ink text, accent fill and on-accent text on hover.
    - `.btn--sm`: min-height 38 px, padding 0 18 px, 14 px.
  - `.kicker`: mono 13 px, accent-deep; accent inside `.on-dark` or `.section--dark`.
  - `.visually-hidden` and `.skip-link` are kept.
- **Produces, components:**
  - `Kicker({ children, className }: { children: ReactNode; className?: string })` renders `<p className="kicker …"><span aria-hidden="true">// </span>{children}</p>`.
  - `Reveal({ children, className }: { children: ReactNode; className?: string })` is a client component: a `<div className="reveal …" data-reveal=…>`.
- **Produces, `SectionHeading`:** the API is unchanged (`id, title, intro?, level?`). Its look changes:
  - **Title:** centered, display font 700, `clamp(1.625rem, 1.2rem + 1.6vw, 2rem)`, uppercase, ink, letter-spacing .02em.
  - **Bar:** a `::after` bar 48 × 3 px in accent, 14 px under the title.
  - **Intro:** text color, max-width 40 rem, 18 px under the bar.
  - **Inside `.section--dark`:** the title is on-dark and the intro on-dark-muted.
- **Fonts:** `--font-display` is Montserrat and `--font-sans` is Open Sans, both variable, `display: 'swap'`. `--font-mono` is JetBrains Mono with `preload: false`.
  - The body uses Open Sans 16 px/1.7 in `--text` on `--page`.
  - `h1`–`h4` use Montserrat 700 in `--ink` with line-height 1.2.

- [ ] **Step 1: Rewrite `src/lib/palette.test.ts` for the new palette**

Keep its helpers (`token`, `kebab`, `channels`, `luminance`, `contrast`, `over`), the tokens-match test, the triplet test and the old-colors test. Replace the rest:

```ts
const p = palette;
const fills = {
  page: p.page, 'page-alt': p.pageAlt, 'page-tint': p.pageTint, 'accent-soft': p.accentSoft,
  navy: p.navy, 'navy-deep': p.navyDeep, accent: p.accent, 'accent-hover': p.accentHover, whatsapp: p.whatsapp
};
type Fill = keyof typeof fills;
const TEXT = 4.5;
const UI = 3;
const pairs: [PaletteToken, Fill[], number][] = [
  ['ink', ['page', 'page-alt', 'page-tint'], TEXT],
  ['text', ['page', 'page-alt', 'page-tint', 'accent-soft'], TEXT],
  ['accentDeep', ['page', 'page-alt'], TEXT],
  ['onAccent', ['accent', 'accent-hover', 'whatsapp'], TEXT],
  ['onDark', ['navy', 'navy-deep'], TEXT],
  ['onDarkMuted', ['navy', 'navy-deep'], TEXT],
  ['accent', ['navy', 'navy-deep'], TEXT],
  ['danger', ['page', 'page-alt'], TEXT],
  ['success', ['page', 'page-alt'], TEXT],
  // Field borders, icons in their soft squares and focus rings.
  ['lineStrong', ['page', 'page-alt'], UI],
  ['accentDeep', ['accent-soft', 'page-tint'], UI]
];

it('is the SDT logo: navy bands, logo cyan accent, logo teal for text', () => {
  expect(palette.navy).toBe('#23335d');
  expect(palette.accent).toBe('#2bc6e9');
  expect(palette.accentDeep).toBe('#0878a0');
});

it('mixes accentFill for the social card from navy and the logo teal', () => {
  expect(accentFill).toBe(mixHex(palette.navy, palette.accentDeep, 0.34));
});
```

- [ ] **Step 2: Write `src/app/globals-css.test.ts`** (`// @vitest-environment node`, reads `src/app/globals.css`)

```ts
it('keeps anchored titles clear of the fixed header', () => {
  expect(css).toMatch(/scroll-padding-top:\s*calc\(var\(--header-h-compact\)\s*\+\s*16px\)/);
});
it('turns every transition and animation off for reduced motion, and never leaves Reveal content hidden', () => {
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  expect(block).toMatch(/transition:\s*none\s*!important/);
  expect(block).toMatch(/animation:\s*none\s*!important/);
  expect(block).toMatch(/\[data-reveal\][^{]*\{[^}]*opacity:\s*1\s*!important/);
});
```

- [ ] **Step 3: Write `src/components/site/reveal.test.tsx` and `kicker.test.tsx`**

```tsx
// reveal.test.tsx: mock matchMedia (no-preference or reduce) and IntersectionObserver (capture the callback)
it('leaves content visible when IntersectionObserver is missing', () => { /* no data-reveal="hidden" */ });
it('never hides anything with reduced motion', () => { /* matchMedia reduce → no data-reveal attribute */ });
it('does not hide content already on screen at mount', () => { /* getBoundingClientRect().top = 100, innerHeight 800 → no data-reveal */ });
it('hides content below the fold, then shows it when it scrolls in', () => {
  /* top = 1200, innerHeight 800 → data-reveal="hidden"; fire the IO callback with isIntersecting → data-reveal="shown" and observer disconnected */
});

// kicker.test.tsx
it('reads only its words: the slashes are hidden from screen readers', () => {
  render(<Kicker>sistemas a medida</Kicker>);
  const p = screen.getByText('sistemas a medida', { exact: false });
  expect(p).toHaveClass('kicker');
  expect(p.querySelector('[aria-hidden="true"]')).toHaveTextContent('//');
});
```

Update `section-heading.test.tsx` to keep its existing assertions. It now adds: the title has class `section-heading__title`, and the intro renders only when given.

- [ ] **Step 4: Run the new tests to see them fail**

Run: `npx vitest run src/lib/palette.test.ts src/app/globals-css.test.ts src/components/site/reveal.test.tsx src/components/site/kicker.test.tsx`
Expected: FAIL. The palette keys, the CSS rules and the components don't exist yet.

- [ ] **Step 5: Implement**

- **Tokens and base:** the tokens, Base, Typography, Utilities and Buttons as listed in Interfaces.
  - `html { scroll-behavior: smooth; scroll-padding-top: calc(var(--header-h-compact) + 16px) }`.
  - `:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px }`.
- **Reduced-motion block:** `*, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important }` and `[data-reveal] { opacity: 1 !important; transform: none !important }`.
- **`Reveal`:** CSS is `[data-reveal="hidden"] { opacity: 0; transform: translateY(24px) }` and `[data-reveal="shown"] { opacity: 1; transform: none; transition: opacity 600ms var(--ease-out), transform 600ms var(--ease-out) }`. Its algorithm, which the tests don't fully pin:

```tsx
const allowed = useMotionAllowed();
const [state, setState] = useState<'idle' | 'hidden' | 'shown'>('idle');
useEffect(() => {
  const el = ref.current;
  if (!allowed || !el || typeof IntersectionObserver === 'undefined') return;
  if (el.getBoundingClientRect().top < window.innerHeight) return; // on screen at mount: never hide
  setState('hidden');
  const io = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) { setState('shown'); io.disconnect(); }
  }, { rootMargin: '0px 0px -10% 0px' });
  io.observe(el);
  return () => io.disconnect();
}, [allowed]);
// data-reveal={state === 'idle' ? undefined : state}
```

- **Layout:** `themeColor: palette.navyDeep` and `colorScheme: 'light'`. Load Montserrat, Open Sans and JetBrains Mono as in Interfaces. Put all three `.variable` classes on `<html>`.
- **Social card:** keeps its look. Map `bg → navy`, `ink → onDark`, `muted → onDarkMuted`, accents → `accent`, and `accentFill` stays. It fetches Montserrat 700 in place of Archivo, with the same fallback when there is no network.
- **Old token names:** delete them. The blocks still waiting for their task (hero, services, problems, process, clients, contact, portfolio, frames, solution pages, header, footer) will look broken until then. That is expected.

- [ ] **Step 6: Run the checks**

Run: `npm test` and `npx tsc --noEmit`. Stop the preview server, then run `npm run build`.
Expected: all pass, and the build ends with "Compiled successfully".

- [ ] **Step 7: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: light design foundation in the SDT palette" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src/app/globals.css src/lib/palette.ts src/lib/palette.test.ts src/app/layout.tsx src/app/opengraph-image.tsx src/app/globals-css.test.ts src/components/site/
```

---

### Task 2: Header

**Files:**
- Modify: `src/components/site/site-header.tsx`, `src/components/site/site-header.test.tsx`, `src/content/site.ts` (`navItems`)
- Modify: `src/app/globals.css` (replace the Header block)

**Interfaces:**
- **Consumes:**
  - `solutions` and `solutionPath(slug)` from `src/content/solutions.ts`.
  - `publishedProjects()`.
  - The Task 1 tokens and `.on-dark`.
- **Produces:**
  - `type NavItem = { kind: 'link'; label: string; href: '#inicio' | '#servicios' | '#proyectos' | '#contacto' } | { kind: 'solutions'; label: 'Soluciones' }`
  - `navItems(showProjects: boolean): readonly NavItem[]`, in the order Inicio, Servicios, Soluciones, Proyectos (only with `showProjects`), Contacto.
  - `headerOverlaysPage(pathname: string): boolean`, exported from `site-header.tsx`. It is true only for `/`, `/contacto` and the four `solutionPath(slug)` values.
  - The `<header>` carries `id="top"`. Task 8's "volver arriba" button points to it.
  - `hasContactSection` is kept as is.

- [ ] **Step 1: Rewrite `site-header.test.tsx`**

Keep the logo tests. Replace the rest:

```tsx
it('lists Inicio, Servicios, Soluciones and Contacto, plus Proyectos when one is published', () => {
  expect(navItems(false).map((i) => i.label)).toEqual(['Inicio', 'Servicios', 'Soluciones', 'Contacto']);
  expect(navItems(true).map((i) => i.label)).toEqual(['Inicio', 'Servicios', 'Soluciones', 'Proyectos', 'Contacto']);
});
it('links to the home sections on the home, and back to the home elsewhere', () => {
  // '/': Inicio '#inicio', Servicios '#servicios', Contacto '#contacto'
  // '/otra': Inicio '/', Servicios '/#servicios', Contacto '/#contacto', logo link '/'
});
it('has no call-to-action button in the header', () => {
  expect(screen.queryByRole('link', { name: 'Contá tu problema' })).toBeNull();
});
it('opens the Soluciones submenu with the four solution pages, and Escape closes it back on its button', async () => {
  // button 'Soluciones' aria-expanded false → click → true, links:
  // 'Sistemas de gestión' '/soluciones/sistemas-de-gestion', 'Integraciones' '/soluciones/integraciones',
  // 'Webs y tiendas' '/soluciones/webs-y-tiendas', 'Automatizaciones' '/soluciones/automatizaciones'
  // keyboard Escape → aria-expanded false and the button has focus
});
it('overlays only the pages that open with a dark band', () => {
  for (const path of ['/', '/contacto', '/soluciones/integraciones']) expect(headerOverlaysPage(path)).toBe(true);
  for (const path of ['/soluciones/foo', '/soluciones', '/otra']) expect(headerOverlaysPage(path)).toBe(false);
});
it('turns solid after scrolling on the home, and is solid from the start elsewhere', () => {
  // '/': header data-solid "false"; window.scrollY = 100 + fireEvent.scroll(window) → "true"
  // '/otra': data-solid "true"
});
it('opens the drawer from the menu button, stays solid while open, and closes on Escape and on a link', async () => {
  // 'Menú' aria-expanded toggles; data-solid "true" while open; Escape → closed + focus on 'Menú'; clicking 'Servicios' → closed
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run src/components/site/site-header.test.tsx`
Expected: FAIL. `navItems` still has its old shape, and `headerOverlaysPage` is missing.

- [ ] **Step 3: Implement**

- **`data-solid`:** the header's `data-solid` is `!headerOverlaysPage(pathname) || scrolled || menuOpen`.
  - `scrolled` is `window.scrollY > 24`. Read it on mount, then follow a passive `scroll` listener.
- **Spacer:** when the page has no overlay, render `<div className="site-header__spacer" aria-hidden="true" />` after the `<header>`. Its height is `--header-h-compact`.
- **Soluciones dropdown:**
  - Markup: `<li className="site-nav__item site-nav__item--dropdown" data-open>` with `<button aria-expanded aria-controls="submenu-soluciones">` and a `ChevronDown` icon. The links go in `<ul id="submenu-soluciones" className="site-nav__submenu">`.
  - It closes on Escape (focus goes back to the button), on a `pointerdown` outside, and on following a link.
  - From 1024 px on hover-capable pointers, CSS also opens it on `:hover` and `:focus-within`.
- **Look:**
  - **Header:** fixed, `.on-dark`. It is 84 px tall and transparent over the page. When solid it is 68 px, `rgb(var(--navy-deep-rgb) / 0.96)`, with a soft shadow. Height and background transition over `--dur-base`.
  - **Logo:** 34 px tall, 28 px below 1024 px.
  - **Links:** display font 600 13 px, uppercase, letter-spacing .06em, on-dark; accent on hover.
  - **Submenu:** a white card with radius 10 px and `--shadow-card`. Its links are ink 14 px, normal case.
- **Below 1024 px:**
  - The menu button shows, and the panel becomes a right drawer: `width: min(320px, 85vw)`, full height, navy-deep.
  - A scrim behind it closes it on click. The scrim is a `div` with `aria-hidden`; Escape is the keyboard way out.
  - The Soluciones submenu sits inline in the drawer.
- **The old header CTA goes.**

- [ ] **Step 4: Run the tests**

Run: `npm test` and `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: osole-style header with the Soluciones menu" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src/components/site/site-header.tsx src/components/site/site-header.test.tsx src/content/site.ts src/app/globals.css
```

---

### Task 3: Hero carousel and "Qué hace SDT"

**Files:**
- Create: `public/photos/hero-planillas.jpg`, `public/photos/hero-taller.jpg`
- Rewrite: `src/components/hero/hero-section.tsx` (`'use client'`), `src/components/hero/hero-section.test.tsx`
- Delete: `src/components/hero/flow-diagram-2d.tsx`, `hero-chips.tsx`, `hero-stage.tsx`, `ids.ts`, `flow-timing.ts`
- Create: `src/components/about/about-section.tsx`, `src/components/about/about-section.test.tsx`
- Modify:
  - `src/content/site.ts`: add `heroSlides`, `aboutLead`, `aboutText` and `aboutPoints`.
  - `src/content/problems.ts`: drop `heroProblemIds`, plus `inputs` and `outputs` if nothing else reads them.
  - `src/content/projects.ts`: drop `featuredProject` and `featured`.
  - `src/content/content.test.ts`.
  - `src/components/portfolio/project-showcase.tsx`: drop the `variant` prop and the hero branch.
  - `src/app/page.tsx`, `src/app/page.test.tsx`.
  - `src/app/globals.css`: delete the Hero and Flow diagram blocks; add Hero and About.

**Interfaces:**
- **Consumes:** `Kicker`, `Reveal`, `.btn--primary`, `.btn--ghost`, `SectionHeading`, `useMotionAllowed`, `heroHeadlineLines` and `onePersonLine`.
- **Produces:**
  - `type HeroSlide = { kicker: string; lines: readonly string[]; intro: string; photo: string; actions: readonly [{ label: string; href: string }, { label: string; href: string }] }`
  - `heroSlides: readonly HeroSlide[]` (exactly two).
  - `HeroSection()` takes no props.
  - `AboutSection()` renders `<section id="que-hace">`.
  - `ProjectShowcase({ project }: { project: Project })`.

- [ ] **Step 1: Download the two hero photos** (approved by the owner: free Unsplash photos, kept in the project)

```bash
mkdir -p public/photos
curl -fsSL -o public/photos/hero-planillas.jpg "https://images.unsplash.com/photo-1764391791965-e57ac12cbb80?w=2400&q=75&fm=jpg&fit=max"
curl -fsSL -o public/photos/hero-taller.jpg "https://images.unsplash.com/photo-1676636810289-2ac22579d988?w=2400&q=75&fm=jpg&fit=max"
node -e "const s=require('sharp');for(const f of ['hero-planillas','hero-taller'])s('public/photos/'+f+'.jpg').metadata().then(m=>console.log(f,m.format,m.width,m.height))"
```

Expected: both print `jpeg`, a width of at most 2400, and a size under 900 kB each (`ls -l public/photos`).

- [ ] **Step 2: Write the copy into `src/content/site.ts`** (exact text)

```ts
export const heroSlides = [
  {
    kicker: 'sistemas a medida',
    lines: heroHeadlineLines,
    intro: 'Se arma según cómo trabajás y se conecta con lo que ya usás, como WhatsApp o MercadoLibre. Nada enlatado.',
    photo: '/photos/hero-planillas.jpg',
    actions: [{ label: 'Contá tu problema', href: '#contacto' }, { label: 'Ver servicios', href: '#servicios' }]
  },
  {
    kicker: 'integraciones y automatizaciones',
    lines: ['Tus herramientas,', 'trabajando juntas.'],
    intro: 'Tus herramientas pasándose los datos solas, y los pasos que hoy repetís a mano, hechos por el sistema.',
    photo: '/photos/hero-taller.jpg',
    actions: [{ label: 'Contá tu problema', href: '#contacto' }, { label: 'Ver integraciones', href: '/soluciones/integraciones' }]
  }
] as const satisfies readonly HeroSlide[];

export const aboutLead = { start: 'Sistemas hechos', accent: 'a la medida de tu negocio' } as const;
export const aboutText = `SDT diseña y construye sistemas de gestión, integraciones, webs y automatizaciones para pymes y emprendimientos de Argentina. Cada sistema se arma según cómo trabajás y se conecta con lo que ya usás. ${onePersonLine}`;
export const aboutPoints = ['Hecho a medida', 'Conectado con lo que ya usás', 'Entregado por etapas'] as const;
```

Declare `heroSlides` after `heroHeadlineLines`, and `aboutText` after `onePersonLine`: both read them when the module loads. Update the comment on `onePersonLine`. It now shows in the about section and in the contact close.

- [ ] **Step 3: Write the failing tests**

```tsx
// hero-section.test.tsx: mock matchMedia; vi.useFakeTimers() where timing matters
it('names the page with the first slide as the only h1', () => {
  expect(screen.getByRole('heading', { level: 1, name: 'Dejá las planillas. Tu negocio en un solo sistema.' })).toHaveAttribute('id', 'hero-title');
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
});
it('hides the second slide from everyone until it is shown', () => {
  // slide groups: role group, aria-roledescription "diapositiva", aria-label "1 de 2" / "2 de 2"
  // slide 2: aria-hidden "true" and has attribute inert; slide 1: neither
});
it('switches slides from the indicators', async () => {
  // buttons 'Diapositiva 1 de 2' (aria-current "true") and 'Diapositiva 2 de 2'; click the second → slide 2 shown, slide 1 aria-hidden + inert
});
it('advances every 7 seconds and wraps, when motion is allowed', () => { /* 7000ms → slide 2 active; 7000ms more → slide 1 */ });
it('stops advancing from the pause button, and resumes', () => {
  // 'Pausar el carrusel' → 14000ms, still slide 1; button now 'Reanudar el carrusel'
});
it('pauses while the pointer or the focus is inside', () => { /* fireEvent.pointerEnter(section) → no advance; pointerLeave → advances; same with focusIn/focusOut */ });
it('never advances and shows no pause button with reduced motion', () => { /* matchMedia reduce → 21000ms still slide 1; no 'Pausar el carrusel' */ });
it('links the first slide actions to the contact form and the services', () => {
  // within slide 1: 'Contá tu problema' '#contacto', 'Ver servicios' '#servicios'
});
it('loads only the first photo with priority', () => {
  // slide 1 img fetchpriority="high"; slide 2 img has no fetchpriority="high"
});

// about-section.test.tsx
it('says what SDT does, who answers, and its three points', () => {
  // h2 'Qué hace SDT'; the h3 text 'Sistemas hechos a la medida de tu negocio'; text includes onePersonLine;
  // list items 'Hecho a medida', 'Conectado con lo que ya usás', 'Entregado por etapas'
});
```

`page.test.tsx`:
- "misma persona" appears exactly twice, inside `#que-hace` and inside `#contacto`.
- Section order: `['inicio', 'que-hace', 'servicios', 'problemas', 'proceso', 'contacto']`. Task 4 trims it.
- Remove the `featuredProject` tests from `content.test.ts`, and the hero-variant tests from the portfolio tests.

- [ ] **Step 4: Run them to see them fail**

Run: `npx vitest run src/components/hero src/components/about src/app/page.test.tsx`
Expected: FAIL.

- [ ] **Step 5: Implement**

- **Section:** `<section id="inicio" className="hero on-dark" aria-roledescription="carrusel" aria-labelledby="hero-title">`.
  - `min-height: max(560px, 100svh)`, with `100vh` as the fallback.
  - The content is centered, max-width 860 px, padding-top `--header-h`.
- **Each slide:**
  - It is absolutely stacked and crossfades on opacity over 900 ms.
  - Its background is navy-deep, so the text stays readable while a photo loads or fails.
  - The photo is `next/image` `fill`, `sizes="100vw"`, `alt=""`, with `priority` only on slide 1.
  - The overlay is a `::after` with `linear-gradient(180deg, rgb(var(--navy-deep-rgb) / 0.78), rgb(var(--navy-deep-rgb) / 0.62))`.
- **Slide text:**
  - Slide 1's title is `<h1 id="hero-title" className="hero__title">`. Slide 2's is `<p className="hero__title">`.
  - Each line is a `display: block` span, joined by a real space.
  - The title size is `clamp(2.25rem, 1.4rem + 3.6vw, 3.5rem)`, on-dark.
  - The intro is 18 px, on-dark.
  - The actions are `.btn--primary` then `.btn--ghost`, centered, gap 14 px.
- **Kicker:** `<Kicker className="hero__kicker">` with a blinking accent block cursor (`::after`, `steps(1)`, 1 s). It never blinks with reduced motion.
- **Autoplay:**
  - It runs on a 7000 ms interval only when `useMotionAllowed()`, not paused by the button, and neither hovered (`pointerenter`/`pointerleave`) nor focused (`focusin`/`focusout`).
  - The slides wrapper has `aria-live` `"off"` while autoplay runs, `"polite"` otherwise.
  - Inactive slides get `aria-hidden="true"` and `inert`.
- **Controls:**
  - They sit at the bottom center, 32 px up.
  - Each indicator is a 32 × 3 bar inside a 44 × 24 hit area: on-dark when active, `rgb(255 255 255 / .45)` otherwise.
  - The pause/play button is a 32 px circle beside them, using `Pause` and `Play`.
- **About section:**
  - Markup: `<section id="que-hace" className="about section" aria-labelledby="que-hace-title">` with `SectionHeading` 'Qué hace SDT'.
  - Then `<h3 className="about__lead">` with `{aboutLead.start} <span className="about__accent">{aboutLead.accent}</span>`. The accent is accent-deep, display font 700, `clamp(1.5rem, 1.2rem + 1.2vw, 2rem)`.
  - Then `<p>` with `aboutText`, centered, max-width 46 rem.
  - Then `<ul className="about__points">` with `PencilRuler`, `Plug` and `Layers` icons (18 px, accent-deep), inline with 1 px `--line` dividers between them. They stack below 640 px.
  - Wrap the content in `Reveal`.
- **Home page:** `<HeroSection /><AboutSection />` before the services.

- [ ] **Step 6: Run the checks**

Run: `npm test`, `npx tsc --noEmit`, then `npm run build` with the preview stopped.
Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: photo hero carousel and the about section" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- public/photos src/components/hero src/components/about src/components/portfolio src/content src/app/page.tsx src/app/page.test.tsx src/app/globals.css
```

---

### Task 4: Services (photo cards, what can be built, how it works); the simulator and the FAQ leave

**Files:**
- Create:
  - Photos: `public/photos/sistemas-de-gestion.jpg`, `integraciones.jpg`, `webs-y-tiendas.jpg`, `automatizaciones.jpg`.
  - Components: `src/components/services/service-card.tsx`, `src/components/modules/module-card.tsx`.
- Rewrite: `src/components/services/services-section.tsx` (+ test), `src/components/process/process-steps.tsx` (+ test)
- Delete:
  - `src/components/process/process-section.tsx`.
  - `src/components/problems/` (section, picker, mockup and their tests).
- Modify:
  - Content: `src/content/solutions.ts` (`tagline`, `photo`), `src/content/modules.ts` (`summary`), `src/content/problems.ts` (drop `chaos`, `events`, `ChaosItem`), `src/content/site.ts` (drop `illustrativeNote`; keep `faqs` with the comment "Not on the home since the osole-look redesign; kept so the owner can bring it back."), `src/content/content.test.ts`.
  - Config: `next.config.ts` (`/rubros` → `/#servicios`), `src/redirects.test.ts`.
  - Pages: `src/app/layout.tsx` (description), `src/app/metadata.test.ts` if it pins the description, `src/app/page.tsx`, `src/app/page.test.tsx`.
  - CSS: `src/app/globals.css` deletes Services, Problems and Process, and adds Services, Service card, Module card and Steps.

**Interfaces:**
- **Consumes:** `Kicker`, `Reveal`, `SectionHeading`, `.card`, `.card--lift`, `.btn--outline`, `.btn--sm`, `MODULE_ICONS`, `solutionPath`.
- **Produces:**
  - `Solution` gains `tagline: string` and `photo: string`.
  - `SystemModule` gains `summary: string`.
  - `ServiceCard({ solution }: { solution: Solution })` renders an `<li>`, with the title as an `<h3>`.
  - `ModuleCard({ id, headingLevel }: { id: ModuleId; headingLevel: 3 | 4 })` renders an `<li>`.
  - `ProcessSteps()` renders `<ol className="steps">`.
  - Class names for the grids, used again by Task 9:
    - `.services__cards`: 1 column, 2 columns from 768 px, gap 30 px.
    - `.module-grid`: a centered flex-wrap with gap 24 px. 1 per row below 560 px, 2 from 560 px, 4 from 1024 px; the last row is centered.

- [ ] **Step 1: Download the four service photos**

```bash
curl -fsSL -o public/photos/sistemas-de-gestion.jpg "https://images.unsplash.com/photo-1794941437452-4abd10d9d58a?w=2400&q=75&fm=jpg&fit=max"
curl -fsSL -o public/photos/integraciones.jpg "https://images.unsplash.com/photo-1426024084828-5da21e13f5dc?w=2400&q=75&fm=jpg&fit=max"
curl -fsSL -o public/photos/webs-y-tiendas.jpg "https://images.unsplash.com/photo-1770013413878-2530e2c3d82b?w=2400&q=75&fm=jpg&fit=max"
curl -fsSL -o public/photos/automatizaciones.jpg "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=2400&q=75&fm=jpg&fit=max"
```

Expected: the same `sharp` check as in Task 3 prints `jpeg` for all four.

- [ ] **Step 2: Write the copy** (exact text)

- **Taglines:**
  - `sistemas-de-gestion`: `'stock, ventas y caja'`
  - `integraciones`: `'MercadoLibre, MercadoPago y tus planillas'`
  - `webs-y-tiendas`: `'web y tienda online'`
  - `automatizaciones`: `'avisos, reportes y comprobantes'`
- **Photos:** `'/photos/<slug>.jpg'`.
- **Module summaries** (`summary`):

```ts
stock: 'Cada entrada y salida queda registrada, y el stock coincide con lo que hay.',
ventas: 'Cada venta queda cargada con el cliente, los productos y el cobro.',
caja: 'Ingresos y egresos del día, con el cierre de caja hecho.',
clientes: 'Los datos y el historial de cada cliente, en un solo lugar.',
socios: 'Altas, cuotas y estado de cada socio, siempre al día.',
turnos: 'La agenda de turnos, con recordatorios automáticos.',
ordenes: 'Cada trabajo con su estado, desde que entra hasta que se entrega.',
expensas: 'Las expensas de cada unidad, calculadas y con los pagos registrados.',
reclamos: 'Cada reclamo con su seguimiento, hasta que se resuelve.',
facturacion: 'Los comprobantes salen de cada venta, sin cargar dos veces.',
reportes: 'Los números del negocio en reportes que se arman solos.',
whatsapp: 'Avisos automáticos por WhatsApp para turnos, pedidos y cobros.',
integraciones: 'Tus herramientas, como MercadoLibre o MercadoPago, pasándose los datos solas.',
tienda: 'Una tienda online conectada con tu stock y tus cobros.'
```

- **Services heading:** title `'Servicios'`. Intro `'Sistemas de gestión, integraciones, webs y automatizaciones, armados según cómo trabaja tu negocio.'`
- **Block titles:** `'Qué se puede armar'` and `'Cómo se trabaja'`.
- **Layout description:** `'Sistemas de gestión, integraciones, webs y automatizaciones a medida para pymes y emprendimientos de Argentina. Contá tu problema y la respuesta llega a tu email.'`

- [ ] **Step 3: Write the failing tests**

```tsx
// services-section.test.tsx
it('shows the four solutions as photo cards that lead to their pages', () => {
  // within #servicios: h2 'Servicios'; four h3 with the solution titles; each card has its tagline;
  // link names 'Ver más sobre sistemas de gestión' → '/soluciones/sistemas-de-gestion' (same for the other three)
});
it('lists every module with its summary under "Qué se puede armar"', () => {
  // h3 'Qué se puede armar'; 14 h4 with the module labels in catalog order; getByText(getModule('stock').summary)
});
it('keeps the process anchor for /implementacion inside the services', () => {
  // container.querySelector('#servicios #proceso') exists and holds h3 'Cómo se trabaja'
});

// process-steps.test.tsx
it('numbers the four steps in order, with the number hidden from screen readers', () => {
  // ol.steps > 4 li; h4 'Diagnóstico','Diseño','Desarrollo','Acompañamiento'; first li has aria-hidden '01'
});

// content.test.ts
it('gives every solution a tagline and a photo under /photos/', () => { /* photo matches /^\/photos\/[a-z-]+\.jpg$/ and the file exists in public/ */ });
it('gives every module a one-line summary', () => { /* non-empty, ends with '.', ≤ 90 chars */ });
```

`page.test.tsx`:
- Section order: `['inicio', 'que-hace', 'servicios', 'contacto']`.
- No `#problemas` and no "Dudas antes de escribir".

`redirects.test.ts`: `'/rubros': ['/#servicios', true]`.

- [ ] **Step 4: Run them to see them fail**

Run: `npx vitest run src/components/services src/components/process src/content src/app/page.test.tsx src/redirects.test.ts`
Expected: FAIL.

- [ ] **Step 5: Implement**

- **Section:** `<section id="servicios" className="services section section--alt" aria-labelledby="servicios-title">`. It holds three blocks, each in a `Reveal`.
- **Service card:** `<li className="service-card card card--lift">`.
  - The photo box has `aspect-ratio: 16 / 10` and `next/image` `fill`, `alt=""`, `sizes="(min-width: 1140px) 555px, (min-width: 768px) 50vw, 100vw"`. The photo's top corners are rounded to the card.
  - The body is centered, padding `28px 32px 32px`. It holds the `Kicker` with the tagline, an `<h3>` (display 700, 22 px, ink), the intro (15 px), and a `Link className="btn btn--outline btn--sm"` to `solutionPath(slug)`.
  - The link reads `Ver más` plus `<span className="visually-hidden"> sobre {title.toLowerCase()}</span>`, then an `ArrowRight` icon with `aria-hidden`.
- **Module card:** `<li className="module-card card">`, padding 24 px.
  - The icon is a 48 px square with radius 12 px on accent-soft, with a 22 px icon in accent-deep.
  - The title is display 700 16 px, ink, 16 px below the icon. The summary is 14 px.
- **Steps:** `<li className="step card">`.
  - Border-top 3 px accent, padding 28 px.
  - `<span className="step__number" aria-hidden="true">01</span>`: top right, display 700 48 px, color `--line`.
  - The icon is a 44 px circle on accent-soft, using `Search`, `PenTool`, `CodeXml` and `LifeBuoy` in order. Then the `<h4>` title and the text (14.5 px).
  - From 1024 px there are 4 per row, with gap 32 px and a `ChevronRight` (accent-deep, `aria-hidden`) centered in each gap.
  - 2 per row from 640 px, 1 below; no arrows below 1024 px.
- **Block titles:** h3, display 700, 24 px, centered, 64 px above each block.

- [ ] **Step 6: Run the tests**

Run: `npm test` and `npx tsc --noEmit`
Expected: PASS, and `grep -rn "problems-section\|system-mockup\|problem-picker\|illustrativeNote\|ProcessSection" src` prints nothing.

- [ ] **Step 7: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: services with photo cards, modules and steps; drop the simulator" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- public/photos src next.config.ts
```

---

### Task 5: Portfolio on the light page

**Files:**
- Modify: `src/components/portfolio/portfolio-section.tsx`, `src/components/portfolio/project-showcase.tsx`, `src/components/portfolio/portfolio-section.test.tsx`
- Modify: `src/app/globals.css` (restyle the Portfolio and Device frames blocks onto the new tokens)

**Interfaces:**
- **Consumes:** `SectionHeading`, `Reveal`, `.section--tint`, `.btn--outline`, `.btn--sm`.
- **Produces:** the same `PortfolioSection({ projects, title, intro })` API.

- [ ] **Step 1: Add the failing test**

```tsx
it('counts the projects above the list when there are several', () => {
  // three published projects → text '3 proyectos' (class portfolio__count) before the list group
});
it('shows no count for a single project', () => { /* one project → queryByText(/proyectos$/) null */ });
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run src/components/portfolio/portfolio-section.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement**

- **Section:** class `portfolio section section--tint`. Wrap the layout in `Reveal`.
- **Count:** `<p className="portfolio__count">{n} proyectos</p>` (mono 12 px, `--text`) above the option list.
- **Options:**
  - The selected option (`aria-pressed="true"`) has a page background, a 3 px accent left border and `--shadow-card`.
  - The others are transparent, with `rgb(255 255 255 / .6)` on hover.
  - The name is display 700 15 px ink, and the address mono 12 px `--text`.
- **Frames:** the bezels are navy-deep and the address pill uses on-dark-muted. All old dark tokens map onto the new ones.
- **Caption:**
  - The name is display 700 28 px, with the rubro in `--text` beside it. The visit link is `.btn--outline.btn--sm`, on the right from 768 px.
  - Below come the description and the tags as pills: a 1 px `--line` border, radius 999 px, 13 px.

- [ ] **Step 4: Run the tests**

Run: `npm test` and `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: portfolio on the light page" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src/components/portfolio src/app/globals.css
```

---

### Task 6: Client logos on a navy band

**Files:**
- Modify: `src/components/clients/clients-section.tsx`, `src/components/clients/clients-section.test.tsx`, `src/app/globals.css` (replace the Clients block)

**Interfaces:**
- **Consumes:** `.section--dark`, `.btn--primary`, `.btn--sm`, `Reveal`.
- **Produces:** the same `ClientsSection({ clients })`. It renders `null` when there are none.

- [ ] **Step 1: Update the tests** (exact copy)

```tsx
it('renders nothing without published clients', () => { /* unchanged */ });
it('titles the band and lists each logo by name', () => {
  // h2 'Empresas que trabajan con sistemas de SDT' (id clientes-title); text 'Negocios que usan todos los días un sistema armado a su medida.'
  // one img per client with alt = client name
});
it('closes the grid with a call to write', () => {
  // text '¿Tu negocio necesita su propio sistema?'; link 'Contá tu caso' → '#contacto'
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run src/components/clients`
Expected: FAIL.

- [ ] **Step 3: Implement**

- **Section:** `<section id="clientes" className="clients section section--dark">` with a background glow: `radial-gradient(760px 420px at 92% 0%, rgb(var(--accent-rgb) / 0.18), transparent 70%)`.
- **Layout:** from 1024 px, two columns (1 fr | 2 fr).
  - **Left column:** the `<h2 className="clients__title">`, left-aligned, display 700, `clamp(2rem, 1.4rem + 2vw, 2.75rem)`, normal case. It ends in a blinking accent block cursor (`::after`, static with reduced motion). The line below is on-dark-muted.
  - **Right column:** `<ul className="clients__grid">`, 3 columns from 1024 px and 2 below.
- **Logo cells:**
  - Each cell is 120 px tall, with a 1 px `rgb(255 255 255 / .12)` border.
  - The logo is centered, max-height 48 px, max-width 70 %, `filter: brightness(0) invert(1)`, opacity .85, and 1 on hover.
  - Logos need transparent backgrounds: Task 10 records this for the owner.
- **Last cell:** `<li className="clients__cta">` spans 2 columns. It holds a `<p>` in display 700 18 px on-dark and `<a className="btn btn--primary btn--sm" href="#contacto">Contá tu caso</a>`.

- [ ] **Step 4: Run the tests**

Run: `npm test` and `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: client logos on a navy band" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src/components/clients src/app/globals.css
```

---

### Task 7: Contact section, page band and /contacto

**Files:**
- Create: `src/components/site/page-band.tsx`, `src/components/site/page-band.test.tsx`, `src/app/contacto/page.test.tsx`
- Modify:
  - `src/components/contact/contact-section.tsx` and its test.
  - `src/components/contact/contact-form.tsx`: markup classes only if the layout needs them; no logic.
  - `src/app/contacto/page.tsx`.
  - `src/app/globals.css`: replace Form controls and Contact; add Page band.

**Interfaces:**
- **Consumes:** `Kicker`, `Reveal`, `SectionHeading`, `.section--alt`, `.on-dark`, `whatsappHref`, `whatsappNumber`, `socialLinks`, `onePersonClose`.
- **Produces:**
  - `PageBand({ headingId, title, kicker, intro, photo }: { headingId: string; title: string; kicker?: string; intro?: string; photo?: string })` renders `<div className="page-band on-dark">` with the page's `<h1 id={headingId}>`.
  - `ContactSection({ headingId, whatsapp }: { headingId?: string; whatsapp?: string | null })`:
    - Without `headingId`, it renders its own `<h2 id="contacto-title">` and is labelled by it.
    - With `headingId`, it renders no heading and is labelled by that id.
    - The old `titleLevel` prop goes.

- [ ] **Step 1: Write the failing tests** (exact copy)

```tsx
// page-band.test.tsx
it('titles the page with one h1, its kicker and intro', () => { /* h1 'Contacto' id given; kicker text; intro text */ });
it('draws the photo behind the title only when given, eagerly', () => { /* with photo: img alt "" fetchpriority="high"; without: no img */ });

// contact-section.test.tsx (keep the form and close-line tests)
it('lists the real channels as cards: WhatsApp only with a number, then LinkedIn and Instagram', () => {
  // whatsapp null → no 'Escribir por WhatsApp'; links named 'Ver perfil de LinkedIn (se abre en una pestaña nueva)' and '… de Instagram …' with the socialLinks hrefs, target _blank, rel noopener noreferrer
  // whatsapp 'https://wa.me/5491100000000' → link 'Escribir por WhatsApp (se abre en una pestaña nueva)'
});
it('titles itself unless the page already does', () => {
  // default: h2 'Contá qué se traba en tu negocio', section aria-labelledby 'contacto-title'
  // headingId 'x': no h2, section aria-labelledby 'x'
});

// src/app/contacto/page.test.tsx (wrap in ProblemProvider)
it('opens /contacto with a band and the form, under one h1', () => {
  // single h1 'Contacto' (id contacto-page-title); #contacto has aria-labelledby 'contacto-page-title'; button 'Enviar consulta' present
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `npx vitest run src/components/site/page-band.test.tsx src/components/contact src/app/contacto`
Expected: FAIL.

- [ ] **Step 3: Implement**

- **Page band:**
  - Padding: top `calc(var(--header-h) + 72px)`, bottom 72 px. Min-height 360 px from 768 px. Centered text.
  - With a photo: `next/image` `fill`, `priority`, `sizes="100vw"`, `alt=""`, and the hero's navy overlay.
  - Without a photo: a navy background with the clients glow.
  - Inside: `Kicker`, then the h1 (display 700, `clamp(2rem, 1.4rem + 2.4vw, 3rem)`), then the intro (18 px, on-dark-muted).
- **Contact section:** class `contact section section--alt`.
  - **Channels:** `<ul className="contact__channels">`, 3 columns from 768 px, with 1 px `--line` dividers between them. Each `<li>` is centered:
    - a 28 px icon in accent-deep (`MessageCircle` for WhatsApp, `Briefcase` for LinkedIn, `Camera` for Instagram);
    - a title (display 600 13 px, uppercase, letter-spacing .06em, ink) reading `WhatsApp`, `LinkedIn` or `Instagram` in the source;
    - the link: `Escribir por WhatsApp` or `Ver perfil`, plus `<span className="visually-hidden"> de {label} (se abre en una pestaña nueva)</span>`. The WhatsApp link carries only the new-tab note.
  - **Form:** full width of `.shell`, inside a `Reveal`.
    - Labels: display 600 13 px, ink.
    - Fields: 46 px tall, a 1 px `--line-strong` border, `--radius-field`, page background. On focus, the border turns accent-deep with a 3 px `rgb(var(--accent-rgb) / .25)` ring.
    - Nombre and email share a row from 640 px. The select and the message are full width.
    - The submit is a centered `.btn--primary`.
    - The error alert is `--danger` text with a 3 px left border; the done state uses `--success`.
  - **Close line:** `onePersonClose`, centered, 32 px below the form.
- **`/contacto`:** `<PageBand headingId="contacto-page-title" kicker="contacto" title="Contacto" intro="Contá qué se traba en tu negocio. La respuesta llega a tu email." /><ContactSection headingId="contacto-page-title" />`.

- [ ] **Step 4: Run the tests**

Run: `npm test` and `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: contact section, page band and the /contacto page" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src/components/site src/components/contact src/app/contacto src/app/globals.css
```

---

### Task 8: Footer and floating buttons

**Files:**
- Rewrite: `src/components/site/site-footer.tsx`, `src/components/site/site-footer.test.tsx`
- Create: `src/components/site/floating-actions.tsx`, `src/components/site/floating-actions.test.tsx`
- Modify: `src/app/layout.tsx` (render `<FloatingActions />` after the footer), `src/app/globals.css` (replace Footer; add Floating actions)

**Interfaces:**
- **Consumes:** `solutions`, `solutionPath`, `publishedProjects`, `socialLinks`, `whatsappHref`, `whatsappNumber`, `slogan`, `Logo`, and the header's `id="top"`.
- **Produces:**
  - `SiteFooter({ showProjects, whatsapp }: { showProjects?: boolean; whatsapp?: string | null })`. `showProjects` defaults to `publishedProjects().length > 0` and `whatsapp` to `whatsappHref(whatsappNumber)`.
  - `FloatingActions({ whatsapp }: { whatsapp?: string | null })`, a client component. `whatsapp` defaults to `whatsappHref(whatsappNumber)`.

- [ ] **Step 1: Write the failing tests** (exact copy)

```tsx
// site-footer.test.tsx
it('lists the solutions, and Proyectos only when one is published', () => {
  // nav named 'Soluciones' (aria-labelledby its title): the 4 solution links; '/#proyectos' 'Proyectos' only with showProjects
});
it('lists the ways to get in touch', () => {
  // nav named 'Contacto': 'Formulario de contacto' → '/contacto'; LinkedIn and Instagram links (new tab, hidden note);
  // 'WhatsApp' only when whatsapp is given
});
it('closes with the slogan, a call to write and the copyright line', () => {
  // text '¿Algo se traba en tu negocio?'; text 'Si tiene solución, no es un problema.'; link 'Contá tu problema' → '/contacto';
  // text `© ${new Date().getFullYear()} SDT. Todos los derechos reservados.`
});

// floating-actions.test.tsx
it('shows the WhatsApp button only with a number', () => {
  // null → no link named /WhatsApp/; 'https://wa.me/5491100000000' → link 'Escribir por WhatsApp (se abre en una pestaña nueva)', target _blank
});
it('reveals "Volver arriba" after scrolling down', () => {
  // link 'Volver arriba' href '#top' data-visible "false"; scrollY 700 + scroll event → "true"
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `npx vitest run src/components/site/site-footer.test.tsx src/components/site/floating-actions.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement**

- **Footer:** `<footer className="site-footer on-dark">`, navy-deep, padding 64 px 0 0. Its grid has 4 columns from 1024 px (1.3 fr 1 fr 1 fr 1.2 fr), 2 from 640 px and 1 below.
  - **Column 1:** logo link (`aria-label="SDT, inicio"`, 40 px tall), then `Soluciones IT a medida para negocios de Argentina.`
  - **Column 2:** `<nav aria-labelledby="footer-soluciones">` with the title `Soluciones`.
  - **Column 3:** `<nav aria-labelledby="footer-contacto">` with the title `Contacto`.
  - **Column 4:** the title `¿Algo se traba en tu negocio?`, the slogan, and `<Link className="btn btn--primary btn--sm" href="/contacto">Contá tu problema</Link>`.
  - **Titles:** display 700 13 px, uppercase, letter-spacing .06em, on-dark.
  - **Links:** 14 px on-dark-muted, accent on hover, each led by a 14 px accent `ChevronRight` (`aria-hidden`).
  - **Bottom bar:** 48 px below, `rgb(0 0 0 / .25)`, 18 px padding, centered 13 px on-dark-muted copyright.
- **Floating actions:** fixed at right 20 px, bottom 20 px, as a column with gap 12 px and z-index 40.
  - **Volver arriba:** a 44 px square with radius 10 px, accent fill and an on-accent `ArrowUp`.
    - It shows once `scrollY > 600`: `data-visible` drives opacity, visibility and a translateY(8px) hide, so it is out of the tab order when hidden.
    - It sits above the WhatsApp button.
  - **WhatsApp:** a 56 px circle, `--whatsapp` fill, a 26 px `MessageCircle` in `--on-accent`, and `--shadow-card`.

- [ ] **Step 4: Run the tests**

Run: `npm test` and `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: three-column footer and floating buttons" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src/components/site src/app/layout.tsx src/app/globals.css
```

---

### Task 9: Solution pages

**Files:**
- Rewrite: `src/components/solutions/solution-page.tsx`, `src/components/solutions/solution-page.test.tsx`
- Modify: `src/app/globals.css` (replace the Solution pages block)

**Interfaces:**
- **Consumes:**
  - `PageBand` (Task 7).
  - `ServiceCard`, `ModuleCard`, `.services__cards` and `.module-grid` (Task 4).
  - `PortfolioSection` (Task 5), `ContactSection` (Task 7), and `SolutionEntry` (unchanged).
  - `SectionHeading` and `Reveal`.
- **Produces:** the same `SolutionPage({ solution, projects })`.

- [ ] **Step 1: Rewrite the tests**

Keep the `SolutionEntry` and contact assertions. Replace the rest:

```tsx
it('opens with a photo band: its tagline, its title as the only h1 and its intro', () => {
  // h1 solution.title (id solucion-title); kicker text solution.tagline; intro; one img with src containing the solution photo name
});
it('lists what usually gets stuck as cards, each phrase with its answer', () => {
  // h2 'Lo que se suele trabar'; for each problemId: h3 getProblem(id).phrase and text getProblem(id).solution
});
it('shows what gets built as module cards', () => {
  // h2 'Qué se construye'; h3 for each solutionModules(solution) label, with its summary
});
it('offers the other three solutions as cards, and the way back to all services', () => {
  // h2 'Otras soluciones'; 3 h3 (not the current one); links 'Ver más sobre …' to their paths; link 'Ver todos los servicios' → '/#servicios'
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `npx vitest run src/components/solutions`
Expected: FAIL.

- [ ] **Step 3: Implement**

The page renders these parts, in order:

1. `<PageBand headingId="solucion-title" kicker={solution.tagline} title={solution.title} intro={solution.intro} photo={solution.photo} />`.
2. `<section className="solution-problems section" aria-labelledby="solucion-trabas">` with `SectionHeading` 'Lo que se suele trabar'.
   - The cards go in `<ul className="solution-problems__list">`. Each `<li>` is a `card` with an `<h3>` phrase (display 700 18 px) and the answer.
   - 2 columns from 768 px. A single card is centered at max-width 560 px.
3. `<section className="solution-modules section section--alt" aria-labelledby="solucion-modulos">` with `SectionHeading` 'Qué se construye', then a `.module-grid` of `ModuleCard headingLevel={3}`.
4. `PortfolioSection`, as today.
5. `<section className="solution-others section" aria-labelledby="otras-soluciones-title">` with `SectionHeading` 'Otras soluciones'.
   - A `.services__cards` of the other three `ServiceCard`s, 3 columns from 1024 px.
   - A centered `Link className="btn btn--outline"` to '/#servicios' with the text 'Ver todos los servicios'.
6. `SolutionEntry`, then `<ContactSection />`.

Wrap each list in `Reveal`.

- [ ] **Step 4: Run the tests**

Run: `npm test` and `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "feat: solution pages in the light look" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src/components/solutions src/app/globals.css
```

---

### Task 10: Leftovers, docs and the browser pass

**Files:**
- Modify: `src/app/globals.css` (drop selectors that no component uses), `docs/26-decisiones-y-pendientes-home.md`, `README.md`, `PRODUCT.md`

- [ ] **Step 1: Remove dead CSS and exports**

For every class selector in `globals.css`, `grep -rn "<class>" src --include=*.tsx` must find a use; delete the ones that find none. Do the same for exports in `src/content/*.ts`, except `faqs`.
Expected: `npm test` still passes.

- [ ] **Step 2: Update the docs** (Spanish, voseo, impersonal)

- **`docs/26-decisiones-y-pendientes-home.md`:** a new section "Aspecto de osole (2026-12-15)" covering:
  - What changed, and what left the home: the simulator, the hero diagram and the FAQ. The FAQ text stays in `faqs`.
  - The new copy for the owner to review: the hero slide 2, the about text and points, the module summaries, the taglines, the services intro, the clients texts, the footer column 4 and the /contacto intro.
  - Logos need transparent backgrounds: the band paints them white.
  - How to swap a photo: same file name under `public/photos/`, landscape, at least 1600 px wide.
  - The photo credits, as a table: file, photographer and Unsplash page. Every row is under the Unsplash License, with free commercial use and no attribution required.
    - `hero-planillas.jpg`: Johan Mouchet, https://unsplash.com/photos/8ugbanJkZDg
    - `hero-taller.jpg`: Anton Savinov, https://unsplash.com/photos/KeLUeVSplNY
    - `sistemas-de-gestion.jpg`: Cova Software, https://unsplash.com/photos/QyFMymchZDE
    - `integraciones.jpg`: Firmbee.com, https://unsplash.com/photos/2mc2B5iX6as
    - `webs-y-tiendas.jpg`: Rifki Kurniawan, https://unsplash.com/photos/k63Or81F8-M
    - `automatizaciones.jpg`: Arnold Francisca, https://unsplash.com/photos/f77Bh3inUpE
- **`README.md`:**
  - Replace the "Centro de control" description with the light, osole-like look.
  - Fonts row: Montserrat for titles, Open Sans for text, JetBrains Mono for small technical lines.
  - The social card uses Montserrat.
  - Link this plan's spec.
- **`PRODUCT.md`:** add a line under the visual direction. On 2026-12-15 the owner switched to osole's look in SDT's colors.

- [ ] **Step 3: Build**

Stop the preview, then run `npm run build`.
Expected: "Compiled successfully". The four `/soluciones/*` pages are static.

- [ ] **Step 4: Browser pass** (`.claude/launch.json` config `nexolt-prod`, port 3001)

If you have no browser tools, say so in the report; the controller runs it.

- **Pages:** `/`, `/soluciones/integraciones`, `/contacto` and `/soluciones/foo`, each at 390, 768 and 1440 wide.
- **Checks:**
  - `document.documentElement.scrollWidth <= innerWidth`.
  - The header is readable at the top of every page; it is solid on the 404.
  - The hero photo is the LCP element on `/` from 768 px. Read it with a `PerformanceObserver` (`largest-contentful-paint`, `buffered: true`) after a wait.
  - Jumping to `#servicios` and `#contacto` leaves the title below the header.
  - The drawer opens, closes with Escape and on a link at 390.
  - The console has no errors except the expected 404.

- [ ] **Step 5: Commit**

```bash
git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "docs: the osole look, its copy and photo credits; drop leftovers" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- src docs/26-decisiones-y-pendientes-home.md README.md PRODUCT.md
```
