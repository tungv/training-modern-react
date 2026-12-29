# Lesson 12 — Transitions, action props and view transitions

**Tier 4 — Next.js: making it feel fast and behave well** · concepts: `useTransition`, components that take an `action`, `<ViewTransition>`, transition types

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- [useTransition](https://react.dev/reference/react/useTransition)
- [useOptimistic (the action-prop examples)](https://react.dev/reference/react/useOptimistic)
- [ViewTransition](https://react.dev/reference/react/ViewTransition)
- `node_modules/next/dist/docs/app/guides/view-transitions.md`
- `node_modules/next/dist/docs/app/api-reference/components/link.md` (the `transitionTypes` prop)

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

This is where the React team is taking the library, often called Async React: waiting is coordinated by React through Transitions, Actions and Suspense, not by loading flags in every component, and the same Transitions drive the motion between screens. Two pieces of that are missing here. The Undo button in a notification gives no sign that it is working and can be pressed twice. And every navigation is a hard cut: nothing tells you whether you went deeper or came back.

Files: `src/components/action-button.tsx`, `src/app/mail/[folder]/page.tsx`, `src/app/mail/[folder]/[threadId]/page.tsx`, `src/components/thread-list.tsx` (only the row link). Search for `TODO(lesson 12)`.

## Your task

1. `ActionButton` takes an `action` prop, not an `onClick`. Run the action in a Transition and let the button own the wait: `aria-busy` and `aria-disabled` while pending, `pendingLabel` in place of its children when one is given, and further presses ignored until it settles.
2. Keep the button focusable while it waits: `aria-disabled`, not `disabled`.
3. Opening a conversation from the list is a step forward; “Back to …” is a step back. Say so on those two links with `transitionTypes` (`nav-forward`, `nav-back`).
4. Wrap the content of the folder page and of the conversation page in `<ViewTransition>` so they slide in the declared direction. `DIRECTIONAL` in `src/lib/view-transitions.ts` is the map to pass as `enter` and `exit`; the CSS is already in `globals.css`.
5. On the conversation page, the conversation and the related list each rise into the place of their skeleton: the fallback exits with `slide-down`, the content enters with `slide-up`.
6. Moving between folders in the sidebar must not slide. Check what `default="none"` does.

## Check your work

3 tests fail, all in `e2e/async-react.spec.ts`. The fourth test there, “moving between folders in the sidebar does not slide”, passes now and must still pass when you are done.

```bash
npx playwright test --project=e2e e2e/async-react.spec.ts
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- `pending` from `useTransition` stays true until what, exactly? How is that different from a `useState` flag you set before and clear after an `await`?
- Why does the caller of `<ActionButton>` not need a `try`/`finally` to reset anything?
- The toolbar and the reply form still turn an action's result into a notification from an effect (`useActionResult` in `form-parts.tsx`), which Async React would rather do inside the action. What would be lost if you moved it? (One test tells you.)
- `<ViewTransition>` only animates updates that happen in a Transition, a Suspense reveal or a deferred value. Why is that restriction what makes it safe to add?
- Why do the directional wrappers live in each `page.tsx` and not in the mail layout?
- The browser's Back button does not animate. Why did React choose that?
- What does the `prefers-reduced-motion` rule in `globals.css` change, and why are slides the first thing to remove?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`const [pending, startTransition] = useTransition()`; the function you pass to `startTransition` may be `async`.

</details>

<details>
<summary>Hint 2</summary>

`import { ViewTransition } from "react"`. It renders no element of its own: it marks the DOM nodes inside it.

</details>

<details>
<summary>Hint 3</summary>

A Suspense reveal needs two of them: one around the fallback (with `exit`) and one around the content (with `enter`), both with `default="none"`.

</details>

<details>
<summary>Hint 4</summary>

Every animation here runs in under a third of a second. If you cannot see one, record the screen or slow animations down in the browser's developer tools.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
