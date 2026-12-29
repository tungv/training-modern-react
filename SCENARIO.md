# Scenario: the unread count is wrong

**Type:** bug report · **Difficulty:** ★★☆ · **Time:** 30–60 minutes

## The report

> **Sidebar unread count doesn't update**
>
> When I open an unread email, the conversation is no longer bold in the list,
> but the number next to "Inbox" in the sidebar stays the same. Same thing when
> I select a few emails and archive them or mark them as read: the rows update,
> the count doesn't. Undo has the same problem.
>
> Starring still updates the "Starred" count straight away, and so does moving
> a conversation to Trash from its own page, so it's not everything.
>
> If I wait long enough the number eventually corrects itself.
>
> — Priya, support

## Your job

Find out why, fix it, and make `npm test` green. Three tests fail on this
branch:

- reading mail › opening an unread conversation marks it read
- organising mail › archives several conversations at once and undoes it
- organising mail › selects a whole page and reports an empty selection

```bash
npm install
npm run dev                                    # reproduce it by hand first
npx playwright test e2e/journeys.spec.ts       # then watch the tests fail
```

## Rules

- Do not change the tests.
- Do not "fix" it by making the sidebar uncached. The counts are cached on
  purpose: they are on every page, and the query is slow.
- Before you write code, be able to say in one sentence why the *list* is
  fresh while the *count* is stale, although both were rendered by the same
  response.

## What you should be able to explain afterwards

1. Which data in this app is cached, which is not, and where that is decided.
2. What re-rendering a route does to cached data, and what it does not do.
3. Why the fix belongs in the Server Action rather than in a component.
4. Why "it corrects itself after a while" was a clue.

<details>
<summary>Hint 1 — where to look</summary>

Compare the actions that still work (`toggleStar`, `threadAction`) with the
ones that don't, in `src/lib/actions/mail.ts`.

</details>

<details>
<summary>Hint 2 — what to read</summary>

`node_modules/next/dist/docs/` has the reference pages for `refresh`,
`updateTag` and `cacheTag`. Then read how `getFolderCounts` is defined in
`src/lib/data.ts`.

</details>
