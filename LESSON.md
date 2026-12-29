# Lesson 01 — Describing the UI

**Tier 1 — React: describing the UI and making it respond** · concepts: Components, props, JSX, conditional rendering, lists and keys

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- [Your first component](https://react.dev/learn/your-first-component)
- [JavaScript in JSX with curly braces](https://react.dev/learn/javascript-in-jsx-with-curly-braces)
- [Passing props to a component](https://react.dev/learn/passing-props-to-a-component)
- [Conditional rendering](https://react.dev/learn/conditional-rendering)
- [Rendering lists](https://react.dev/learn/rendering-lists)

## What is missing

The conversation list fetches its data and then renders an empty `<ul>`. The empty-state message is gone too. Almost every test signs in and waits for twenty rows, so nearly the whole suite is red: that is expected, and it is what a missing core component looks like.

Files: `src/components/thread-list.tsx`. Search for `TODO(lesson 01)`.

## Your task

1. When there are no conversations, show `Nothing here yet.`, or `No conversations match “<query>”.` when the user searched.
2. Render one `<li>` per conversation, containing in this order: `<SelectCheckbox>`, `<StarButton>`, and a `<Link>` to the conversation.
3. The link goes to `/mail/<folder>/<id>`, except in Drafts, where it reopens the draft: `/mail/compose?draft=<id>`. Give it `transitionTypes={["nav-forward"]}` as well: it makes the page slide forward, and lesson 12 explains how.
4. Inside the link: the participants; the subject; one chip per label (use `labelNames` to turn an id into a name); the snippet; and a `<time dateTime=…>` showing `formatListDate(updatedAt, now)` with `formatFullDate(updatedAt)` as its `title`.
5. An unread conversation is bold **and** starts with a visually hidden `Unread. ` (class `sr-only`): bold alone tells a screen reader nothing.
6. When a conversation has more than one message, show the count after the participants: the number for sighted users (`aria-hidden`) and `(N messages)` for screen readers (`sr-only`).
7. Styling is yours, but two tests measure layout: nothing may overflow at 320 pixels wide, and every pointer target must be at least 24 by 24 pixels.

## Check your work

48 of 69 end-to-end tests fail, because the shared sign-in step waits for the list.

```bash
npx playwright test --project=e2e
```

A faster loop while you work:

```bash
npx playwright test --project=e2e -g "lists the inbox|distinguishable|reflows"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- Why does each `<li>` need a `key`, and why is the conversation id a better key than the array index here?
- `ThreadList` is an `async` function that awaits the database. What makes that legal, and why could a component with `useState` not do it?
- `<StarButton>` and `<SelectCheckbox>` are Client Components rendered by a Server Component. What may you pass them as props, and what may you not?
- Why is `{count && <span>…</span>}` a bug when `count` can be `0`?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

Start with the smallest row that makes `lists the inbox…` move forward: a `<li>` with a `<Link>` whose text is the subject. Then add one requirement at a time.

</details>

<details>
<summary>Hint 2</summary>

`truncate` only clips when the element is allowed to shrink: grid and flex children need `min-w-0`.

</details>

<details>
<summary>Hint 3</summary>

A `sr-only` element is absolutely positioned. If its parent is clipped but not positioned, it escapes the clip and widens the page. This exact bug was once in this file.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
