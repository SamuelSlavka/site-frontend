# Bootstrap → spartan-ng Migration Plan

Goal: remove Bootstrap, ng-bootstrap, ngx-bootstrap, ngx-toastr and Font Awesome; use spartan-ng (brain + helm) on Tailwind v4. Convert the app to standalone components on the way.

Branch: `spartan-migration`, one commit per phase, merged as a single PR.

Out of scope:
- Redesign. The site should look roughly like it does now. Match colors, radius and layout, but don't chase pixel parity; design changes come later as small, separate PRs.
- Playwright / screenshot tests.

## Status

| Phase | State |
|---|---|
| 0. Setup (Tailwind, spartan, theme) | Done (`5bc8fec`) |
| 1. Standalone migration | Done (`2c68116`) |
| 2. Generate helm components | Done (`3416b47`) |
| 3. Interactive components (modal, dropdown, collapse, tooltip) | Done (`a1ad322`) |
| 4. Toasts (ngx-toastr → sonner) | Done (`dd595ab`) |
| 5. Icons (Font Awesome → ng-icons/lucide) | Done, folded into phases 3 and 4 |
| 6. Class rewrite, area by area | Done (`cdd86e6`) |
| 7. Remove Bootstrap, enable preflight | Done (`67daa34`) |
| 8. Verification | Done, except the logged-in flows (see below) |

### Outcome (2026-11-28)

- spartan-ng 1.11.0 (brain + helm in `src/app/ui/`), Tailwind 4, `@ng-icons` 33.x (34+ needs Angular 22).
- Initial bundle 1.52 MB → 1.24 MB; global CSS 234 kB → 72 kB (prod build).
- Build, `lint`, `lint:html` and all 40 unit tests pass.
- Checked in a headless browser with a mocked API: dashboard (desktop + mobile), wiki list, article page, privacy, not-found;
  the create/edit-article and delete-confirmation dialogs, checkboxes, tooltip, Escape-to-close and section collapse.
- Not checked: anything that needs a real Keycloak login (login dropdown, admin page, smart-home charts, toasts after
  saving).
- `src/app/ui/` is excluded from ESLint; htmlhint's `id-class-value` rule is off because it rejects Tailwind classes.

## Current usage

| Library | What it does | Where |
|---|---|---|
| `bootstrap` 5.3.0-alpha3 (SCSS) | Theme, reboot, grid, utilities, `btn`, `form-check`, `modal-*`, `dropdown-*` classes | `src/styles.scss`, `src/styles/_variables.scss`, most templates |
| `ngx-bootstrap` | `BsModalService`/`BsModalRef`, `BsDropdownModule`, `CollapseModule`, `TooltipModule` | modals below, `login`, `section`, `core`/`shared`/`wiki` modules |
| `@ng-bootstrap/ng-bootstrap` | `ngbTooltip` only, plus `NgbModule` in core | `nav`, `article-form`, `core.module.ts` |
| `@popperjs/core` | Peer dependency of the above | none directly |
| `ngx-toastr` | Toasts | `admin.component.ts`, `scheduled.state.ts`, `measurements.state.ts`, `section.state.ts`, `article.state.ts`, `shared.module.ts`, `toastr.css` in `angular.json` |
| `@fortawesome/*` | Icons: `faAngleDown`, `faAngleUp`, `faCircleQuestion`, `faPen`, `faPlus`, `faTrashCan` | 5 files |

Modals:
- Dialog components: `confirmation-modal`, `input-modal`, `login-prompt`, `article-form`, `section-form`
- Opened from: `section.component.ts`, `wiki-page.component.ts`, `article-list.component.ts`

Most-used Bootstrap classes: `m-0`/`p-0` (40 each), `row` (31), `btn` (28), `rounded`, `d-flex`, `col-auto`, `btn-primary`, `mt-3`, `w-100`, `text-muted`, `bg-dark`, `h5`.

## Phase 0: Setup

1. Check the peer ranges of `@spartan-ng/brain` / `@spartan-ng/cli` against Angular 21.2. If they don't fit yet, stop and decide: pin a version, or wait.
2. Install Tailwind v4:
   - Packages: `tailwindcss @tailwindcss/postcss postcss`.
   - Add `.postcssrc.json` with the `@tailwindcss/postcss` plugin.
   - Add a `src/tailwind.css` entry (`@import "tailwindcss"`) and register it in `angular.json` `styles` before `styles.scss`.
3. **Disable preflight** while Bootstrap is still loaded: import only `tailwindcss/theme` and `tailwindcss/utilities`, not the base layer. This avoids reboot vs preflight conflicts.
4. Set the breakpoints to Bootstrap's values so responsive classes behave the same: `sm 576px`, `md 768px`, `lg 992px`, `xl 1200px`, `2xl 1400px`.
5. Install `@spartan-ng/brain` and `@spartan-ng/cli`, then run `ng g @spartan-ng/cli:ui-theme`.
6. Map the existing palette onto spartan's CSS variables and always use the dark theme (`class="dark"` on `<html>`):

   | Spartan variable | Bootstrap source |
   |---|---|
   | `--background` | `$body-bg` (#1c1b22) |
   | `--card` | `$dark` (#271b2c) |
   | `--primary` | `$primary` (#ccccf0) |
   | `--secondary` | `$secondary` (#a1a6f5) |
   | `--destructive` | `$danger` (#e63946) |
   | `--radius` | `$border-radius` (1rem) |

   Add `success`/`info`/`warning` as extra theme colors. Approximate foreground colors are fine.
7. Configure stylelint for Tailwind at-rules (`@theme`, `@apply`, `@custom-variant`, …).

## Phase 1: Standalone migration

Do this before the component swap so the new imports go straight into each component's `imports`.

1. Run `ng g @angular/core:standalone` in its three modes, in order: convert declarations → remove unnecessary NgModules → bootstrap with standalone APIs.
2. Clean up by hand:
   - Bootstrap in `main.ts` with `bootstrapApplication` + `app.config.ts`.
   - Move providers into `app.config.ts`: NGXS `provideStore`, keycloak, ngx-translate, `provideHttpClient(withInterceptors…)`, markdown, echarts.
   - Convert the feature routing modules (`admin`, `dashboard`, `privacy`, `smart-home`, `wiki`) to `routes.ts` files loaded with `loadChildren: () => import(...).then(m => m.routes)`.
   - Delete `core.module.ts`, `shared.module.ts` and the feature modules once they're empty.
3. Turn the ESLint `prefer-standalone` rule back on.
4. Update the specs: replace `imports: [SomeModule]` / `declarations` with standalone `imports`. Keep `src/test-providers.ts` free of app imports.
5. Commit with the build, lint and tests green, still on Bootstrap.

## Phase 2: Generate helm components

Generate into `src/app/ui/` with `ng g @spartan-ng/cli:ui`, and add `@spartan-ng/helm/*` path aliases in `tsconfig.json`.

Needed:
- `button`
- `dialog` (+ `alert-dialog` for the confirmation modal)
- `dropdown-menu`
- `collapsible`
- `tooltip`
- `input`, `textarea`, `label`, `checkbox`, `radio-group` (the `form-check` usages in `article-form`)
- `card`
- `separator`
- `sonner`
- `icon`

## Phase 3: Interactive components

1. **Modals**
   - Add `shared/services/modal.service.ts`, a thin wrapper around spartan's `HlmDialogService`: `open<T, R>(component, context?, options?) → Observable<R | undefined>`.
   - Callers (`section`, `wiki-page`, `article-list`):
     - Replace `modalService.show(...)` + `bsModalRef.content.onClose.subscribe` with `modal.open(...).subscribe`.
     - Replace `initialState` with the dialog `context`.
     - Map `class: 'modal-lg'` / `'modal-dialog-centered'` to `contentClass`. Spartan dialogs are centered by default.
   - Dialog components:
     - Drop `BsModalRef` and the `onClose` subjects.
     - Use `injectBrnDialogContext()` for inputs and `inject(BrnDialogRef).close(result)` for output.
     - Replace the `modal-header`/`modal-body` markup with `hlm-dialog-header`, `hlmDialogTitle` and the content wrapper.
     - `confirmation-modal` → alert-dialog styling.
2. **Dropdown** (`login`): use `[brnMenuTriggerFor]` + `hlm-dropdown-menu` + `hlmDropdownMenuItem`. Check the `article-list` `dropdown(event)` handler and convert it too.
3. **Collapse** (`section`): use `brn-collapsible` / `brnCollapsibleTrigger` / `brn-collapsible-content`, bound to the existing `isCollapsed` state. Animation is optional.
4. **Tooltips**: switch `ngbTooltip` (in `nav`, `article-form`) and any ngx-bootstrap `tooltip=` usages to `hlmTooltip`.
5. Remove all `ngx-bootstrap` / `@ng-bootstrap` imports. Run `grep -r "bootstrap" src/app` and it should only show class names.

## Phase 4: Toasts (ngx-toastr → sonner)

1. Add `<hlm-toaster />` to `app.component.html` (dark theme, top-right like now).
2. Replace `ToastrService` in `admin.component.ts` and the four NGXS states with `toast` from `ngx-sonner`:
   - `toastr.success(msg)` → `toast.success(msg)`
   - `toastr.error(msg)` → `toast.error(msg)`
   - For the states, put this behind a small `NotificationService` so they don't import a UI lib directly and specs can mock it.
3. Remove `ToastrModule`, `provideToastr`, `node_modules/ngx-toastr/toastr.css` in `angular.json`, and the package. This also removes the Angular 22 blocker noted in `ANGULAR_UPGRADE_PLAN.md`.

## Phase 5: Icons (Font Awesome → ng-icons / lucide)

1. Install `@ng-icons/core @ng-icons/lucide` and use `hlm-icon` / `ng-icon` with `provideIcons`.
2. Mapping:

   | Font Awesome | lucide |
   |---|---|
   | `faAngleDown` | `lucideChevronDown` |
   | `faAngleUp` | `lucideChevronUp` |
   | `faCircleQuestion` | `lucideCircleHelp` |
   | `faPen` | `lucidePencil` |
   | `faPlus` | `lucidePlus` |
   | `faTrashCan` | `lucideTrash2` |

3. Replace `<fa-icon [icon]="...">` in the 5 files, then remove the `@fortawesome/*` packages and `FontAwesomeModule`.

## Phase 6: Class rewrite, area by area

Order: shared (nav, login, base-page, action-item, placeholder, not-found, access-denied, login-prompt) → wiki → dashboard → admin → smart-home → privacy → `app.component`.

Mapping cheat-sheet (Bootstrap → Tailwind):

- **Spacing scale differs**:

  | Bootstrap | Tailwind | Size |
  |---|---|---|
  | `0` | `0` | 0 |
  | `1` | `1` | 0.25rem |
  | `2` | `2` | 0.5rem |
  | `3` | `4` | 1rem |
  | `4` | `6` | 1.5rem |
  | `5` | `12` | 3rem |

  Applies to `m-*`, `p-*`, `mt-*`, `mx-*`, `ms-*`/`me-*` (logical names are the same in Tailwind v4), `gap-*`.
- `d-flex` → `flex`, `d-inline-block` → `inline-block`, `d-none` → `hidden`, `flex-column` → `flex-col`, `flex-row-reverse` → `flex-row-reverse`, `align-items-center` → `items-center`, `justify-content-*` → `justify-*`.
- `row` → `flex flex-wrap` (drop Bootstrap gutters; most rows already use `m-0`/`p-0`). `col` → `flex-1`, `col-auto` → `w-auto shrink-0`, `col-12` → `w-full`, `col-sm-6` → `sm:w-1/2`. Use `grid grid-cols-*` where it is simpler.
- `w-100`/`h-100` → `w-full`/`h-full`, `rounded` → `rounded-md`, `fw-bold` → `font-bold`, `text-muted` → `text-muted-foreground`, `bg-dark` → `bg-card`, `text-break` → `break-words`, `position-relative` → `relative`.
- `h3`/`h5` used as classes → `text-2xl font-medium` / `text-lg font-medium`.
- `btn btn-primary` → `hlmBtn`, `btn btn-outline-primary` → `hlmBtn variant="outline"`, `btn-close` → `hlmBtn variant="ghost" size="icon"`.
- `form-check*` → `hlm-checkbox` / `hlm-radio-group` + `hlmLabel`. `form-control` / `input` → `hlmInput`.
- Custom helpers (`pointer`, `h-fit`, `h-sm-100`, `dash-widget`, `sub-header`, `toggle-icon`): `pointer` → `cursor-pointer`, `h-fit` → `h-fit`, `h-sm-100` → `sm:h-full`. Keep the rest as component SCSS and drop any `$bootstrap` variables they reference.

Check each area in the browser (`yarn start`) before moving on. Close enough is fine.

## Phase 7: Remove Bootstrap

1. Remove the `@use 'bootstrap/scss/bootstrap'` block from `styles.scss`. Trim `_variables.scss` to whatever component SCSS still needs, or delete it in favor of CSS variables.
2. Remove the packages: `bootstrap`, `ngx-bootstrap`, `@ng-bootstrap/ng-bootstrap`, `@popperjs/core`. Run `@angular/localize` cleanup only if it was there just for ng-bootstrap; check before removing.
3. Turn preflight on (switch to the full `@import "tailwindcss"`). Fix the fallout: headings, lists, button and link resets, `prism` and markdown content. Add `@tailwindcss/typography` `prose` for rendered wiki markdown if needed.
4. `grep -rE "\b(row|col-|btn|d-flex|modal-|dropdown-|form-check|text-muted|bg-dark)\b" src` should return nothing.

## Phase 8: Verification

- `yarn build:prod`: no warnings, and the bundle size is compared with the current build in the PR description.
- `yarn lint`, `yarn lint:html`, `yarn test`: all green. No specs deleted without a reason.
- Manual pass, logged in and logged out:
  - nav + login dropdown
  - wiki list: create/edit/delete article modals, tooltips
  - article page: section collapse, section form, revisions, confirm delete
  - dashboard widgets
  - admin: toasts on create/delete
  - smart-home
  - privacy
  - not-found / access-denied
- Check mobile width (< 576px) for the nav and dashboard.

## Risks / notes

- spartan-ng is still pre-1.0 and helm components are copied into the repo. Pin the `@spartan-ng/brain` version; upgrading later means regenerating or diffing `src/app/ui/`.
- ngx-markdown output and prism themes rely on browser defaults that preflight resets. Expect some fixes in Phase 7.
- Standalone migration and NGXS: make sure `provideStore([...states])` + `withNgxsReduxDevtoolsPlugin` etc. match what the current `NgxsModule.forRoot` options do.
