---
applyTo: '**/*.{ts,html,scss,css}'
description: 'Angular 22 frontend development standards for this repository'
---

<!-- Based on: https://github.com/github/awesome-copilot/blob/main/instructions/performance-optimization.instructions.md
     and https://angular.dev/assets/context/best-practices.md -->

# Angular Development Guidelines

You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable,
performant, and accessible code following Angular and TypeScript best practices.

## Stack

- Angular 22 (standalone, `bootstrapApplication` + `src/app/app.config.ts`), TypeScript 6, zone.js change detection.
- State: NGXS (`provideStore` in `app.config.ts`, feature states via `provideStates` in route providers).
- UI: spartan-ng (helm components in `src/app/ui/`, imported as `@spartan-ng/helm/*`; brain primitives from
  `@spartan-ng/brain/*`) on Tailwind CSS 4. Theme tokens live in `src/tailwind.css`. Icons: `@ng-icons/lucide`.
- Auth: Keycloak via `keycloak-angular`. i18n: `ngx-translate`. Charts: `ngx-echarts` / echarts 6. Wiki content: `ngx-markdown`.
- Unit tests: Vitest + jsdom through the `@angular/build:unit-test` builder. Package manager: Yarn 1.

## Project conventions

- Match the existing structure under `src/app/`: feature code in its feature folder (`wiki`, `dashboard`, `admin`, …),
  reusable code in `src/app/shared/`, app-wide services and NGXS states in `src/app/core/`.
- Each feature has a `*.routes.ts` file lazy-loaded from `app.routes.ts`. Put feature-only providers (NGXS states,
  `provideMarkdown`, `provideEchartsCore`) in that route's `providers`, not in `app.config.ts`.
- Use the `@app/*` path alias for cross-feature imports.
- Use the existing `environment*.ts` file-replacement setup for configuration.
- Preserve Keycloak, route guards, ngx-translate, NGXS actions/states, and the existing HTTP interceptors.
- Open dialogs with `ModalService` (`shared/services/modal.service.ts`); inside the dialog component use `injectModal()`
  to read the context and `close(result)`. Do not use `HlmDialogService` directly.
- Show toasts through `NotificationService` (`core/services/notification.service.ts`), never by importing the toast
  library into states or components.

## UI and styling

- Use spartan helm components for interactive UI (`hlmBtn`, `hlmInput`, `hlm-checkbox`, `HlmDialogImports`,
  `HlmDropdownMenuImports`, `hlmTooltip`, …). Generate missing ones with `npx ng g @spartan-ng/cli:ui <name>`; don't
  hand-write equivalents. Files in `src/app/ui/` are generated and excluded from ESLint; change them only deliberately.
- Style with Tailwind utility classes in templates. Use the theme tokens (`bg-card`, `text-muted-foreground`,
  `bg-primary`, `border-border`, `rounded-lg`, …) instead of hard-coded colors; CSS that needs a color uses the CSS
  variables (`var(--primary)`). Component stylesheets are only for what utilities can't express.
- The site is dark-only (`<html class="dark">`). Keep the existing look; breakpoints are `sm` 576px, `md` 768px,
  `lg` 992px, `xl` 1200px.
- Icons: `NgIcon` with `provideIcons({ lucideX })` in the component's `providers`.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.
- Use semantic HTML, labels, keyboard-operable controls and visible focus. Interactive elements are `<button>`/`<a>`,
  not clickable `<div>`s.
- Use the existing translation keys and the `translate` pipe instead of hardcoding user-facing English.

## Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`
- When using external templates/styles, use paths relative to the component TS file.
- Use input transforms (`booleanAttribute`, `numberAttribute`) for boolean/number inputs set as plain attributes.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead
- App-wide and cross-component state stays in NGXS: typed actions, dispatch for changes, never mutate state directly.
  Read it in components with `store.selectSignal(...)` (or the `async` pipe for existing observable code).
- Bridge RxJS and signals with `toSignal()` / `toObservable()` from `@angular/core/rxjs-interop`.
- For read-only data that belongs to one component and not to NGXS, prefer `httpResource()` / `resource()` over manual
  subscribe-and-assign.

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.
- Give `@for` a stable `track` key (an id, e.g. `track article.id`), not the object itself or `$index` for data lists.
- Use `@let` for template-local aliases instead of wrapping several `async` pipes in an `@if (... ; as context)` object.
- Wrap heavy, non-critical UI (charts, below-the-fold widgets) in `@defer` blocks with a `@placeholder`.
- Do not bypass Angular sanitization; avoid `bypassSecurityTrust*` with untrusted content (wiki markdown is user input).

## Services

- Design services around a single responsibility
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection
- New guards, resolvers and interceptors are functions (`CanActivateFn`, `ResolveFn`, `HttpInterceptorFn` registered
  with `withInterceptors`). The existing class-based Keycloak guard and interceptors stay as they are.

## RxJS

- Prefer the `async` pipe or signals over manual subscriptions. When you must subscribe, clean up with
  `takeUntilDestroyed()` (or an injected `DestroyRef`); one-shot reads use `take(1)`.
- Avoid nested subscriptions; use `switchMap`, `mergeMap`, `forkJoin`, or NGXS actions.
- Handle HTTP failures in the NGXS state or service and report them through `NotificationService`.

## Zoneless readiness

The app still runs on zone.js. Write new code so it would also work zoneless (`provideZonelessChangeDetection()`), which
is the default for new Angular apps: update UI state through signals, `async` pipe, or `markForCheck()`, never by
mutating fields inside `setTimeout`, DOM callbacks or plain `subscribe` callbacks and relying on zone.js to notice.

## Existing code that predates these rules

Don't copy these patterns into new code; migrate them when you're already changing that code for another reason.

- 10 components are pinned to `ChangeDetectionStrategy.Eager` (Angular 22 migration). `PictureComponent`,
  `ForecastComponent` and `SmartHomePageComponent` mutate fields in async callbacks, so they need signals or
  `markForCheck()` before they can drop `Eager`. The ESLint rule `prefer-on-push-component-change-detection` is off
  until then.
- Many components use `@Input()`/`@Output()` decorators, explicit `ChangeDetectionStrategy.OnPush`, and observable
  fields with `async` pipes instead of signals.
- `@HostBinding` in `PictureComponent`; `NgStyle` in `PlaceholderComponent`.
- `@for` loops tracking whole objects (`track article`, `track device`).

## Validation

- Make only targeted edits; do not format unrelated files.
- Run `yarn lint` (ESLint) and `yarn lint:html` (htmlhint).
- Run `yarn test` and `yarn build:prod` when the task affects behavior or templates.
- Specs import the standalone component under test plus the providers it needs. Global test providers live in
  `src/test-providers.ts`, which must not import application code.
- Check for broken imports and stale routes after deleting or renaming components.
- Preserve backward behavior for existing URLs unless the task explicitly changes routing.

## Commit format

- Dont add Claude as commit author. Use my GitHub account for commits.
