# Lesson 04 — Escape hatches: refs and effects

**Tier 2 — React: managing state and stepping outside React** · concepts: Refs to DOM nodes, synchronising with systems outside React, and when not to use an effect

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- [Manipulating the DOM with refs](https://react.dev/learn/manipulating-the-dom-with-refs)
- [Synchronizing with effects](https://react.dev/learn/synchronizing-with-effects)
- [You might not need an effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Lifecycle of reactive effects](https://react.dev/learn/lifecycle-of-reactive-effects)

## What is missing

Three small things each need React to reach outside itself, and all three have been cut out. Saving a theme does nothing until you reload. The “select all” box never shows its mixed state. Opening an unread conversation leaves it unread.

Files: `src/state/preferences.tsx`, `src/components/select-checkbox.tsx`, `src/components/mark-as-read.tsx`. Search for `TODO(lesson 04)`.

## Your task

1. `ApplyPreferences`: keep `<html data-theme data-density>` in step with the saved preferences. Theme `system` means the `data-theme` attribute is absent.
2. `SelectAllCheckbox`: when some but not all rows are selected, set the input's `indeterminate` property.
3. `MarkAsRead`: call the `markRead` Server Action once the component is on screen.
4. Use `useState` in none of them.

## Check your work

4 tests fail: “saves theme and density…”, “a saved dark theme passes the scan…”, “selects a range with shift-click…” and “opening an unread conversation marks it read”.

```bash
npx playwright test --project=e2e -g "saves theme|saved dark theme|shift-click|marks it read"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- Why can JSX set `checked` but not `indeterminate`?
- `markRead` changes data. Why is calling it in the component body wrong even though it would appear to work?
- On a full page load the theme is applied by an inline script in `src/app/layout.tsx`, before React runs. Why is an effect too late for that case, and why is it still needed for this one?
- Row selection in `src/state/selection.tsx` uses no effect to forget rows that left the list. How does it manage, and why is that better?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

An effect's dependency list is every reactive value it reads: `[theme, density]`, `[some]`, `[threadId]`.

</details>

<details>
<summary>Hint 2</summary>

`useRef<HTMLInputElement>(null)` and the `ref` prop give you the DOM node; it is `null` until the element is mounted.

</details>

<details>
<summary>Hint 3</summary>

Next.js keeps visited pages mounted but hidden, and effects run again when a page is shown again. Check that each of your three effects is safe to run twice.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
