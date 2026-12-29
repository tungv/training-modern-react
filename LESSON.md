# Lesson 05 — Layouts, links and the URL as state

**Tier 3 — Next.js: routes, data and forms** · concepts: Nested layouts, `<Link>`, dynamic segments, `usePathname` and `useSearchParams`

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- `node_modules/next/dist/docs/app/getting-started/layouts-and-pages.md`
- `node_modules/next/dist/docs/app/getting-started/linking-and-navigating.md`
- `node_modules/next/dist/docs/app/api-reference/functions/use-pathname.md`
- `node_modules/next/dist/docs/app/api-reference/functions/use-search-params.md`

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

The sidebar no longer shows where you are: no folder or label link is marked as current. And “Older” takes you back to page one, dropping any search or label filter on the way.

Files: `src/components/nav-link.tsx`, `src/components/thread-list.tsx` (only `pageHref`). Search for `TODO(lesson 05)`.

## Your task

1. In `ActiveNavLink`, decide from the URL whether the link is current, and set `aria-current="page"` when it is. A folder link is current on its own path and below it, unless `?label=` is set. A label link is current when `?label=` holds its id.
2. In `pageHref`, build the link to another page of the same list: keep `q` and `label`, add `page`, and leave `page` out for page one.
3. Read `src/app/mail/layout.tsx` and `src/components/folder-nav.tsx` before you start: the sidebar lives in a layout, so it is not re-rendered by the server when you move between folders.

## Check your work

2 tests fail: “lists the inbox with unread counts and pagination” and “filters by label”.

```bash
npx playwright test --project=e2e -g "lists the inbox|filters by label|searches from the header"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- The layout does not re-render on navigation. So how does the sidebar's highlight change at all?
- Why must `ActiveNavLink` be a Client Component, and why does `folder-nav.tsx` wrap it in `<Suspense>` with a plain link as the fallback?
- The page number, the search and the label filter live in the URL, not in `useState`. Name three things the user gets for free from that.
- The current link is styled through `aria-[current=page]:…`, not a class you toggle. What is the advantage?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`usePathname()` returns the path without the query string; `useSearchParams().get("label")` returns the filter or `null`.

</details>

<details>
<summary>Hint 2</summary>

`/mail/inbox/abc` should still highlight Inbox: compare with `startsWith(href + "/")`, not only equality.

</details>

<details>
<summary>Hint 3</summary>

`URLSearchParams` handles the encoding for you; `toString()` is empty when nothing was set.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
