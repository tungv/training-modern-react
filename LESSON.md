# Lesson 02 — Adding interactivity

**Tier 1 — React: describing the UI and making it respond** · concepts: Event handlers, state as a component's memory, state as a snapshot

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- [Responding to events](https://react.dev/learn/responding-to-events)
- [State: a component's memory](https://react.dev/learn/state-a-components-memory)
- [Render and commit](https://react.dev/learn/render-and-commit)
- [State as a snapshot](https://react.dev/learn/state-as-a-snapshot)

## What is missing

Notifications (“1 conversation archived. Undo”) leave on their own after eight seconds. Two things around that are broken: the Dismiss button does nothing, and the timer keeps running while someone is reading the notification or about to press Undo.

Files: `src/components/toaster.tsx`. Search for `TODO(lesson 02)`.

## Your task

1. Make the “Dismiss notification” button remove its notification.
2. Turn `paused` into state. A notification is paused while the pointer is over it or keyboard focus is anywhere inside it, and resumes when both have left.
3. Leave the effect that runs the timer as it is: it already reads `paused`.

## Check your work

2 tests fail: “a notification can be dismissed, and waits while it has keyboard focus” and “results of actions are announced through a live region that exists up front”.

```bash
npx playwright test --project=e2e -g "notification can be dismissed|announced through a live region"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- Why can `paused` not be a plain `let` variable inside the component?
- `onFocus` sits on the `<li>`, but it is the button inside that receives focus. Why does the handler still run? (It would not with the native DOM `focus` event.)
- Each notification has its own `paused`. Where does React keep it, and what ties it to the right notification when the list changes?
- Why does WCAG care whether a message disappears on a timer?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

The handler props you need are `onClick`, `onPointerEnter`, `onPointerLeave`, `onFocus` and `onBlur`.

</details>

<details>
<summary>Hint 2</summary>

`useToastApi()` already gives you `dismiss`.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
