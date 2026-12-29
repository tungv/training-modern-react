# Scenario: the selection state is missing

**Type:** removed module · **Difficulty:** ★★★ · **Time:** 1–2 hours

## The situation

`src/state/selection.tsx` holds which conversations are ticked in a list. Its
implementation has been removed. What is left is the public shape that three
components depend on:

- `SelectionProvider` wraps each list (`src/components/thread-list.tsx`)
- `useSelection()` is read by the row checkboxes, the "select all" checkbox
  (`src/components/select-checkbox.tsx`) and the toolbar
  (`src/components/bulk-toolbar.tsx`)
- `selectionReducer` and the `SelectionAction` type describe what can happen

The app still builds and runs. Ticking a checkbox does nothing.

## Your job

Rebuild the module. **Change only `src/state/selection.tsx`.** Seven tests
fail on this branch and must pass again:

- organising mail › archives several conversations at once and undoes it
- organising mail › selects a whole page and reports an empty selection
- organising mail › selects a range with shift-click and forgets rows that leave the list
- organising mail › moves a conversation to Trash and deletes it forever
- keyboard and focus › the inbox can be operated with the keyboard alone
- axe scan (light and dark) › inbox, loading and loaded

```bash
npm install
npx playwright test e2e/journeys.spec.ts -g "organising mail"
npm test                 # before you call it done
```

## Behaviour to restore

| Action | Result |
| --- | --- |
| `toggle` | Adds the id, or removes it if it is already selected. Remembers it as the anchor. |
| `range` | Shift-click. Adds every id between the anchor and this one, inclusive, in the order given. With no anchor, selects just this one. Moves the anchor. |
| `all` | Selects exactly the ids given. Clears the anchor. |
| `clear` | Selects nothing. Clears the anchor. |

`selected` must never contain an id that is not in the list on screen. Rows
leave the list when they are archived, deleted or paged away, and nobody
dispatches an action to tell you.

## Rules

- No state management library. React only.
- No `useEffect` and no `useState` in this module. If you find yourself
  "syncing" the selection with the list of ids, there is a simpler way.
- The reducer must be pure: never mutate the previous state's `Set`.
- Do not put a `key` on `SelectionProvider` to reset it. Try it if you like,
  watch which test breaks, and work out why before you move on.
- Do not change the tests or the three consumer components.

## What you should be able to explain afterwards

1. Why this state is on the client while the list itself is a Server
   Component, and how a Server Component can render a client provider around
   its own output.
2. How the Server Action learns which rows are ticked although it never sees
   your reducer. (Look at the `form` attribute on the checkboxes.)
3. What "derive it during render" means, and what would go wrong with an
   effect that removes stale ids.
4. Why the context value should keep the same identity between renders when
   nothing changed, and what you used to get that.

<details>
<summary>Hint 1 — the shape of the state</summary>

`State` is already declared: a set of ids and an anchor. `useReducer` gives
you both the state and a `dispatch` whose identity never changes.

</details>

<details>
<summary>Hint 2 — stale ids</summary>

The provider receives `ids` on every render. The value you hand to the context
does not have to be the reducer's state as it is: it can be the part of it
that is still on screen.

</details>

<details>
<summary>Hint 3 — why not a key</summary>

The toolbar inside the provider owns a `useActionState`. Its result arrives in
the same render that brings the new list.

</details>
