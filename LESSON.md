# Lesson 06 — Fetching in Server Components and streaming with Suspense

**Tier 3 — Next.js: routes, data and forms** · concepts: Async Server Components, parallel fetching, Suspense boundaries and skeletons

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- `node_modules/next/dist/docs/app/getting-started/server-and-client-components.md`
- `node_modules/next/dist/docs/app/getting-started/fetching-data.md`
- `node_modules/next/dist/docs/app/guides/streaming.md`
- [Suspense](https://react.dev/reference/react/Suspense)

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

Open a conversation and you stare at a skeleton for a long moment. The message itself is ready almost at once; it is waiting for “Related conversations”, which is slow on purpose, because both sit inside one `<Suspense>` boundary.

Files: `src/app/mail/[folder]/[threadId]/page.tsx`. Search for `TODO(lesson 06)`.

## Your task

1. Give the conversation and the related list a boundary each, so each appears when its own data is ready.
2. Write a skeleton for the related list. It needs `role="status"` and the accessible name `Loading related conversations`.
3. The page must not jump when the slow region lands: the heading “Related conversations” is not data, so it should not be inside the boundary, and the skeleton should take up about the space the list will.
4. Do not make `ThreadPage` itself `async`.

## Check your work

2 tests fail: “a slow region does not hold back a fast one” and “navigating to a conversation is instant…”.

```bash
npx playwright test --project=e2e -g "slow region|navigating to a conversation is instant" && npm run test:vitals
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- With one boundary, are the two queries a waterfall or parallel? How could you tell from the code, and how from the network tab?
- `ThreadPage` passes `params` down as a promise without awaiting it. What would change if it awaited `params` itself?
- What decides where a boundary goes: the component tree, the data, or what the user is waiting for?
- Why does a skeleton of the wrong size cost you on Cumulative Layout Shift, and which test would catch it?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`Conversation` and `Related` are already separate async components. The work is all in `ThreadPage`.

</details>

<details>
<summary>Hint 2</summary>

Look at `ConversationSkeleton` at the bottom of the file, and at `ThreadListSkeleton` in `thread-list.tsx`, for the pattern.

</details>

<details>
<summary>Hint 3</summary>

Run the app with `MAIL_LATENCY=3 npm run dev` to slow the simulated database down and watch the page stream.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
