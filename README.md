# Pigeon

A small mail client built to **learn modern React by working on a real app**.
It runs on Next.js 16 (App Router, Cache Components) and React 19.

Mail is never actually sent, and storage is a local SQLite file. Everything
else is done the way you would do it in production: data is fetched in Server
Components, forms are native and call Server Actions, slow parts stream in
behind Suspense, and a Playwright suite guards behaviour, accessibility, Web
Vitals and SEO.

## Start here if you are learning

[LEARN.md](LEARN.md) is the learning path: twelve lessons in four tiers that
follow react.dev and the Next.js docs, each one a `learn/*` branch with a
piece of this app to put back, then three unguided scenarios.

## Run it

Requires Node.js 22.13 or newer (the app uses the built-in `node:sqlite`).

```bash
npm install
npm run dev          # http://localhost:3000
```

Sign in with any name and email. There are no passwords: authentication is
mocked, and each email address gets its own private mailbox seeded with the
same sample conversations. Delete `.data/` to start over.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server. Also validates that every route can navigate instantly and reports problems in the browser overlay. |
| `npm run build` / `npm start` | Production build and server. |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript. |
| `npm run test:e2e` | Journeys, streaming, accessibility, SEO and no-JavaScript tests. |
| `npm run test:vitals` | Core Web Vitals budgets, one test at a time. |
| `npm test` | Both of the above. |

Tests build the app and start their own production server on port 3100 with a
separate database (`.data/test.db`). First time only: `npx playwright install chromium`.

Environment variables (all optional): `NEXT_PUBLIC_SITE_URL` (canonical URLs,
default `http://localhost:3000`), `SESSION_SECRET` (cookie signing),
`DATABASE_PATH` (default `.data/pigeon.db`), `MAIL_LATENCY` (multiplier for the
simulated database delay; `0` turns it off, `3` makes loading states easy to see).

## Where each idea lives

| Idea | Read this |
| --- | --- |
| Fetching data in Server Components, through one data access layer | `src/lib/data.ts`, `src/components/thread-list.tsx` |
| A static shell with streamed regions (`<Suspense>`) | `src/app/mail/layout.tsx`, `src/app/mail/[folder]/page.tsx` |
| Sibling boundaries: a slow region never blocks a fast one | `src/app/mail/[folder]/[threadId]/page.tsx` |
| Native forms + Server Actions, validation with `useActionState` | `src/lib/actions/`, `src/components/compose-form.tsx`, `src/components/form-parts.tsx` |
| One form, several submit buttons (`name`/`value`, `formAction`) | `src/components/bulk-toolbar.tsx`, `src/components/compose-form.tsx` |
| Pending UI with `useFormStatus` | `SubmitButton` in `src/components/form-parts.tsx` |
| Optimistic UI with `useOptimistic` | `src/components/star-button.tsx` |
| A component that takes an `action` and owns its pending state (`useTransition`) | `src/components/action-button.tsx`, used by Undo in `src/components/toaster.tsx` |
| View transitions: directional navigation and Suspense reveals | `src/app/mail/[folder]/[threadId]/page.tsx`, `src/lib/view-transitions.ts`, `src/app/globals.css` |
| State with a reducer + context | `src/state/selection.tsx`, `src/state/toasts.tsx` |
| A promise passed through context, unwrapped with `use()` | `src/state/preferences.tsx` |
| Search and pagination as URL state (GET form, `searchParams`) | `src/components/search-form.tsx`, `src/app/mail/[folder]/page.tsx` |
| Caching (`"use cache"`, `cacheTag`) and invalidation (`updateTag`) | `src/lib/data.ts`, `src/lib/actions/mail.ts` |
| Sessions: signed cookie, proxy check, re-check next to the data | `src/lib/session.ts`, `src/proxy.ts`, `src/lib/data.ts` |
| Flash messages across a redirect | `src/lib/actions/flash.ts`, `src/components/flash-listener.tsx` |
| Theme without a flash, and without making pages dynamic | `src/app/layout.tsx`, `src/app/globals.css` |
| SEO: metadata, canonical URLs, JSON-LD, robots, sitemap, share image | `src/app/layout.tsx`, `src/app/(public)/`, `src/app/robots.ts`, `src/app/sitemap.ts` |

The same tour is in the app at `/guide`.

### Things that will surprise you

These are all commented where they happen. They are also good raw material for
exercises.

- **Visited pages stay mounted.** Next.js hides the page you leave (React
  `<Activity>`) instead of unmounting it. State survives, effects re-run when
  you come back, and two pages can be in the DOM at once. That is why field ids
  come from `useId()`, why `useActionResult` remembers which result it already
  handled, and why the compose form is keyed by a server-side version.
- **`params`, `searchParams` and `cookies()` are request-time data.** A
  component that awaits them must be inside `<Suspense>`, or the build fails.
  Pages here await nothing themselves; they pass the promises down.
- **A re-render can replace the component that is waiting for an action's
  result.** The bulk toolbar is deliberately rendered even for an empty list.
- **`node:sqlite` is synchronous**, so the database layer calls `await io()`
  to tell Next.js that real I/O follows (`src/lib/db.ts`).

When in doubt, the docs for the exact installed version are in
`node_modules/next/dist/docs/`.

## The tests

| File | Guards |
| --- | --- |
| `e2e/journeys.spec.ts` | What people do: sign in, read, search, compose, reply, archive and undo, star, label, settings. |
| `e2e/streaming.spec.ts` | What is on screen *before* data arrives, using `instant()` from `@next/playwright`; and that the HTML really is streamed. |
| `e2e/before-hydration.spec.ts` | The main flows with all script files blocked: forms still work as plain HTML. |
| `e2e/accessibility.spec.ts` | axe (WCAG 2.2 AA) on every screen and state in light and dark; keyboard use, focus, announcements, 320 px reflow, target size, reduced motion. |
| `e2e/seo.spec.ts` | Raw-HTML metadata, canonical URLs, headings, JSON-LD, robots.txt, sitemap.xml, 404 status, `noindex` on private pages. |
| `e2e/vitals.spec.ts` | TTFB, FCP, LCP, CLS and INP budgets under 4x CPU throttling, plus a JavaScript size budget. |

Each test signs in as its own account (`testAccount()` in `e2e/fixtures.ts`),
so tests run in parallel without sharing or resetting data.

## Branches and exercises

- `complete` is the reference implementation. All tests pass on it. Do not
  commit exercises to it.
- Exercises branch from it as `scenario/<name>`. A scenario removes a module,
  plants a bug, or adds a failing test for a new feature; the learner's job is
  to make `npm test` green again.

```bash
git switch -c scenario/my-exercise complete
# break or remove something, describe the task in SCENARIO.md, commit
```

When `complete` improves, rebase the scenario branches onto it.

### Scenarios so far

Each branch has a `SCENARIO.md` with the brief, the rules and some hints.

| Branch | Type | What the learner meets |
| --- | --- | --- |
| `scenario/bug-stale-unread-count` | Planted bug | Cached data, `updateTag` versus `refresh`, read-your-own-writes |
| `scenario/gap-selection-state` | Removed module | `useReducer` with context, deriving state during render, native form inputs |
| `scenario/feature-unread-filter` | Feature request | URL state through `searchParams`, Server Components, Suspense, accessible filters |

```bash
git switch scenario/bug-stale-unread-count
cat SCENARIO.md
```
