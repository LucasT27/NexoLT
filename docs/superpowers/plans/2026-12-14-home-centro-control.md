# Home "Centro de control" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the NexoLT multi-page light site with a single dark "Centro de control" home (3D hero with 2D fallback, problem simulator, module builder, process, rubros, contact) plus `/contacto`.

**Architecture:** Content lives in typed catalogs under `src/content/`. One client-side shared state (`ProblemProvider`) holds the chosen problem, the switched-on modules and the visit origin; every section reads it. Pure logic (state reducer, URL params, device capability, contact payload) lives in `src/lib/` and is unit-tested with Vitest; UI components get Testing Library tests for behavior and browser QA for looks. The 3D scene is a lazily imported react-three-fiber component that only mounts when the device qualifies, over a permanent SVG version of the same diagram.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind 3 (preflight off) + `globals.css`, framer-motion 12, three + @react-three/fiber + @react-three/drei (new), Vitest + Testing Library + jsdom (new, dev), Formspree.

**Spec:** [docs/superpowers/specs/2026-12-14-home-centro-control-design.md](../specs/2026-12-14-home-centro-control-design.md). Product context: [PRODUCT.md](../../../PRODUCT.md). Read both before any task.

## Global Constraints

- Spanish rioplatense with voseo and correct accents in all user-facing copy.
- Neutral voice centered on the visitor: imperatives like "Elegí", "Contá", "Escribí". Never "nosotros", never first person ("yo", "Contame", "Cómo trabajo").
- Anonymous site: no owner name or photo, no team implied.
- No real client names or logos, no figures, testimonials or invented cases. `stats`, `projects` and `modelCases` are removed.
- All mockup data is fictitious and generic. Every mockup shows "Ejemplo ilustrativo. Se diseña a medida de tu negocio."
- Colors carry fixed meaning: cyan `#38bdf8` = accent/system, muted red = problem/chaos, green = solved. Background around `#060a13` with a subtle technical grid. Old brand green `#007d5b` is not used.
- Logo wordmark "Nexo" + "LT", with "LT" in cyan.
- Typography: Archivo (variable, `wdth` axis) for display and body, JetBrains Mono for technical labels. No Inter, Geist or Manrope.
- Every animation respects `prefers-reduced-motion: reduce`.
- 3D loads only on desktops and capable devices; if 3D conflicts with fast loading on a common phone, speed wins.
- Formspree endpoint stays `https://formspree.io/f/mbdwbgag`. No analytics scripts, no cookies.
- Responsive at 1440, 1024, 768 and 390 px with no horizontal overflow; everything keyboard-operable with visible focus.
- Targets: Lighthouse mobile performance ≥ 85, accessibility ≥ 95, LCP < 2.5 s; the LCP element is the hero headline, not the canvas.

## Review Focus

- **Malformed `?problema=`** (unknown id, `Stock`, `stock%20`, empty): ignored or normalized, the page renders the default state, nothing crashes. Pinned in Task 2.
- **3D chunk fails to load, WebGL context is lost, or frames drop:** the hero falls back to the 2D diagram with no blank area and no layout jump. Pinned in Task 5.
- **Formspree unreachable** (`fetch` throws or non-2xx): error state shown, button re-enabled, typed text kept. Pinned in Task 9.
- **Visitor switches every module off, then picks another problem:** the empty state shows while zero modules are on; picking a problem restores its suggested modules. Pinned in Tasks 2 and 7.
- **SSR/hydration:** nothing reads `window`, the URL or device capability during render, so the server HTML matches the first client render. Pinned by the console check in Task 10.

---

### Task 0: Branch and commit the approved docs

**Files:**
- Modify: (git only)

- [ ] **Step 1: Create the branch**

Run: `git switch -c feat/home-centro-control`
Expected: `Switched to a new branch 'feat/home-centro-control'`

- [ ] **Step 2: Commit the docs by path**

```bash
git add -- README.md .gitignore PRODUCT.md docs/superpowers/specs/2026-12-14-home-centro-control-design.md docs/superpowers/plans/2026-12-14-home-centro-control.md
git commit -m "docs: product context, home redesign spec and plan" -- README.md .gitignore PRODUCT.md docs/superpowers/specs/2026-12-14-home-centro-control-design.md docs/superpowers/plans/2026-12-14-home-centro-control.md
```

Leave `prospecting/`, `tools/`, `docs/24-*.md` and `skills-lock.json` untracked: they are not part of this work.

---

### Task 1: Test harness and content catalogs

**Files:**
- Create: `vitest.config.ts`, `vitest.setup.ts`
- Create: `src/content/modules.ts`, `src/content/problems.ts`, `src/content/site.ts`
- Test: `src/content/content.test.ts`
- Modify: `package.json` (devDependencies, `"test": "vitest run"`)

**Interfaces:**
- Produces:
  - `type ModuleId = 'stock' | 'ventas' | 'caja' | 'clientes' | 'socios' | 'turnos' | 'ordenes' | 'expensas' | 'reclamos' | 'facturacion' | 'reportes' | 'whatsapp' | 'integraciones' | 'tienda'`
  - `type SystemModule = { id: ModuleId; label: string; metric: { label: string; value: string } }`
  - `modules: readonly SystemModule[]` (in the order above), `getModule(id: ModuleId): SystemModule`
  - `type ProblemId = 'stock' | 'planillas' | 'repetitivo' | 'online' | 'integraciones' | 'turnos' | 'consorcios'`
  - `type ChaosItem = { kind: 'message' | 'sheet' | 'note'; text: string }`
  - `type Problem = { id: ProblemId; phrase: string; solution: string; inputs: [string, string, string]; outputs: [string, string, string]; chaos: ChaosItem[]; events: string[]; modules: ModuleId[] }`
  - `problems: readonly Problem[]` (spec 7.1 order), `heroProblemIds: readonly ProblemId[]` = `['stock', 'planillas', 'repetitivo', 'online', 'turnos']`
  - `isProblemId(value: unknown): value is ProblemId`, `getProblem(id: ProblemId): Problem`
  - `site.ts`: `navItems: readonly { label: string; href: '#problemas' | '#a-medida' | '#proceso' | '#rubros' }[]`, `socialLinks` (same two URLs as today), `type Rubro = { id: string; label: string; problemId: ProblemId }`, `rubros: readonly Rubro[]`, `processSteps: readonly { title: string; text: string }[]` (4), `faqs: readonly [string, string][]`, `slogan = 'Si tiene solución, no es un problema.'`, `illustrativeNote = 'Ejemplo ilustrativo. Se diseña a medida de tu negocio.'`

- [ ] **Step 1: Install test tooling**

Run: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`
Expected: exit 0, packages in `devDependencies`.

Configure `vitest.config.ts` with the React plugin, `environment: 'jsdom'`, `setupFiles: ['./vitest.setup.ts']`, alias `@` → `./src`, `include: ['src/**/*.test.{ts,tsx}']`. `vitest.setup.ts` imports `@testing-library/jest-dom/vitest` and runs `cleanup` after each test. Add `"test": "vitest run"` to `package.json`. Tests import `describe/it/expect/vi` from `vitest` explicitly (no globals).

- [ ] **Step 2: Write the failing content test**

```ts
import { describe, it, expect } from 'vitest';
import { problems, heroProblemIds, isProblemId, getProblem } from './problems';
import { modules } from './modules';
import { rubros, navItems, processSteps } from './site';

describe('content catalogs', () => {
  it('has the seven spec problems in order', () => {
    expect(problems.map((p) => p.id)).toEqual(['stock', 'planillas', 'repetitivo', 'online', 'integraciones', 'turnos', 'consorcios']);
    expect(getProblem('stock').phrase).toBe('El stock nunca coincide');
    expect(getProblem('consorcios').phrase).toBe('Expensas y reclamos por todos lados');
  });
  it('every suggested module exists and every problem has 3 inputs, 3 outputs, chaos and events', () => {
    const ids = new Set(modules.map((m) => m.id));
    for (const p of problems) {
      expect(p.modules.length).toBeGreaterThan(0);
      p.modules.forEach((m) => expect(ids.has(m)).toBe(true));
      expect(p.chaos.length).toBeGreaterThanOrEqual(3);
      expect(p.events.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('consorcios and integraciones use their own modules', () => {
    expect(getProblem('consorcios').modules).toEqual(expect.arrayContaining(['expensas', 'reclamos']));
    expect(getProblem('integraciones').modules).toContain('integraciones');
  });
  it('hero ids and rubros point at real problems', () => {
    heroProblemIds.forEach((id) => expect(isProblemId(id)).toBe(true));
    rubros.forEach((r) => expect(isProblemId(r.problemId)).toBe(true));
    expect(rubros.map((r) => r.label)).toContain('Asociaciones y clubes');
  });
  it('isProblemId rejects unknown values', () => {
    expect(isProblemId('Stock')).toBe(false);
    expect(isProblemId('')).toBe(false);
    expect(isProblemId(undefined)).toBe(false);
  });
  it('navigation and process match the spec', () => {
    expect(navItems.map((n) => n.href)).toEqual(['#problemas', '#a-medida', '#proceso', '#rubros']);
    expect(processSteps.map((s) => s.title)).toEqual(['Diagnóstico', 'Diseño', 'Desarrollo', 'Acompañamiento']);
  });
});
```

- [ ] **Step 2b: Run it to verify it fails**

Run: `npm test`
Expected: FAIL, cannot resolve `./problems`.

- [ ] **Step 3: Write the three catalog files**

Copy for phrases and solutions comes verbatim from spec 7.1. Write inputs, outputs, chaos, events and module metrics as short, concrete, fictitious copy in the visitor's words (example for `stock`: inputs "Ventas por WhatsApp", "Planilla de stock", "Ventas de mostrador"; outputs "Stock al día", "Caja cerrada", "Reportes"; events "Venta registrada", "Stock −1", "Aviso por WhatsApp", "Caja actualizada"). Suggested modules: `stock` → stock, ventas, caja; `planillas` → clientes, ventas, whatsapp, reportes; `repetitivo` → whatsapp, reportes, facturacion; `online` → tienda, ventas, stock; `integraciones` → integraciones, ventas, stock; `turnos` → turnos, ordenes, clientes, whatsapp; `consorcios` → expensas, reclamos, whatsapp. Rubros: talleres → turnos, consorcios → consorcios, comercios → stock, servicios → repetitivo, distribución → planillas, asociaciones y clubes → planillas. FAQs: rewrite the current four in the neutral voice, with no prices or timelines.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS, 6 tests.

- [ ] **Step 5: Commit**

```bash
git add vitest.config.ts vitest.setup.ts package.json package-lock.json src/content
git commit -m "feat: typed content catalogs and test harness"
```

---

### Task 2: Shared state and entry params

**Files:**
- Create: `src/lib/url-params.ts`, `src/lib/problem-state.tsx`
- Test: `src/lib/url-params.test.ts`, `src/lib/problem-state.test.tsx`

**Interfaces:**
- Consumes: `ProblemId`, `ModuleId`, `getProblem`, `isProblemId` (Task 1).
- Produces:
  - `readEntryParams(search: string): { problemId: ProblemId | null; origin: string | null }`
  - `type ProblemState = { problemId: ProblemId; problemChosen: boolean; modules: ModuleId[]; modulesTouched: boolean; origin: string | null }`
  - `type ProblemAction = { type: 'init'; problemId: ProblemId | null; origin: string | null } | { type: 'selectProblem'; id: ProblemId } | { type: 'toggleModule'; id: ModuleId }`
  - `initialProblemState: ProblemState` (problemId `'stock'`, problemChosen false, modules = stock's suggested, modulesTouched false, origin null)
  - `problemReducer(state: ProblemState, action: ProblemAction): ProblemState`
  - `ProblemProvider({ children }: { children: ReactNode })` (client component; reads `window.location.search` once in an effect and dispatches `init`)
  - `useProblemState(): { state: ProblemState; selectProblem(id: ProblemId): void; toggleModule(id: ModuleId): void }`

- [ ] **Step 1: Write the failing tests**

```ts
// url-params.test.ts
it('reads a valid problem, case and space insensitive', () => {
  expect(readEntryParams('?problema=stock').problemId).toBe('stock');
  expect(readEntryParams('?problema=%20Stock%20').problemId).toBe('stock');
});
it('ignores unknown or empty problems', () => {
  expect(readEntryParams('?problema=otra-cosa').problemId).toBeNull();
  expect(readEntryParams('?problema=').problemId).toBeNull();
  expect(readEntryParams('').problemId).toBeNull();
});
it('origin prefers ?origen, then utm_source:utm_campaign, trimmed to 80 chars', () => {
  expect(readEntryParams('?origen=mail-talleres&utm_source=x').origin).toBe('mail-talleres');
  expect(readEntryParams('?utm_source=mail&utm_campaign=consorcios').origin).toBe('mail:consorcios');
  expect(readEntryParams('?utm_source=mail').origin).toBe('mail');
  expect(readEntryParams(`?origen=${'a'.repeat(200)}`).origin).toHaveLength(80);
  expect(readEntryParams('?x=1').origin).toBeNull();
});

// problem-state.test.tsx
it('selectProblem marks the problem as chosen and resets modules to its suggestions', () => {
  const touched = problemReducer(initialProblemState, { type: 'toggleModule', id: 'stock' });
  const next = problemReducer(touched, { type: 'selectProblem', id: 'turnos' });
  expect(next).toMatchObject({ problemId: 'turnos', problemChosen: true, modulesTouched: false });
  expect(next.modules).toEqual(getProblem('turnos').modules);
});
it('toggleModule can empty the list and marks it touched', () => {
  let s = initialProblemState;
  for (const id of s.modules) s = problemReducer(s, { type: 'toggleModule', id });
  expect(s.modules).toEqual([]);
  expect(s.modulesTouched).toBe(true);
});
it('init with a problem behaves like selectProblem and keeps origin; init without one only sets origin', () => {
  expect(problemReducer(initialProblemState, { type: 'init', problemId: 'consorcios', origin: 'mail' })).toMatchObject({ problemId: 'consorcios', problemChosen: true, origin: 'mail' });
  expect(problemReducer(initialProblemState, { type: 'init', problemId: null, origin: null })).toEqual(initialProblemState);
});
it('provider picks up ?problema from the URL after mount', async () => {
  window.history.replaceState(null, '', '/?problema=online');
  // render a probe inside <ProblemProvider> that prints state.problemId
  // expect it to show 'online' after the effect runs (findByText)
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `npm test -- src/lib`
Expected: FAIL, modules not found.

- [ ] **Step 3: Implement `readEntryParams`, `problemReducer`, `ProblemProvider` and `useProblemState`**

`readEntryParams` uses `URLSearchParams`, lowercases and trims `problema`, validates with `isProblemId`. The provider uses `useReducer(problemReducer, initialProblemState)` and dispatches `init` from a `useEffect` (never during render). `useProblemState` throws a clear error outside the provider.

- [ ] **Step 4: Run to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib
git commit -m "feat: shared problem state with URL entry params"
```

---

### Task 3: Visual system, shell and route cleanup

**Files:**
- Modify: `src/app/globals.css` (full replacement), `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `next.config.ts`, `.claude/launch.json`
- Create: `src/components/site/logo.tsx`, `src/components/site/site-header.tsx`, `src/components/site/site-footer.tsx`, `src/components/site/section-heading.tsx`
- Delete: `src/app/soluciones/`, `src/app/rubros/`, `src/app/integraciones/`, `src/app/implementacion/`, `src/app/proyectos/`, `src/app/components.tsx`, `src/app/data.ts`, `src/app/home-diagnostic.tsx`, `src/app/model-case-demo.tsx`, `src/app/model-case-tabs.tsx`, `src/app/solutions-bento.tsx`, `src/app/tubelight-site-nav.tsx`, and every file in `src/components/ui/` that has no remaining import after this task (keep `src/app/contact-form.tsx` and `src/components/form-1.tsx` until Task 9)
- Test: `src/redirects.test.ts`, `src/components/site/site-header.test.tsx`

**Interfaces:**
- Consumes: `navItems`, `socialLinks`, `slogan` (Task 1), `ProblemProvider` (Task 2).
- Produces:
  - CSS tokens on `:root`: `--bg`, `--surface`, `--surface-2`, `--line`, `--ink`, `--muted`, `--accent` (`#38bdf8`), `--accent-ink`, `--problem`, `--problem-ink`, `--solved`, `--solved-ink`, `--font-sans`, `--font-mono`, `--radius`; plus a `.tech-grid` background utility and the `.illustrative-note` style.
  - `SectionHeading({ id, eyebrow, title, intro }: { id: string; eyebrow: string; title: string; intro?: string })`
  - `Logo()` renders "Nexo" + `<span>`LT`</span>` in cyan.
  - `layout.tsx` wraps `{children}` in `<ProblemProvider>` and renders `SiteHeader` and `SiteFooter`.
  - `page.tsx` renders empty anchored placeholders, in this order: `#inicio`, `#problemas`, `#a-medida`, `#proceso`, `#rubros`, `#contacto` (later tasks fill them).

- [ ] **Step 1: Write the failing tests**

```ts
// redirects.test.ts
import nextConfig from '../next.config';
it('permanently redirects the removed pages', async () => {
  const r = await nextConfig.redirects!();
  const map = Object.fromEntries(r.map((x) => [x.source, [x.destination, x.permanent]]));
  expect(map).toEqual({
    '/soluciones': ['/#problemas', true],
    '/integraciones': ['/#problemas', true],
    '/rubros': ['/#rubros', true],
    '/implementacion': ['/#proceso', true],
    '/proyectos': ['/', true]
  });
});

// site-header.test.tsx
it('shows anchor navigation and the primary action', () => {
  // render <SiteHeader />
  // expect links named Problemas, A medida, Proceso, Rubros with the four hrefs
  // expect link 'Contá tu problema' with href '#contacto'
});
it('mobile menu button toggles aria-expanded', async () => {
  // click button named /menú/i → aria-expanded="true"; click again → "false"
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `npm test`
Expected: FAIL (`redirects` undefined, header module missing).

- [ ] **Step 3: Implement**

- `next.config.ts`: add `async redirects()` with exactly the five entries above.
- `layout.tsx`: load `Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-sans', display: 'swap' })` and `JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })`; drop Inter, Manrope and Geist; `lang="es-AR"`; update `metadata` title and description to the new positioning (the OG image comes in Task 10).
- `globals.css`: replace everything; dark tokens per Global Constraints; headings use Archivo at a wider `font-stretch` (about 112–125%); mono labels in small caps-like uppercase with tracking; focus ring `2px solid var(--accent)` with offset; `html { scroll-behavior: smooth }` only under `prefers-reduced-motion: no-preference`; check body text contrast is at least 4.5:1 on `--bg`.
- `tailwind.config.ts`: map colors to the new tokens; remove the old green accent.
- Header: sticky, translucent dark, nav from `navItems`, primary link "Contá tu problema" → `#contacto`, a mobile menu button below 768 px (client component, `aria-expanded`, closes on link click and Escape).
- Footer: logo, slogan, Instagram and LinkedIn (`target="_blank" rel="noopener noreferrer"`), link to `/contacto`. No figures.
- Delete the listed files; fix imports until `npx tsc --noEmit` is clean.
- `.claude/launch.json`: a `nexolt` configuration with `npm run dev` on port 3000.

- [ ] **Step 4: Verify**

Run: `npm test` → PASS. Run: `npm run build` → success, only `/`, `/contacto` and `/_not-found` among the routes. `/contacto` keeps the old form until Task 9: point its imports to `socialLinks` and `faqs` from `@/content/site`.

- [ ] **Step 5: Commit**

```bash
git add -A src next.config.ts tailwind.config.ts .claude/launch.json
git commit -m "feat: centro de control visual system, shell and redirects"
```

(Check `git status` first: `.claude/` is gitignored, so `launch.json` needs `git add -f` if it should be versioned; if not, leave it local.)

---

### Task 4: Hero with 2D flow diagram

**Files:**
- Create: `src/components/hero/flow-diagram-2d.tsx`, `src/components/hero/hero-section.tsx`
- Modify: `src/app/page.tsx` (render `HeroSection` in `#inicio`)
- Test: `src/components/hero/hero-section.test.tsx`

**Interfaces:**
- Consumes: `useProblemState`, `getProblem`, `heroProblemIds`, `problems` (Tasks 1 and 2).
- Produces:
  - `FlowDiagram2D({ problem, animated }: { problem: Problem; animated: boolean })`: SVG of 3 inputs (problem color) → core "Tu sistema a medida" (accent) → 3 outputs (solved color), with pulses moving along the paths when `animated`.
  - `HeroSection()`: headline (LCP element, rendered on the server), short intro, actions "Contá tu problema" (`#contacto`) and "Ver cómo se resuelve" (`#problemas`), chips for `heroProblemIds` as `button`s with `aria-pressed`, and a visual slot that renders `HeroVisual` (Task 5). Until Task 5 it renders `FlowDiagram2D` directly.

- [ ] **Step 1: Write the failing test**

```tsx
it('clicking a hero chip selects that problem and the diagram shows its inputs and outputs', async () => {
  // render <ProblemProvider><HeroSection /></ProblemProvider>
  // click button 'Turnos y órdenes de trabajo en papel'
  // expect it to have aria-pressed="true"
  // getProblem('turnos').inputs and .outputs each visible as text in the diagram
});
it('renders exactly the five hero chips', () => {
  // getAllByRole('button', { pressed: false or true }) inside the chip group → length 5
});
```

- [ ] **Step 2: Run to verify it fails** — Run: `npm test -- hero` → FAIL.

- [ ] **Step 3: Implement both components.** Pulses use SVG `animateMotion` or framer-motion. With reduced motion, the diagram is static (no pulses). Changing the problem crossfades the labels (about 250 ms, ease-out) without changing the SVG's size. The chip row wraps on 390 px.

- [ ] **Step 4: Verify** — `npm test` PASS. Run `npm run dev`, open `/`: the headline is visible without JS delays and the diagram updates on chip click at 1440 and 390 px.

- [ ] **Step 5: Commit** — `git add src && git commit -m "feat: hero with interactive 2D flow diagram"`

---

### Task 5: Capability gate and 3D scene

**Files:**
- Create: `src/lib/capability.ts`, `src/components/hero/hero-visual.tsx`, `src/components/hero/flow-scene-3d.tsx`
- Modify: `src/components/hero/hero-section.tsx` (use `HeroVisual`), `package.json`
- Test: `src/lib/capability.test.ts`, `src/components/hero/hero-visual.test.tsx`

**Interfaces:**
- Consumes: `Problem`, `FlowDiagram2D` (Task 4).
- Produces:
  - `type CapabilityEnv = { reducedMotion: boolean; saveData: boolean; webgl: boolean; deviceMemory?: number; cores?: number; viewportWidth: number; coarsePointer: boolean }`
  - `shouldUse3D(env: CapabilityEnv): boolean`
  - `readCapabilityEnv(): CapabilityEnv` (browser only; probes WebGL2 with a throwaway canvas)
  - `isSustainedDrop(frameTimesMs: number[], opts?: { minFps?: number; windowMs?: number }): boolean` (defaults `minFps: 30`, `windowMs: 2000`; true when the frames covering the last `windowMs` average below `minFps`)
  - `HeroVisual({ problem, loadScene? }: { problem: Problem; loadScene?: () => Promise<{ default: ComponentType<FlowSceneProps> }> })`
  - `type FlowSceneProps = { problem: Problem; onReady: () => void; onFallback: () => void }`; `flow-scene-3d.tsx` default-exports `FlowScene3D(props: FlowSceneProps)`

- [ ] **Step 1: Install** — `npm install three @react-three/fiber @react-three/drei` and `npm install -D @types/three`. Expected: exit 0. Confirm the installed `@react-three/fiber` major supports React 19 (v9+).

- [ ] **Step 2: Write the failing tests**

```ts
// capability.test.ts
const desktop = { reducedMotion: false, saveData: false, webgl: true, deviceMemory: 8, cores: 8, viewportWidth: 1440, coarsePointer: false };
it('desktop gets 3D', () => expect(shouldUse3D(desktop)).toBe(true));
it('reduced motion, save-data or no WebGL never get 3D', () => {
  expect(shouldUse3D({ ...desktop, reducedMotion: true })).toBe(false);
  expect(shouldUse3D({ ...desktop, saveData: true })).toBe(false);
  expect(shouldUse3D({ ...desktop, webgl: false })).toBe(false);
});
it('weak desktop (deviceMemory < 4) stays 2D', () => expect(shouldUse3D({ ...desktop, deviceMemory: 2 })).toBe(false));
it('common phone stays 2D; capable phone gets 3D; unknown phone stays 2D', () => {
  const phone = { ...desktop, viewportWidth: 390, coarsePointer: true };
  expect(shouldUse3D({ ...phone, deviceMemory: 4, cores: 8 })).toBe(false);
  expect(shouldUse3D({ ...phone, deviceMemory: 8, cores: 8 })).toBe(true);
  expect(shouldUse3D({ ...phone, deviceMemory: undefined, cores: undefined })).toBe(false);
});
it('detects a sustained frame drop', () => {
  expect(isSustainedDrop(Array(120).fill(16.7))).toBe(false);
  expect(isSustainedDrop(Array(60).fill(50))).toBe(true);
  expect(isSustainedDrop([50, 50])).toBe(false); // not enough data to cover the window
});

// hero-visual.test.tsx (mock readCapabilityEnv via vi.mock('@/lib/capability', ...))
it('keeps the 2D diagram when the device does not qualify and never calls loadScene', ...);
it('keeps the 2D diagram when loadScene rejects', ...);
it('hides the 2D diagram only after the scene calls onReady, and restores it on onFallback', ...);
```

- [ ] **Step 3: Run to verify they fail** — `npm test -- capability hero-visual` → FAIL.

- [ ] **Step 4: Implement**

- `shouldUse3D`: false if reduced motion, save-data or no WebGL. A desktop (width ≥ 1024 and not coarse) qualifies unless `deviceMemory < 4`. Anything else qualifies only with `deviceMemory >= 8` and `cores >= 8`.
- `HeroVisual`: always renders `FlowDiagram2D` first. After mount, wait for `requestIdleCallback` (fallback `setTimeout` 1200 ms) and check `shouldUse3D(readCapabilityEnv())`. If it qualifies, call `loadScene` (default: `() => import('./flow-scene-3d')`); on rejection stay 2D. The 3D layer sits absolutely over the same box at opacity 0; on `onReady` it fades to 1 (600 ms ease-out) and the 2D layer fades out. On `onFallback` it unmounts the 3D layer and shows the 2D one. The box has fixed dimensions so nothing shifts.
- `FlowScene3D`: an r3f `Canvas` (`dpr={[1, 1.75]}`, `gl={{ antialias: true, powerPreference: 'high-performance' }}`). It draws a perspective grid plane fading with distance (accent lines), 3 input nodes left (problem color), a core node "Tu sistema a medida" (accent, emissive), 3 output nodes right (solved color), and curved paths with pulses traveling input → core → output. Labels use drei `Html` with the problem's inputs and outputs. Changing the problem animates nodes out and in. A subtle camera parallax follows the pointer (lerp, max about 0.25 rad), only for fine pointers. Pause via `frameloop="never"` when an `IntersectionObserver` reports the canvas off screen or `document.hidden`. Record frame times for the first 4 s and call `onFallback` if `isSustainedDrop`. Call `onFallback` on `webglcontextlost`. Call `onReady` after the first rendered frame.

- [ ] **Step 5: Verify** — `npm test` PASS. In the browser at 1440 px: the 3D scene fades in over the 2D one with no layout jump, follows chip changes and pauses when scrolled away (the Performance panel shows no frames). With `prefers-reduced-motion` emulated, or at 390 px with touch emulation: 2D only, and no `three` chunk in the Network panel.

- [ ] **Step 6: Commit** — `git add src package.json package-lock.json && git commit -m "feat: gated 3D hero scene with 2D fallback"`

---

### Task 6: Section 02 · problem simulator

**Files:**
- Create: `src/components/problems/problem-picker.tsx`, `src/components/problems/system-mockup.tsx`, `src/components/problems/problems-section.tsx`
- Modify: `src/app/page.tsx` (render in `#problemas`)
- Test: `src/components/problems/problems-section.test.tsx`

**Interfaces:**
- Consumes: `useProblemState`, `problems`, `getProblem`, `illustrativeNote`, `SectionHeading`.
- Produces:
  - `ProblemPicker({ value, onChange }: { value: ProblemId; onChange: (id: ProblemId) => void })`: `role="radiogroup"` with `aria-label="¿Qué te pasa hoy?"`, items `role="radio"` with `aria-checked`, roving `tabIndex`, arrow keys plus Home/End move and select. Vertical list ≥ 1024 px, horizontal scroller below.
  - `type MockupMode = 'antes' | 'con-sistema'`
  - `SystemMockup({ problem, mode, onModeChange }: { problem: Problem; mode: MockupMode; onModeChange: (m: MockupMode) => void })`: the switch is a two-option toggle ("Antes" / "Con sistema") with `aria-pressed`. "Antes" shows `problem.chaos`; "Con sistema" plays `problem.events` in order and shows the problem's modules in the sidebar. It always shows `illustrativeNote`. Below 768 px it renders in a phone frame.
  - `ProblemsSection()`: autoplay once when ≥ 40% visible: start on "antes", switch to "con-sistema" after 2500 ms unless the visitor already touched the toggle or the picker. Reduced motion starts on "con-sistema" with all events visible at once. The CTA "Me pasa esto" calls `selectProblem(current)` and links to `#contacto`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('arrow keys move selection through the radiogroup and update shared state', async () => {
  // focus checked radio ('El stock nunca coincide'), press ArrowDown
  // expect 'Todo vive en planillas y WhatsApp' aria-checked="true" and focused
  // press End → 'Expensas y reclamos por todos lados' checked
});
it('the toggle switches between chaos and system views', async () => {
  // click 'Antes' → a chaos text of the current problem visible
  // click 'Con sistema' → first event text visible
});
it('always shows the illustrative note', () => { /* getByText(illustrativeNote) */ });
it('"Me pasa esto" points to #contacto and marks the problem as chosen', async () => {
  // link has href '#contacto'; after click, a probe reading useProblemState shows problemChosen true
});
```

- [ ] **Step 2: Run to verify they fail** — `npm test -- problems` → FAIL.

- [ ] **Step 3: Implement.** Use framer-motion `AnimatePresence` for the mode swap (ease-out, 200–300 ms, interruptible). Events stagger about 600–900 ms apart and stop once all have played. Use `IntersectionObserver` for the autoplay. Nothing reads `window` during render.

- [ ] **Step 4: Verify** — `npm test` PASS. In the browser: autoplay happens once, keyboard selection works, and there is no horizontal overflow at 390 px (the scroller scrolls inside its own box).

- [ ] **Step 5: Commit** — `git add src && git commit -m "feat: problem simulator with before and after mockup"`

---

### Task 7: Section 03 · "Armalo a tu manera"

**Files:**
- Create: `src/components/custom/module-toggles.tsx`, `src/components/custom/assembled-mockup.tsx`, `src/components/custom/custom-builder-section.tsx`
- Modify: `src/app/page.tsx` (render in `#a-medida`)
- Test: `src/components/custom/custom-builder-section.test.tsx`

**Interfaces:**
- Consumes: `useProblemState`, `modules`, `getModule`, `illustrativeNote`.
- Produces:
  - `ModuleToggles({ active, onToggle }: { active: ModuleId[]; onToggle: (id: ModuleId) => void })`: one `button` per module with `aria-pressed`.
  - `AssembledMockup({ moduleIds }: { moduleIds: ModuleId[] })`: a sidebar with the labels of the active modules (in catalog order) and a tile per module showing its `metric`. With an empty list it shows the empty state "Prendé un módulo para ver cómo se arma tu sistema."
  - `CustomBuilderSection()`: wires both to shared state and closes with "Esto es un ejemplo. El tuyo se diseña con vos." plus a link to `#contacto`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('starts with the current problem suggested modules pressed', () => {
  // initial problem stock → Stock, Ventas, Caja pressed; Turnos not pressed
});
it('toggling a module adds or removes it from the mockup', async () => {
  // click 'Turnos' → mockup sidebar shows 'Turnos'; click again → gone
});
it('shows the empty state when every module is off', async () => {
  // turn off all pressed modules → getByText('Prendé un módulo para ver cómo se arma tu sistema.')
});
it('selecting another problem elsewhere resets to its suggestions', async () => {
  // with a probe button calling selectProblem('consorcios') → Expensas and Reclamos pressed
});
```

- [ ] **Step 2: Run to verify they fail** — `npm test -- custom` → FAIL.
- [ ] **Step 3: Implement.** Tiles enter and leave with layout animation (framer-motion `layout`, short and interruptible). With reduced motion there is no layout animation.
- [ ] **Step 4: Verify** — `npm test` PASS. In the browser: rapid toggling does not jump or stall, and the grid reflows cleanly at 390 px.
- [ ] **Step 5: Commit** — `git add src && git commit -m "feat: module builder section"`

---

### Task 8: Sections 04 and 05 · process and rubros

**Files:**
- Create: `src/components/process/process-section.tsx`, `src/components/rubros/rubros-section.tsx`
- Modify: `src/app/page.tsx` (render in `#proceso` and `#rubros`)
- Test: `src/components/rubros/rubros-section.test.tsx`

**Interfaces:**
- Consumes: `processSteps`, `faqs`, `rubros`, `useProblemState`, `SectionHeading`.
- Produces:
  - `ProcessSection()`: heading "Cómo es el proceso", the 4 steps lighting up in sequence as they enter the viewport (no scroll pinning; all lit under reduced motion), and the FAQs below as `<details>`.
  - `RubrosSection()`: heading "Pensado para tu rubro", one link per rubro with `href="#problemas"` whose click calls `selectProblem(rubro.problemId)`, and the closing line "¿Tu rubro no está? Escribí igual." linking to `#contacto`.

- [ ] **Step 1: Write the failing test**

```tsx
it('clicking a rubro selects its problem and points to #problemas', async () => {
  // click 'Consorcios' → href '#problemas'; probe shows problemId 'consorcios' and problemChosen true
});
it('lists asociaciones y clubes without mentioning CannaERP', () => {
  // getByText('Asociaciones y clubes'); queryByText(/canna/i) null
});
```

- [ ] **Step 2: Run to verify it fails** — `npm test -- rubros` → FAIL.
- [ ] **Step 3: Implement both sections.**
- [ ] **Step 4: Verify** — `npm test` PASS; in the browser, clicking a rubro lands on `#problemas` with that problem selected.
- [ ] **Step 5: Commit** — `git add src && git commit -m "feat: process and rubros sections"`

---

### Task 9: Contact section, form and `/contacto`

**Files:**
- Create: `src/lib/contact.ts`, `src/components/contact/contact-form.tsx`, `src/components/contact/contact-section.tsx`
- Modify: `src/app/contacto/page.tsx` (rewrite), `src/app/page.tsx` (render in `#contacto`)
- Delete: `src/app/contact-form.tsx`, `src/components/form-1.tsx`
- Test: `src/lib/contact.test.ts`, `src/components/contact/contact-form.test.tsx`

**Interfaces:**
- Consumes: `useProblemState`, `problems`, `getProblem`, `getModule`, `socialLinks`.
- Produces:
  - `type ContactFields = { nombre: string; email: string; problema: ProblemId | 'otro' | ''; mensaje: string }`
  - `type ContactValidation = { ok: true } | { ok: false; field: 'nombre' | 'email' | 'mensaje'; message: string }`
  - `validateContact(fields: ContactFields): ContactValidation`. Rules: nombre trimmed ≥ 2 → "Ingresá un nombre válido."; email `^[^\s@]+@[^\s@]+\.[^\s@]+$` → "Ingresá un email válido."; mensaje trimmed ≥ 10 → "Contá un poco más sobre tu consulta." `problema` is optional.
  - `buildContactPayload(fields: ContactFields, ctx: { modules: ModuleId[] | null; origin: string | null; gotcha: string }): Record<string, string>` → `{ nombre, email, mensaje, problema, modulos, origen, _gotcha }`. `problema` is the problem phrase, `'Otro'`, or `''`; `modulos` is module labels joined with `', '`, or `''` when `ctx.modules` is null; `origen` is `ctx.origin ?? ''`.
  - `ContactForm()`: fields Nombre, Email, "¿Qué te pasa?" (select: problem phrases + "Otro"), Mensaje, plus a hidden honeypot `_gotcha`. It prefills `problema` from shared state only when `problemChosen`, and keeps it in sync when the visitor picks another problem before typing in the select. States: idle / enviando / error / enviado, with `role="status" aria-live="polite"`.
  - `ContactSection()`: heading, short text in the neutral voice, `ContactForm`, and the social links. The `/contacto` page renders `ContactSection` with its own `metadata` (it lives under the layout's `ProblemProvider`, so `?problema=` works there too).

- [ ] **Step 1: Write the failing tests**

```ts
// contact.test.ts
it('validates name, email and message with the spec messages', () => {
  const ok = { nombre: 'Ana', email: 'ana@mail.com', problema: '', mensaje: 'Necesito ordenar el stock' } as const;
  expect(validateContact(ok)).toEqual({ ok: true });
  expect(validateContact({ ...ok, nombre: ' A ' })).toEqual({ ok: false, field: 'nombre', message: 'Ingresá un nombre válido.' });
  expect(validateContact({ ...ok, email: 'ana@mail' })).toMatchObject({ field: 'email' });
  expect(validateContact({ ...ok, mensaje: 'corto' })).toMatchObject({ field: 'mensaje' });
});
it('builds the Formspree payload with problem phrase, module labels and origin', () => {
  const p = buildContactPayload({ nombre: 'Ana', email: 'ana@mail.com', problema: 'stock', mensaje: 'Hola, necesito ayuda' }, { modules: ['stock', 'caja'], origin: 'mail:talleres', gotcha: '' });
  expect(p).toMatchObject({ problema: 'El stock nunca coincide', modulos: 'Stock, Caja', origen: 'mail:talleres' });
  expect(buildContactPayload({ nombre: 'Ana', email: 'a@b.co', problema: 'otro', mensaje: 'xxxxxxxxxxxx' }, { modules: null, origin: null, gotcha: '' })).toMatchObject({ problema: 'Otro', modulos: '', origen: '' });
});

// contact-form.test.tsx (mock global fetch with vi.fn)
it('prefills the problem only after the visitor chose one', ...);
it('sends JSON to the Formspree endpoint and shows the success state', ...);
it('shows the error state, re-enables the button and keeps the text when fetch rejects', ...);
it('shows the error state on a non-2xx response', ...);
it('does not send when the honeypot is filled', ...);
```

- [ ] **Step 2: Run to verify they fail** — `npm test -- contact` → FAIL.
- [ ] **Step 3: Implement.** Wrap `fetch` in `try/catch`; the current code lacks it. Copy: success "Consulta recibida. La respuesta llega a tu email."; error "No se pudo enviar la consulta. Probá de nuevo en unos segundos."; button "Enviar consulta" / "Enviando…".
- [ ] **Step 4: Verify** — `npm test` PASS. In the browser: submit empty, invalid and valid (with the network offline in DevTools for the error path). Do not submit real test messages to Formspree more than once; check that one succeeds.
- [ ] **Step 5: Commit** — `git add -A src && git commit -m "feat: contact form with problem prefill and visit context"`

---

### Task 10: Social image, docs and full QA

**Files:**
- Create: `src/app/opengraph-image.tsx`, `docs/25-reporte-home-centro-control.md`
- Modify: `src/app/layout.tsx` (metadata without the old OG jpg), `README.md` (stack, structure, routes, tests, new dependencies, `npm test`)

**Interfaces:**
- Consumes: everything above.
- Produces: `opengraph-image.tsx` uses `next/og` `ImageResponse` at 1200×630: dark grid, logo with cyan "LT", headline, and the slogan.

- [ ] **Step 1: Implement the OG image and update metadata/README.**
- [ ] **Step 2: Automated checks**

Run: `npm test` → all PASS.
Run: `npx tsc --noEmit` → no errors.
Run: `npm run build` → success.
Run: `npm audit --audit-level=moderate` → 0 vulnerabilities (or each documented in the report).
Run: `.claude/skills/impeccable/scripts/impeccable detect src/` → no unresolved findings.

- [ ] **Step 3: Browser QA** (`npm run dev`, or better `npm run build && npm run start`)

At 1440, 1024, 768 and 390 px:
- No horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`).
- No console errors or hydration warnings.
- Every section works with the keyboard alone.
- `/soluciones`, `/integraciones`, `/rubros`, `/implementacion` and `/proyectos` redirect.
- `/?problema=turnos#problemas` lands with "Turnos y órdenes de trabajo en papel" selected.
- `/?problema=STOCK%20` selects stock.
- `/?problema=xyz` loads the default state.
- 3D appears at 1440 px; reduced motion and 390 px with touch show 2D and do not request the three chunk.
- Forcing a WebGL context loss (`WEBGL_lose_context`) falls back to 2D.

- [ ] **Step 4: Performance and accessibility**

Run Lighthouse in mobile mode against the production build. Targets: performance ≥ 85, accessibility ≥ 95, LCP < 2.5 s with the hero headline as the LCP element. If performance misses because 3D loads on the emulated device, tighten `shouldUse3D` for coarse pointers before anything else.

- [ ] **Step 5: Design and motion review**

Run `/impeccable audit` and `/impeccable critique` on the home and fix P0–P1 findings. Run the `review-animations` skill on the hero, simulator and builder, and fix what it flags.

- [ ] **Step 6: Report and commit**

Write `docs/25-reporte-home-centro-control.md` in the AGENTS.md format: files, what was implemented, how to test, risks/pending, next step. Pending items to list: rubro pages, WhatsApp, matching Instagram and mail colors, and the future section of companies with permission.

```bash
git add -A src README.md docs/25-reporte-home-centro-control.md
git commit -m "feat: social image, docs and QA for centro de control home"
```
