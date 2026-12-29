# Lesson 03 — Managing state with a reducer and context

**Tier 2 — React: managing state and stepping outside React** · concepts: Reducers, context, and combining the two without a state library

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- [Extracting state logic into a reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- [Passing data deeply with context](https://react.dev/learn/passing-data-deeply-with-context)
- [Scaling up with reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context)
- [use](https://react.dev/reference/react/use)

## What is missing

The notification store is a shell. The toolbar, the reply form and the flash listener all call `notify(…)`, nothing is stored, and `<Toaster>` renders an empty list. This app has no state library on purpose: the store is a reducer shared through context.

Files: `src/state/toasts.tsx`. Search for `TODO(lesson 03)`.

## Your task

1. Write `toastReducer`: `add` appends a toast and keeps only the newest three; `dismiss` removes one by id.
2. In `ToastProvider`, hold the toasts with `useReducer` and provide the list through `ToastStateContext`.
3. Provide `notify` and `dismiss` through `ToastApiContext`. `notify` assigns a unique id and defaults `tone` to `"info"`.
4. The API object must be the same object on every render. `<FlashListener>` lists `notify` as an effect dependency: if its identity changes whenever a toast is added, that effect re-runs every time.
5. Change nothing outside this file.

## Check your work

11 tests fail: everything that expects a notification after an action.

```bash
npx playwright test --project=e2e -g "archives several|replies in a conversation|sends a message|notification can be dismissed"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- Why two contexts and not one holding `{ toasts, notify, dismiss }`? Which components re-render when a toast appears, in each design?
- A reducer must be pure. What would go wrong if `add` pushed onto the existing array?
- `ToastProvider` is a Client Component, yet the Server Components inside the mail layout are its children. Why does that work?
- Where would you put this state if only one component needed it?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`useCallback` with an empty dependency list keeps `notify` stable, because `dispatch` itself never changes. `useMemo` then keeps the object holding both functions stable.

</details>

<details>
<summary>Hint 2</summary>

A module-level counter is enough for ids.

</details>

<details>
<summary>Hint 3</summary>

`[...state, toast].slice(-3)`.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
