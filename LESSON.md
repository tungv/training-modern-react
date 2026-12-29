# Lesson 10 — Expected errors and not-found pages

**Tier 4 — Next.js: making it feel fast and behave well** · concepts: `notFound()`, `not-found.tsx`, `error.tsx`, expected versus unexpected errors

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- `node_modules/next/dist/docs/app/getting-started/error-handling.md`
- `node_modules/next/dist/docs/app/api-reference/functions/not-found.md`
- `node_modules/next/dist/docs/app/api-reference/file-conventions/not-found.md`
- `node_modules/next/dist/docs/app/api-reference/file-conventions/error.md`

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

Visit `/mail/nonsense` or a conversation that does not exist and the app says “Something went wrong”, with a Try again button that can never help. A mistyped address is not a crash: it is an ordinary outcome, and it needs its own page.

Files: `src/app/mail/[folder]/page.tsx`, `src/app/mail/[folder]/[threadId]/page.tsx`, `src/app/mail/not-found.tsx` (new). Search for `TODO(lesson 10)`.

## Your task

1. Where the pages currently throw for an unknown folder or a missing conversation, signal “not found” instead.
2. Add a not-found page for the mail section. It renders inside the mail shell, has the heading `We can’t find that`, and links back to the Inbox (`Back to Inbox`).
3. Leave `error.tsx` alone: it is still right for real failures.

## Check your work

1 test fails: “shows a not-found page for unknown folders and conversations”.

```bash
npx playwright test --project=e2e -g "not-found|real 404"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- `notFound()` throws. Why does TypeScript let you use `thread` afterwards without a null check?
- Why does the mail section want its own `not-found.tsx` when `src/app/not-found.tsx` already exists?
- `error.tsx` must be a Client Component and `not-found.tsx` need not be. Why?
- Check the HTTP status of `/mail/nonsense` and of `/nonsense` in the network tab. If they differ, why, and for which kind of page does it matter?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`notFound` comes from `next/navigation`.

</details>

<details>
<summary>Hint 2</summary>

The file convention finds the nearest `not-found.tsx` above the segment that called `notFound()`.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
