# SDT site with services, solution pages and portfolio: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure the SDT site the way a software studio with real work is laid out:
- a home with services, a portfolio of real projects in desktop and phone frames, the problem simulator, the process, client logos and contact;
- four solution pages.

The 3D hero, the module configurator and the rubros section all go.

**Architecture:**
- **Content:** typed catalogs in `src/content/`: `solutions.ts`, `projects.ts` and `clients.ts`. The last two ship empty and carry a `published` flag. The pages read them on the server and pass plain data to components as props, so tests inject fixtures without mocking.
- **Hiding:** every section that depends on owner data (portfolio, featured project in the hero, client logos, WhatsApp) renders nothing when there is no data.
- **Frames:** own CSS frames (browser and phone), no new dependency. Each holds one scrollable screen that auto-scrolls on mouse hover and scrolls natively with touch and keyboard.
- **Solution pages:** one static route `src/app/soluciones/[slug]`. The page seeds the shared problem state through a new reducer action, so its inline contact form knows the page.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind 3 (preflight off) + `src/app/globals.css`, framer-motion 12, lucide-react, next/image, Vitest + Testing Library + jsdom. **Removed:** three, @react-three/fiber, @react-three/drei, @types/three.

**Spec:** [docs/superpowers/specs/2026-12-15-sitio-sdt-estructura-osole-design.md](../specs/2026-12-15-sitio-sdt-estructura-osole-design.md). Its "Decisiones de la revisión previa" section is binding. Read it before any task, together with [PRODUCT.md](../../../PRODUCT.md) and the "Fase 1 anti-IA" and "Marca SDT y paleta" sections of [docs/26](../../26-decisiones-y-pendientes-home.md).

## Global Constraints

- **Copy:**
  - Spanish rioplatense with voseo and correct accents.
  - Impersonal voice: no "nosotros", no first person.
  - No new promises (prices, deadlines, guarantees, response times).
  - The site says only "SDT"; never write what the letters stand for, the owner's name or the surname.
- **Nothing invented:** no invented projects, clients, logos, figures or testimonials.
  - `projects` and `clients` ship as empty arrays, and `whatsappNumber` ships as `''`.
  - Fixtures live only in test files.
  - The temporary browser fixture in Task 10 is never committed.
- **Colors:** only the existing tokens in `src/app/globals.css` (`--bg`, `--surface`, `--surface-2`, `--line`, `--ink`, `--muted`, `--accent`, `--accent-deep`, …). Teal `--accent-deep` is a fill only, never text or a border. Red means chaos, cyan means system, green means result.
- **No template chrome:**
  - no grid background;
  - no decorative mono labels (mono only for real data);
  - no "// " eyebrows, no numbered cards, no scroll-reveal animations, no stock photos;
  - no row of four identical icon cards for services.
- **Motion:** every animation respects `prefers-reduced-motion: reduce`. Use `useMotionAllowed()` from `src/lib/use-motion-allowed.ts`, plus the CSS reduced-motion block.
- **Performance:**
  - The LCP element stays `#hero-title` at 390 px.
  - Screenshots go through `next/image` with declared `width`/`height` and `loading="lazy"`; none uses `priority`.
- **Responsive and accessible:**
  - No horizontal overflow at 390, 768 and 1440 px.
  - Everything works by keyboard, with visible focus.
  - External links open in a new tab with `rel="noopener noreferrer"` and the visually hidden text " (se abre en una pestaña nueva)".
- **Out of bounds:**
  - Formspree endpoint `https://formspree.io/f/mbdwbgag` stays unchanged.
  - Never submit the real form.
  - No analytics, no cookies.
  - No new runtime dependency.
- **Verification commands:**
  - Tests: `npm test`. Types: `npx tsc --noEmit`. Build: `npm run build`.
  - Stop any `next dev` server first, because they share `.next`.
- **Commits:**
  - One commit per task, staged by path.
  - Command form: `git -c user.name="Lucas" -c user.email="lucastomasello.lt@gmail.com" commit -m "<msg>" -- <paths>`, with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Never stage `prospecting/`, `tools/`, `docs/24-auditoria-categorias-stock.md`, `skills-lock.json`, `reports/` or `research_notes/`.
  - No push.

## Review Focus

- **Launch state, with no published projects, no clients and no WhatsApp number.** The home has no empty section and no "Proyectos" link in the header or footer, and the hero keeps the 2D diagram with its chips. Pinned in Tasks 5, 6, 7 and 8.
- **A screenshot shorter than its frame** (nothing to scroll). Hover starts no animation, sets no negative scroll and throws no error. Pinned in Task 4.
- **Touch or pen on a frame.** No auto-scroll; the finger scrolls the screen natively. Pinned in Task 4.
- **A visitor lands on `/soluciones/<slug>?problema=<id>&origen=<x>`.** The URL wins over the page's own problem and origin. Pinned in Task 9.
- **A project with no public `url`**, an internal system. There is no "Visitar" link, and the browser frame's address bar shows the project name. Pinned in Task 5.

---

### Task 1: Hero without 3D

**Files:**
- Modify:
  - `src/components/hero/hero-stage.tsx`
  - `src/components/hero/flow-timing.ts` (drop the exports only the 3D scene used)
  - `src/app/globals.css` (drop the "Hero visual" 3D crossfade/canvas rules and keep the box sizing the 2D diagram needs)
  - `src/lib/palette.ts` and `src/app/globals.css` token comment (drop the mentions of the 3D scene)
  - `package.json` and `package-lock.json`
- Delete:
  - `src/components/hero/flow-scene-3d.tsx`
  - `src/components/hero/hero-visual.tsx` and `src/components/hero/hero-visual.test.tsx`
  - `src/lib/capability.ts` and `src/lib/capability.test.ts`
- Test: `src/components/hero/hero-section.test.tsx` and new `src/dependencies.test.ts`.

**Interfaces:**
- Produces: `HeroStage()` renders `<FlowDiagram2D problem={…} animated={useMotionAllowed()} />` directly inside the existing `<figure id={HERO_DIAGRAM_ID} className="hero-stage">`, still captioned by `illustrativeNote`.

- [ ] **Step 1:** Write `src/dependencies.test.ts`: `it('ships no 3D libraries')` reads `package.json` and expects `dependencies` and `devDependencies` not to have `three`, `@react-three/fiber`, `@react-three/drei` or `@types/three`.
- [ ] **Step 2:** Add to `hero-section.test.tsx`: `it('draws the 2D diagram with no canvas')`, which expects `container.querySelector('canvas')` to be null after rendering `<HeroSection />` inside `ProblemProvider`. Run `npm test`. Expected: the dependency test FAILS and the existing hero tests PASS.
- [ ] **Step 3:** Simplify `HeroStage`, delete the files listed, and run `npm uninstall three @react-three/fiber @react-three/drei @types/three`. Clean CSS and comments that mention 3D.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: all PASS and no type errors.
- [ ] **Step 5:** Commit: `feat: drop the 3D hero, keep the 2D diagram`.

---

### Task 2: Remove the configurator, the rubros section and module state

**Files:**
- Delete:
  - `src/components/custom/` (all four files)
  - `src/components/rubros/` (both files)
- Modify:
  - `src/app/page.tsx` (drop `CustomBuilderSection` and `RubrosSection`)
  - `src/content/modules.ts` (drop `state` from `SystemModule`)
  - `src/content/problems.ts` (drop `board` and `boardState()`)
  - `src/content/site.ts` (drop `Rubro` and `rubros`)
  - `src/lib/problem-state.tsx` (drop `modules`, `modulesTouched` and `toggleModule`)
  - `src/lib/contact.ts` (drop the `modules` context and the `modulos` payload field)
  - `src/components/contact/contact-form.tsx`
  - `src/app/globals.css` (drop the "Builder (section 03)" and "Rubros (section 05)" blocks)
- Tests:
  - `src/content/content.test.ts`
  - `src/lib/problem-state.test.tsx`
  - `src/lib/contact.test.ts`
  - `src/components/contact/contact-form.test.tsx`
  - `src/components/problems/problems-section.test.tsx` (drop the "keeps the modules the visitor already edited" test)

**Interfaces:**
- Produces:
  - `ProblemState = { problemId: ProblemId; problemChosen: boolean; origin: string | null }`
  - `ProblemAction = { type: 'init'; problemId: ProblemId | null; origin: string | null } | { type: 'selectProblem'; id: ProblemId }`
  - `selectProblem` always sets `problemId` and `problemChosen: true`.
  - `buildContactPayload(fields: ContactFields, ctx: { origin: string | null; gotcha: string }): Record<string, string>`, whose keys are exactly `nombre, email, mensaje, problema, origen, _gotcha`, plus whatever non-module keys exist today.
- `modules.ts` stays: the simulator (`system-mockup.tsx`) and Task 3 use `label`.

- [ ] **Step 1:** Rewrite the module and board tests:
  - Delete the `board` and module-state tests in `content.test.ts`, the `toggleModule` and re-selection-with-modules reducer tests, the payload module tests, and the "which modules travel" form tests.
  - Add `it('the payload has no modulos field')` to `contact.test.ts`: `expect(buildContactPayload(valid, { origin: null, gotcha: '' })).not.toHaveProperty('modulos')`.
  - Add `it('selectProblem sets the problem and marks it chosen')` to `problem-state.test.tsx`: from `initialProblemState`, selecting `'turnos'` gives `{ problemId: 'turnos', problemChosen: true, origin: null }`.
- [ ] **Step 2:** Run `npm test`. Expected: the new tests FAIL (typing or `modulos` still present).
- [ ] **Step 3:** Make the deletions and simplifications listed. `content.test.ts` keeps the hero-ids test without rubros: `it('hero ids point at real problems')`.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS. `grep -rn "boardState\|toggleModule\|modulesTouched\|rubros" src` prints nothing.
- [ ] **Step 5:** Commit: `feat: drop the module builder and the rubros section`.

---

### Task 3: Content catalogs: solutions, projects, clients and WhatsApp

**Files:**
- Create: `src/content/solutions.ts`, `src/content/projects.ts`, `src/content/clients.ts`.
- Modify: `src/content/site.ts` (WhatsApp and the new `navItems`).
- Test: `src/content/content.test.ts`.

**Interfaces:**
- Produces from `solutions.ts`:
  - `type SolutionSlug = 'sistemas-de-gestion' | 'integraciones' | 'webs-y-tiendas' | 'automatizaciones'`
  - `type Solution = { slug: SolutionSlug; title: string; intro: string; problemIds: readonly ProblemId[]; contactProblem: ProblemId | null }`
  - `solutions: readonly Solution[]`, in the order listed below.
  - `getSolution(slug: string): Solution | undefined`
  - `solutionForProblem(id: ProblemId): Solution`
  - `solutionModules(solution: Solution): ModuleId[]`: the union of its problems' `modules`, in `modules` catalog order.
  - `solutionPath(slug: SolutionSlug): string`, which returns `/soluciones/${slug}`.
- Produces from `projects.ts`:
  - `type Screenshot = { src: string; width: number; height: number }`
  - `type Project = { slug: string; name: string; rubro: string; url?: string; summary: string; tags: readonly string[]; solutions: readonly SolutionSlug[]; screenshots: { desktop: Screenshot; mobile: Screenshot }; featured?: boolean; published: boolean }`
  - `projects: readonly Project[] = []`
  - `publishedProjects(list?: readonly Project[]): Project[]`
  - `featuredProject(list?): Project | null`: the first published one with `featured`, else the first published, else null.
  - `projectsForSolution(slug: SolutionSlug, list?): Project[]`: published only.
  - `projectAddress(project: Project): string`: the host of `url` without `www.`, else `name`.
  - Every `list` parameter defaults to `projects`.
- Produces from `clients.ts`:
  - `type Client = { name: string; logo: Screenshot; published: boolean }`
  - `clients: readonly Client[] = []`
  - `publishedClients(list?: readonly Client[]): Client[]`
- Produces from `site.ts`:
  - `whatsappNumber = ''`
  - `whatsappHref(number: string): string | null`: `https://wa.me/<digits only>`, or null when fewer than 8 digits.
  - `navItems(showProjects: boolean): readonly { label: string; href: '#servicios' | '#proyectos' | '#proceso' | '#contacto' }[]`: Servicios, then Proyectos only when `showProjects`, then Proceso, then Contacto.

**Solution values.** Exact. The intros are new copy and are listed for owner review in Task 10.

| slug | title | problemIds | contactProblem | intro |
|---|---|---|---|---|
| `sistemas-de-gestion` | Sistemas de gestión | stock, planillas, turnos, consorcios | null | Stock, ventas, caja, turnos o expensas en un solo sistema, armado según cómo trabaja tu negocio. |
| `integraciones` | Integraciones | integraciones | integraciones | Las herramientas que ya usás, como MercadoLibre, MercadoPago y tus planillas, pasándose los datos solas. |
| `webs-y-tiendas` | Webs y tiendas | online | online | Una web para que te encuentren y una tienda para vender online, que se puede conectar con tu stock y tus cobros. |
| `automatizaciones` | Automatizaciones | repetitivo | repetitivo | Los pasos que hoy repetís a mano, como avisos, reportes o comprobantes, los hace el sistema. |

- [ ] **Step 1: Write the failing tests** in `content.test.ts`:
  - `it('every problem belongs to exactly one solution')`: for each `problems` id, `solutions.filter(s => s.problemIds.includes(id)).length === 1`.
  - `it('a solution preselects a problem only when it has one')`: `contactProblem` is `problemIds[0]` when `problemIds.length === 1`, and null otherwise.
  - `it('solution modules follow the catalog order')`:
    - `integraciones` → `['stock','ventas','integraciones']`
    - `webs-y-tiendas` → `['stock','ventas','tienda']`
    - `automatizaciones` → `['facturacion','reportes','whatsapp']`
    - `sistemas-de-gestion` → `['stock','ventas','caja','clientes','turnos','ordenes','expensas','reclamos','reportes','whatsapp']`
  - `it('getSolution rejects unknown slugs')`: `getSolution('foo')` is undefined.
  - `it('ships no project, client or WhatsApp number')`: `projects`, `clients` and `whatsappNumber` are empty.
  - `it('every catalog project is complete')`, looping over `projects`, which guards future entries:
    - unique `slug`;
    - non-empty `name`, `rubro` and `summary`;
    - at least one solution;
    - both screenshots under `/projects/${slug}/` with positive sizes;
    - `url`, if present, starts with `https://`.
  - `it('every catalog client has a logo')`: the same check over `clients`, with logos under `/clients/`.
  - `it('featuredProject prefers a featured published project')`, with fixtures `a` (published, not featured), `b` (published, featured) and `c` (unpublished, featured): `featuredProject([a,b,c])` is `b`; `featuredProject([a,c])` is `a`; `featuredProject([c])` is null; `publishedProjects([a,b,c])` is `[a,b]`.
  - `it('projectAddress shows the host or the name')`: `{url:'https://www.taller.com.ar/x'}` → `'taller.com.ar'`; no url → `name`.
  - `it('whatsappHref keeps only digits')`: `whatsappHref('+54 9 11 1234-5678')` is `'https://wa.me/5491112345678'`; `whatsappHref('')` is null.
  - Replace the nav test: `navItems(false)` labels are `['Servicios','Proceso','Contacto']`, and `navItems(true)` labels are `['Servicios','Proyectos','Proceso','Contacto']`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (modules not found).
- [ ] **Step 3:** Implement the three files and the `site.ts` additions. `SiteHeader` still calls `navItems` as an array: change it to `navItems(false)` for now (Task 8 wires it properly).
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: catalogs for solutions, projects, clients and WhatsApp`.

---

### Task 4: Device frames and the scrolling screen

**Files:**
- Create:
  - `src/components/portfolio/auto-scroll.ts`
  - `src/components/portfolio/scroll-screen.tsx` (`'use client'`)
  - `src/components/portfolio/device-frames.tsx`
  - `src/components/portfolio/scroll-screen.test.tsx`
- Modify: `src/app/globals.css` (new "Device frames" block).

**Interfaces:**
- Consumes: `Screenshot` (Task 3) and `useMotionAllowed()`.
- Produces:
  - `AUTO_SCROLL_PX_PER_S = 450`
  - `autoScrollDuration(distancePx: number): number`: ms, `max(0, distance) / 450 * 1000`.
  - `scrollPositionAt(elapsedMs: number, from: number, to: number, durationMs: number): number`: linear, clamped to `[from, to]`, returning `to` when `durationMs <= 0`.
  - `ScrollScreen({ shot, label, sizes }: { shot: Screenshot; label: string; sizes: string })`:
    - renders `<div role="region" aria-label={label} tabIndex={0} className="scroll-screen">`;
    - holds a `next/image` with `alt=""`, `loading="lazy"`, the shot's width and height, at full frame width.
  - `BrowserFrame({ address, children }: { address: string; children: ReactNode })`: a toolbar with three dots and an address pill showing `address`, all `aria-hidden`, then a 16:10 screen.
  - `PhoneFrame({ children }: { children: ReactNode })`: a rounded bezel with a 390:844 screen.
  - The frame shapes are inspired by Magic UI's Safari and iPhone mockups (MIT); say so in a comment. No library and no copied SVG.

**ScrollScreen behavior:**
- The screen is a native scroll container (`overflow-y: auto`, scrollbar hidden but scrolling kept). Touch and keyboard therefore work with no code.
- **`pointerenter` with `pointerType === 'mouse'` and motion allowed:** animate `scrollTop` from its current value to `scrollHeight - clientHeight` with `requestAnimationFrame`, at the duration from `autoScrollDuration`.
- **`pointerleave`:** cancel, then `scrollTo({ top: 0, behavior: motionAllowed ? 'smooth' : 'auto' })`.
- **`wheel`, `keydown` or `pointerdown` during the animation:** cancel, so the visitor takes over.
- **Unmount:** cancel.

- [ ] **Step 1: Write the failing tests** in `scroll-screen.test.tsx`:
  - `it('autoScrollDuration is proportional and never negative')`: `autoScrollDuration(900)` is `2000`; `autoScrollDuration(0)` and `autoScrollDuration(-50)` are `0`.
  - `it('scrollPositionAt moves linearly and clamps')`: `(1000, 0, 900, 2000)` gives `450`; `(5000, 0, 900, 2000)` gives `900`; `(10, 0, 900, 0)` gives `900`.
  - `it('names the screen and lets the keyboard reach it')`: the region labeled `'Captura de Demo en compu'` has `tabIndex` 0.
  - `it('does not auto-scroll for touch')`, using a stubbed `requestAnimationFrame` spy: firing `pointerEnter` with `pointerType: 'touch'` never calls it.
  - `it('does not auto-scroll when there is nothing to scroll')`: with `scrollHeight` equal to `clientHeight` (define both on the element), a mouse `pointerEnter` does not call `requestAnimationFrame`.
  - `it('does not auto-scroll with reduced motion')`: `matchMedia('(prefers-reduced-motion: reduce)')` matches, and mouse `pointerEnter` does not call `requestAnimationFrame`.
- [ ] **Step 2:** Run `npm test -- scroll-screen`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement the four pieces and their CSS. On the frames: `--surface-2` bezel, `--line` edges, `--radius`, and the dots in `--line-strong`, not traffic-light colors. Show focus with the site's focus ring.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: browser and phone frames with a scrolling screen`.

---

### Task 5: Portfolio section on the home

**Files:**
- Create:
  - `src/components/portfolio/project-showcase.tsx`
  - `src/components/portfolio/portfolio-section.tsx` (`'use client'`)
  - `src/components/portfolio/portfolio-section.test.tsx`
- Modify:
  - `src/app/page.tsx` (render `<PortfolioSection projects={publishedProjects()} title="Proyectos" intro="Trabajos entregados, con el permiso de cada cliente." />`; final order comes in Task 7)
  - `src/app/globals.css` ("Portfolio" block)

**Interfaces:**
- Consumes: Task 3 (`Project`, `projectAddress`, `publishedProjects`) and Task 4 (frames, `ScrollScreen`).
- Produces:
  - `ProjectShowcase({ project, variant }: { project: Project; variant: 'portfolio' | 'hero' })`. Both variants render:
    - a `BrowserFrame` with address `projectAddress(project)`, holding `ScrollScreen` with label `` `Captura de ${name} en compu` `` and sizes `'(min-width: 1024px) 640px, 100vw'`;
    - an overlapping `PhoneFrame` with label `` `Captura de ${name} en celular` `` and sizes `'(min-width: 1024px) 200px, 45vw'`.
  - The `'portfolio'` variant adds below the frames:
    - `<h3>` with the name;
    - the rubro;
    - the summary;
    - a `<ul>` of tags;
    - when `url` is set, a link with accessible name `` `Visitar ${name}` `` (visible text "Visitar") in a new tab.
  - The `'hero'` variant adds `<figcaption>{name} · {rubro}</figcaption>`, and its CSS hides the browser frame below 768 px.
  - `PortfolioSection({ projects, title, intro }: { projects: readonly Project[]; title: string; intro?: string })`:
    - returns `null` when `projects` is empty;
    - otherwise renders `<section id="proyectos" aria-labelledby="proyectos-title">` with `SectionHeading`;
    - with more than one project, a list of buttons (`aria-pressed`, `aria-controls` the showcase), the first selected;
    - then the selected `ProjectShowcase variant="portfolio"`.
  - **Layout:**
    - from 1024 px, the list sits left and the showcase right;
    - below that, the list becomes a horizontal scroller above the showcase, the pattern of the simulator's picker.

- [ ] **Step 1: Write the failing tests** in `portfolio-section.test.tsx`, with fixtures `taller` (url `https://www.taller.com.ar`) and `erp` (no url):
  - `it('renders nothing without projects')`: `container` is empty for `projects={[]}`.
  - `it('shows one project without a list')`: with `[taller]`, there are no `aria-pressed` buttons; the regions `Captura de Taller en compu` and `Captura de Taller en celular` exist; and the `Visitar Taller` link has `target="_blank"`.
  - `it('switches projects from the list')`: with `[taller, erp]`, the first button is pressed; clicking `erp` shows `Captura de ERP en compu` and presses it.
  - `it('an internal system has no visit link and shows its name as the address')`: with `[erp]`, there is no link named `/Visitar/`, and the text `ERP` appears in the browser frame's address bar.
- [ ] **Step 2:** Run `npm test -- portfolio`. Expected: FAIL.
- [ ] **Step 3:** Implement. The composition is the builder's call, within the Global Constraints. No card grid: one showcase at a time.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: portfolio of published projects in device frames`.

---

### Task 6: Featured project in the hero

**Files:**
- Modify:
  - `src/components/hero/hero-section.tsx`
  - `src/app/page.tsx` (pass `featured={featuredProject()}`)
  - `src/app/globals.css`
- Test: `src/components/hero/hero-section.test.tsx`.

**Interfaces:**
- Consumes: `featuredProject` and `Project` (Task 3), and `ProjectShowcase` (Task 5).
- Produces: `HeroSection({ featured }: { featured: Project | null })`.
  - **With a project:** the stage is `<figure className="hero-stage hero-stage--project">` with `ProjectShowcase variant="hero"`, and **no chips**, since the chips only drive the diagram.
  - **With null:** exactly today's `HeroStage` and `HeroChips`.
  - Headline, intro, actions and `onePersonLine` don't change.

- [ ] **Step 1: Write the failing tests:**
  - Existing tests render `<HeroSection featured={null} />` and still pass, keeping the five chips and the diagram.
  - Add `it('shows the featured project instead of the diagram and chips')`: with a fixture, `Captura de Taller en compu` is present, `getByRole('group', { name: 'Elegí lo que te pasa hoy' })` is absent, and the text `Ejemplo ilustrativo` is absent.
  - Add `it('keeps the headline as the first heading either way')`: `#hero-title` is the first `h1`, both with a project and with null.
- [ ] **Step 2:** Run `npm test -- hero`. Expected: the new tests FAIL.
- [ ] **Step 3:** Implement. Phones show the phone frame under the copy, at a width that keeps the headline the largest painted element.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: featured project in the hero when one is published`.

---

### Task 7: Services, client logos, WhatsApp and the home order

**Files:**
- Create:
  - `src/components/services/services-section.tsx` and its `services-section.test.tsx`
  - `src/components/clients/clients-section.tsx` and its `clients-section.test.tsx`
- Modify:
  - `src/components/contact/contact-section.tsx` and `src/components/contact/contact-section.test.tsx`
  - `src/app/page.tsx` and `src/app/page.test.tsx`
  - `src/app/globals.css`

**Interfaces:**
- Consumes: `solutions`, `solutionPath`, `getProblem`, `publishedClients`, `Client`, `whatsappHref` and `whatsappNumber` (Task 3).
- Produces:
  - `ServicesSection()`:
    - `<section id="servicios" aria-labelledby="servicios-title">`, titled "Qué se puede resolver";
    - per solution, an `<h3>` holding a `next/link` to `solutionPath(slug)` with the title as its text, then a `<ul>` of its problems' `phrase` values.
  - `ClientsSection({ clients }: { clients: readonly Client[] })`:
    - null when empty;
    - else `<section id="clientes" aria-labelledby="clientes-title">`, titled "Con quiénes se trabajó";
    - a `<ul>` of `next/image` logos with `alt={name}`.
  - `ContactSection({ titleLevel, whatsapp = whatsappHref(whatsappNumber) }: { titleLevel?: 1 | 2; whatsapp?: string | null })`: when `whatsapp` is set, it adds a block with the link "Escribir por WhatsApp" in a new tab.
  - **Home order** in `page.tsx`: `HeroSection`, `ServicesSection`, `PortfolioSection`, `ProblemsSection`, `ProcessSection`, `ClientsSection clients={publishedClients()}`, `ContactSection`.

- [ ] **Step 1: Write the failing tests:**
  - `it('links each of the four solutions with its problems')`, in the services test:
    - four links, named "Sistemas de gestión", "Integraciones", "Webs y tiendas" and "Automatizaciones", with hrefs `/soluciones/<slug>`;
    - "El stock nunca coincide" appears under "Sistemas de gestión".
  - `it('renders nothing without clients')` and `it('names each logo')`, in the clients test.
  - `it('offers WhatsApp only with a number')`, in the contact-section test: `whatsapp={null}` shows no "Escribir por WhatsApp", and `whatsapp="https://wa.me/5491112345678"` shows the link with that href.
  - `it('orders the home sections')`, in the page test: the ids of `main > section` (or of the sections rendered by `HomePage`) in the launch state are `['inicio','servicios','problemas','proceso','contacto']`.
  - Keep the existing "exactly two places" test.
- [ ] **Step 2:** Run `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3:** Implement:
  - **Services layout:** one stacked list with a rule between rows (title left, phrases right from 768 px), in the spirit of the process list. Not four cards.
  - **Logos:** a row of muted logos.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: services, client logos and WhatsApp on the home`.

---

### Task 8: Header, footer and redirects

**Files:**
- Modify:
  - `src/components/site/site-header.tsx` and `src/components/site/site-header.test.tsx`
  - `src/components/site/site-footer.tsx` and `src/components/site/site-footer.test.tsx`
  - `next.config.ts` and `src/redirects.test.ts`
  - `src/app/globals.css`

**Interfaces:**
- Consumes: `navItems(showProjects)`, `solutions`, `solutionPath` and `publishedProjects`.
- Produces:
  - `SiteHeader({ showProjects = publishedProjects().length > 0 }: { showProjects?: boolean })`.
  - `SiteFooter({ showProjects = publishedProjects().length > 0 }: { showProjects?: boolean })`. Beside the brand, a "Servicios" group lists the four solution links; then a "Proyectos" link (`/#proyectos`) only when `showProjects`, then "Contacto" (`/contacto`); the social links stay.
  - `hasContactSection(pathname: string): boolean`, exported from `site-header.tsx`: true for `/`, `/contacto` and any path starting with `/soluciones/`. On those pages, the header action and the "Contacto" nav item point to `#contacto`; elsewhere to `/#contacto`.
  - `#servicios`, `#proyectos` and `#proceso` point to `/#…` off the home, as today.
  - **Redirects**, exactly:
    - `/soluciones` → `/#servicios`
    - `/integraciones` → `/soluciones/integraciones`
    - `/rubros` → `/#problemas`
    - `/implementacion` → `/#proceso`
    - `/proyectos` → `/#proyectos`
    - All are permanent.

- [ ] **Step 1: Write the failing tests:**
  - **Header:**
    - `it('hides Proyectos until a project is published')`: nav link names are `['Servicios','Proceso','Contacto']` by default (empty catalog), and `['Servicios','Proyectos','Proceso','Contacto']` with `showProjects`.
    - `it('keeps the contact action on a solution page')`: with `usePathname` mocked to `/soluciones/integraciones`, the "Contá tu problema" href is `#contacto` and "Servicios" is `/#servicios`.
    - Update the existing anchor tests to the new items.
  - **Footer:** `it('lists the four solution pages')` (four hrefs `/soluciones/<slug>`) and `it('hides Proyectos until a project is published')`.
  - **Redirects:** replace the expected map with the one above.
- [ ] **Step 2:** Run `npm test -- site redirects`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: navigation for services and projects, new redirects`.

---

### Task 9: Solution pages

**Files:**
- Create:
  - `src/app/soluciones/[slug]/page.tsx` and `src/app/soluciones/[slug]/opengraph-image.tsx`
  - `src/components/solutions/solution-page.tsx` and `src/components/solutions/solution-entry.tsx` (`'use client'`)
  - `src/components/solutions/solution-page.test.tsx`
- Modify:
  - `src/lib/problem-state.tsx` and `src/lib/problem-state.test.tsx`
  - `src/app/globals.css`

**Interfaces:**
- Consumes: Task 3 catalogs, `MODULE_ICONS`, `getModule`, `PortfolioSection`, `ContactSection` and `openGraphBase`.
- Produces:
  - **Reducer:** a new action `{ type: 'pageEntry'; problemId: ProblemId | null; origin: string }`. It chooses `problemId` only when it is non-null and `!state.problemChosen`, and sets `origin` only when `state.origin === null`.
  - **`init` change:** `origin: action.origin ?? state.origin`. The child page's entry runs before the provider's URL read on first load, so the URL still wins.
  - **Context:** gains `enterPage(problemId: ProblemId | null, origin: string): void`.
  - **`SolutionEntry({ problemId, origin })`:** calls `enterPage` in an effect keyed on `[problemId, origin]` (going from one solution page to another reuses the component) and renders null.
  - **`SolutionPage({ solution, projects }: { solution: Solution; projects: readonly Project[] })`** renders, in order:
    1. `<h1>` with the title, then the intro.
    2. `<h2>` "Lo que se suele trabar": each problem's `phrase` with its `solution` line.
    3. `<h2>` "Qué se construye": the module labels of `solutionModules`, each with its icon (`aria-hidden`).
    4. `PortfolioSection` titled `` `Proyectos de ${title.toLowerCase()}` ``, which renders nothing when empty.
    5. A nav "Otras soluciones": links to the other three, plus "Ver todos los servicios" → `/#servicios`.
    6. `<SolutionEntry problemId={solution.contactProblem} origin={solution.slug} />` and `<ContactSection />`.
  - **Route:**
    - `generateStaticParams()` returns the four slugs, and `dynamicParams = false`.
    - `generateMetadata` (awaiting `params`) sets: title `` `${title} · SDT` ``; description `intro`; `alternates.canonical` `/soluciones/${slug}`; `openGraph: { ...openGraphBase, title, description, url }`.
    - The page calls `notFound()` when `getSolution` returns undefined.
  - **`opengraph-image.tsx`:** re-exports the root card, like `src/app/contacto/opengraph-image.tsx`. If the build lists it as dynamic, add `generateStaticParams` there too.

- [ ] **Step 1: Write the failing tests:**
  - **Reducer:**
    - `it('pageEntry chooses the page problem and origin on a fresh visit')`: from initial, it gives `{ problemId: 'integraciones', problemChosen: true, origin: 'integraciones' }`.
    - `it('pageEntry keeps a problem and origin the visitor already has')`: from `{ problemId: 'stock', problemChosen: true, origin: 'mail-talleres' }`, nothing changes.
    - `it('pageEntry with no problem only sets the origin')`.
  - **Provider:** `it('the URL wins over the page entry')`. With `window.history.replaceState({}, '', '/soluciones/integraciones?problema=turnos&origen=mail')`, render the provider with `SolutionEntry problemId="integraciones" origin="integraciones"` and a probe. After effects, the state is `turnos`, chosen, origin `mail`.
  - **Solution page:**
    - `it('renders the integraciones page')`: the h1 is "Integraciones"; "Mis herramientas no se hablan" is present; the modules "Stock", "Ventas" and "Integraciones" are listed; there is no `#proyectos` section with `projects={[]}`; there are links to the other three solutions and to `/#servicios`.
    - `it('preselects the page problem in the contact form')`: the problem select's value is `integraciones`.
    - `it('sistemas de gestión preselects nothing')`: the select's value is `''`.
- [ ] **Step 2:** Run `npm test -- solution problem-state`. Expected: FAIL.
- [ ] **Step 3:** Implement. The layout is the builder's call: text-led and quiet, the same world as the home.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: a page for each solution`.

---

### Task 10: Docs and full verification

**Files:**
- Modify: `PRODUCT.md`, `docs/26-decisiones-y-pendientes-home.md`, and `README.md` if it mentions 3D, the configurator or rubros.

- [ ] **Step 1: Update PRODUCT.md:**
  - Replace the two lines that forbid showing clients (the "No mostrar nombres, logos…" rule and "…no se muestran por nombre ni como casos") with this rule: real projects and logos are shown only with each client's OK, through `published` in `src/content/projects.ts` and `src/content/clients.ts`.
  - Keep "no invented figures, testimonials or cases".
- [ ] **Step 2: Add the section "Sitio con estructura de portafolio" to docs/26**, with:
  - what left (3D, configurator, rubros) and why;
  - the decisions of the spec's "Decisiones de la revisión previa";
  - **new copy for owner review:** the four intros, "Qué se puede resolver", "Trabajos entregados, con el permiso de cada cliente.", "Con quiénes se trabajó", "Lo que se suele trabar", "Qué se construye", "Otras soluciones", "Ver todos los servicios" and "Escribir por WhatsApp";
  - how to add a project: fields, screenshots at 1440 and 390 px full page in `public/projects/<slug>/`, internal systems with test data, and `published` only with the client's OK;
  - the same for clients and the WhatsApp number.
- [ ] **Step 3: Run the full suite:**
  - `npm test` and `npx tsc --noEmit`: all PASS.
  - Stop any dev server, then `npm run build`. It succeeds, and the route list shows `/`, `/contacto`, the four `/soluciones/<slug>` pages and their social images as static or SSG.
  - `grep -rn "three\|react-three" src package.json` prints nothing.
- [ ] **Step 4: Browser check of the launch state**, on `npm run start -- -p 3001` (preview "nexolt-prod"):
  - at 390, 768 and 1440 px, on `/`, `/soluciones/integraciones`, `/soluciones/sistemas-de-gestion` and `/contacto`, check:
    - no horizontal overflow;
    - console clean;
    - no "Proyectos" link;
    - no empty section;
    - the hero shows the diagram and chips.
  - `/soluciones/foo` is a 404.
  - `/integraciones` lands on `/soluciones/integraciones`.
  - The LCP element at 390 on `/` is `#hero-title`.
- [ ] **Step 5: Temporary fixture check, never committed:**
  - **Set up:**
    - Generate two tall placeholder images with sharp from `node_modules` into `public/projects/demo/`: `desktop.webp` 1440×4000 and `mobile.webp` 390×2400, as plain stripes of `--surface`/`--line`.
    - Add a published, featured `demo` project to `projects.ts`.
    - Rebuild and start.
  - **Check:**
    - the hero shows the frames, with only the phone below 768 px;
    - the portfolio and the nav "Proyectos" appear;
    - mouse hover scrolls the desktop screen down and leaving returns it to the top;
    - Tab focuses the screen and the arrow keys scroll it;
    - at the `mobile` preset, the screen scrolls by touch;
    - with reduced motion emulated, there is no auto-scroll;
    - the LCP element at 390 is still `#hero-title`, and record what it is at 1440;
    - take screenshots.
  - **Clean up:** `git checkout -- src/content/projects.ts`, delete `public/projects/demo/`, rebuild, and confirm `git status` shows neither.
- [ ] **Step 6:** Commit the docs: `docs: record the portfolio structure and how to add projects`.
