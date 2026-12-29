# Scenario: an "Unread" filter

**Type:** feature request · **Difficulty:** ★★☆ · **Time:** 1–2 hours

## The request

> **Let me see just my unread mail**
>
> My inbox has hundreds of conversations and the unread ones are scattered
> across pages. I'd like a switch above the list: **All** / **Unread**. It
> should work in every folder and together with search and labels. I often send
> a colleague a link to "what I'm looking at", so the link has to open the same
> view for them, and the back button should behave.
>
> — Marcus, product

## Acceptance criteria

The tests in `e2e/unread-filter.spec.ts` are the specification. All eight fail
on this branch; everything else passes and must keep passing.

1. Every conversation list has a navigation landmark named
   **"Filter conversations"** with two links, **All** and **Unread**.
2. The current choice has `aria-current="true"`; the other link has no
   `aria-current` at all.
3. **Unread** leads to the same URL with `unread=1` added. Only the exact
   value `1` turns the filter on.
4. The filter keeps `q` and `label`, and always goes back to page 1.
   Pagination links keep the filter.
5. The heading and the page title do not change.
6. With the filter on and nothing to show, the list says
   **"No unread conversations."** and still offers the way back to **All**.
7. The filtered view passes the axe scan, and none of the Web Vitals budgets
   (`npm run test:vitals`) get worse.

```bash
npm install
npx playwright test e2e/unread-filter.spec.ts
npm test                 # before you call it done
```

## Rules

- No `useState`, no `useEffect`, no `"use client"` for this feature. If you
  reach for one, stop and ask what the URL already gives you.
- Filter in the database, not in JavaScript after the query: the page count
  must be right.
- Do not make the page wait for the filter. The heading must still appear
  before the list (run `e2e/streaming.spec.ts` to check).
- Do not change existing tests. Read
  `node_modules/next/dist/docs/` before guessing at an API: this Next.js
  version differs from what you may remember.

## What you should be able to explain afterwards

1. Why `searchParams` is a promise, and where it is awaited in this route.
2. Why this state belongs in the URL and not in a context or reducer, while
   the row selection is the other way round.
3. What a reader with a screen reader hears when the filter changes, and why
   links were the right element rather than buttons or a checkbox.
4. Why opening an unread conversation and coming back shows one fewer row,
   without you writing any code for it.

<details>
<summary>Hint 1 — the path the value travels</summary>

URL → `app/mail/[folder]/page.tsx` → `ThreadQuery` → `queryThreads` in
`src/lib/db.ts`. Follow how `label` makes the same trip.

</details>

<details>
<summary>Hint 2 — the links</summary>

`pageHref` in `src/components/thread-list.tsx` already builds URLs from a
query. One function can serve both pagination and the filter.

</details>
