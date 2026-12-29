# Lesson 09 — Caching and revalidating

**Tier 4 — Next.js: making it feel fast and behave well** · concepts: `use cache`, `cacheTag`, `cacheLife`, `updateTag`, read-your-own-writes

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- `node_modules/next/dist/docs/app/getting-started/caching.md`
- `node_modules/next/dist/docs/app/getting-started/revalidating.md`
- `node_modules/next/dist/docs/app/api-reference/directives/use-cache.md`
- `node_modules/next/dist/docs/app/api-reference/functions/cacheTag.md`
- `node_modules/next/dist/docs/app/api-reference/functions/updateTag.md`

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

Add a label in Settings. The form says it was created, and neither the sidebar nor the list on the page shows it. The labels are cached for hours and nothing tells the cache they changed.

Files: `src/lib/data.ts`, `src/lib/actions/settings.ts`. Search for `TODO(lesson 09)`.

## Your task

1. Give the cached label query a tag that is specific to the user.
2. Expire that tag in the actions that add and delete labels, so the same response that confirms the change already shows it.
3. Do not fix it by removing the cache.

## Check your work

1 test fails: “creates and deletes labels, updating the cached sidebar”.

```bash
npx playwright test --project=e2e -g "creates and deletes labels"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- What is the difference between `updateTag`, `revalidateTag` and `refresh`? Which of them would leave the user looking at stale labels for one more navigation?
- Why is the tag built from the user id? What would happen with a single tag `labels`?
- `cachedLabels` takes `userId` as an argument and is not exported. Why both?
- `getLabels` is also wrapped in React's `cache()`. What does that cache, for how long, and how is it different from `use cache`?
- Conversation lists are not cached at all. Why is that the right call for them and the wrong one for labels?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`labelsTag` is already exported from `data.ts`, next to `countsTag`. Follow how `countsTag` is used on both sides.

</details>

<details>
<summary>Hint 2</summary>

Once you are done, `scenario/bug-stale-unread-count` is the same idea with no hints and a bug report instead of a brief.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
