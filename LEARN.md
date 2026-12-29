# Learning path

Twelve lessons in four tiers, then three unguided scenarios. Each lesson is a branch of this repository: the complete app with one piece taken out, a brief that says what to read and what to build, and end-to-end tests that fail until the piece is back.

The order follows the two official curricula: the four chapters of [react.dev/learn](https://react.dev/learn) (Describing the UI, Adding Interactivity, Managing State, Escape Hatches), then the Getting Started pages of the [Next.js App Router docs](https://nextjs.org/docs/app). The lessons do not replace that reading. They are the practice that makes it stick.

## How a lesson works

```bash
git fetch origin
git switch learn/01-describing-the-ui
npm install
npx playwright install chromium   # once
```

1. Open `LESSON.md` on the branch. Read the pages it lists before touching code.
2. Run the check command from the brief and watch it fail. Read the failure: the tests are written in terms a user would use.
3. Fill the gap. `npm run dev` for the app, the check command for the tests.
4. Finish with `npm run lint && npm test`: everything green, not only the tests you were aiming at.
5. Answer the “Explain afterwards” questions out loud to a colleague. This is the part that shows whether the lesson landed.
6. Compare with the reference: `git diff HEAD origin/complete -- src`.

Work on your own branch off the lesson branch (`git switch -c me/01`), and do not push it to this repository.

### On using an AI assistant

These exercises are small enough for an assistant to finish in one prompt, which teaches nothing. The suggested rule: write tiers 1 and 2 by hand; from tier 3 on, use an assistant to explain documentation or an error message, not to write the change. The “Explain afterwards” questions are the check either way.

## Tier 1 — React: describing the UI and making it respond

Components, props, JSX, lists, events and state. Follows the first two chapters of react.dev's Learn section. No Next.js knowledge needed.

| # | Lesson | Concepts | Where the gap is | Red tests |
| --- | --- | --- | --- | --- |
| 01 | [Describing the UI](https://github.com/tungv/training-modern-react/blob/learn/01-describing-the-ui/LESSON.md)<br>`learn/01-describing-the-ui` | Components, props, JSX, conditional rendering, lists and keys | `thread-list.tsx` | 48 of 69 |
| 02 | [Adding interactivity](https://github.com/tungv/training-modern-react/blob/learn/02-adding-interactivity/LESSON.md)<br>`learn/02-adding-interactivity` | Event handlers, state as a component's memory, state as a snapshot | `toaster.tsx` | 2 |

## Tier 2 — React: managing state and stepping outside React

Reducers, context, refs and effects. Follows the last two chapters of react.dev's Learn section.

| # | Lesson | Concepts | Where the gap is | Red tests |
| --- | --- | --- | --- | --- |
| 03 | [Managing state with a reducer and context](https://github.com/tungv/training-modern-react/blob/learn/03-managing-state/LESSON.md)<br>`learn/03-managing-state` | Reducers, context, and combining the two without a state library | `toasts.tsx` | 11 |
| 04 | [Escape hatches: refs and effects](https://github.com/tungv/training-modern-react/blob/learn/04-escape-hatches/LESSON.md)<br>`learn/04-escape-hatches` | Refs to DOM nodes, synchronising with systems outside React, and when not to use an effect | `preferences.tsx`, `select-checkbox.tsx`, `mark-as-read.tsx` | 4 |

## Tier 3 — Next.js: routes, data and forms

The App Router's core loop: a URL selects a page, Server Components fetch its data, forms change it through Server Actions. Follows the Getting Started pages of the Next.js docs.

| # | Lesson | Concepts | Where the gap is | Red tests |
| --- | --- | --- | --- | --- |
| 05 | [Layouts, links and the URL as state](https://github.com/tungv/training-modern-react/blob/learn/05-layouts-and-navigation/LESSON.md)<br>`learn/05-layouts-and-navigation` | Nested layouts, `<Link>`, dynamic segments, `usePathname` and `useSearchParams` | `nav-link.tsx`, `thread-list.tsx` | 2 |
| 06 | [Fetching in Server Components and streaming with Suspense](https://github.com/tungv/training-modern-react/blob/learn/06-fetching-and-streaming/LESSON.md)<br>`learn/06-fetching-and-streaming` | Async Server Components, parallel fetching, Suspense boundaries and skeletons | `page.tsx` | 2 |
| 07 | [Native forms and Server Actions](https://github.com/tungv/training-modern-react/blob/learn/07-forms-and-server-actions/LESSON.md)<br>`learn/07-forms-and-server-actions` | `<form action>`, Server Actions, `useActionState`, server-side validation, progressive enhancement | `compose.ts`, `compose-form.tsx` | 6 |

## Tier 4 — Next.js: making it feel fast and behave well

Optimistic updates, caching, expected errors, metadata, and the Async React direction: transitions and view transitions. Each one is small in code and large in consequences.

| # | Lesson | Concepts | Where the gap is | Red tests |
| --- | --- | --- | --- | --- |
| 08 | [Optimistic updates](https://github.com/tungv/training-modern-react/blob/learn/08-optimistic-updates/LESSON.md)<br>`learn/08-optimistic-updates` | `useOptimistic`, actions and transitions | `star-button.tsx` | 1 |
| 09 | [Caching and revalidating](https://github.com/tungv/training-modern-react/blob/learn/09-caching-and-revalidating/LESSON.md)<br>`learn/09-caching-and-revalidating` | `use cache`, `cacheTag`, `cacheLife`, `updateTag`, read-your-own-writes | `data.ts`, `settings.ts` | 1 |
| 10 | [Expected errors and not-found pages](https://github.com/tungv/training-modern-react/blob/learn/10-errors-and-not-found/LESSON.md)<br>`learn/10-errors-and-not-found` | `notFound()`, `not-found.tsx`, `error.tsx`, expected versus unexpected errors | `page.tsx`, `page.tsx`, `not-found.tsx` | 1 |
| 11 | [Metadata and SEO](https://github.com/tungv/training-modern-react/blob/learn/11-metadata-and-seo/LESSON.md)<br>`learn/11-metadata-and-seo` | Static and generated metadata, canonical URLs, robots, sitemap, structured data | `page.tsx`, `page.tsx`, `layout.tsx`, `page.tsx`, `page.tsx`, `robots.ts`, `sitemap.ts` | 9 |
| 12 | [Transitions, action props and view transitions](https://github.com/tungv/training-modern-react/blob/learn/12-transitions-and-view-transitions/LESSON.md)<br>`learn/12-transitions-and-view-transitions` | `useTransition`, components that take an `action`, `<ViewTransition>`, transition types | `action-button.tsx`, `page.tsx`, `page.tsx`, `thread-list.tsx` | 3 |

## Tier 5 — Scenarios: no brief, no hints up front

The same app, presented the way work arrives: a bug report, a module someone deleted, a feature request. Each branch has a `SCENARIO.md`. Do these after the tier they build on.

| Scenario | Type | Builds on | Branch |
| --- | --- | --- | --- |
| [The unread count is wrong](https://github.com/tungv/training-modern-react/blob/scenario/bug-stale-unread-count/SCENARIO.md) | Planted bug | Lesson 09 | `scenario/bug-stale-unread-count` |
| [Rebuild row selection](https://github.com/tungv/training-modern-react/blob/scenario/gap-selection-state/SCENARIO.md) | Removed module | Lessons 03 and 04 | `scenario/gap-selection-state` |
| [Add an Unread filter](https://github.com/tungv/training-modern-react/blob/scenario/feature-unread-filter/SCENARIO.md) | Feature request | Lessons 05 and 06 | `scenario/feature-unread-filter` |

`solution/feature-unread-filter` holds a reference implementation of the feature, for reviewers.

## Suggested pace

A tier per week works for a team doing this alongside other work: each person does the lessons alone, then the group spends half an hour on the “Explain afterwards” questions. Tier 1 is quick for anyone who has written React before; do not skip lesson 01, because it is where people meet Server Components rendering Client Components.

## For whoever maintains this

- `complete` is the reference. Every lesson branch is `complete` plus one commit that removes code and adds `LESSON.md`.
- When `complete` changes, rebase the lesson branches (`git rebase complete learn/…`) and re-run the suite on each: the red tests listed in each brief should still be the only red ones.
- A new lesson needs a test on `complete` that fails without the code it removes. Write the test first.
- Lesson 01 turns most of the suite red, because the shared sign-in step waits for the conversation list. That is deliberate.
