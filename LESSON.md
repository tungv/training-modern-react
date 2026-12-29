# Lesson 08 — Optimistic updates

**Tier 4 — Next.js: making it feel fast and behave well** · concepts: `useOptimistic`, actions and transitions

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- [useOptimistic](https://react.dev/reference/react/useOptimistic)
- [useTransition](https://react.dev/reference/react/useTransition)
- `node_modules/next/dist/docs/app/getting-started/mutating-data.md`

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

Starring a conversation works, but the star only changes when the server has answered. On a slow connection the button feels dead. The test holds the request back for a second and a half and expects the star to have flipped long before.

Files: `src/components/star-button.tsx`. Search for `TODO(lesson 08)`.

## Your task

1. Make the star flip the instant it is pressed, and settle on the server's value when the action finishes.
2. If the action fails, the star must go back by itself.
3. Keep it a `<form>`: it must still work before hydration.

## Check your work

1 test fails: “stars a conversation optimistically”.

```bash
npx playwright test --project=e2e -g "stars a conversation optimistically"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- `useOptimistic(starred)` returns a value that is sometimes the prop and sometimes not. When exactly is it each?
- Why is there no code to roll the star back on failure?
- Why would `useState(starred)` be the wrong tool, even with an effect to copy the prop in?
- The hidden `starred` input must hold the *new* value. Which variable do you compute it from, and why does that matter on a second quick press?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

The form's `action` can be an async function you write in the component: set the optimistic value, then `await` the Server Action.

</details>

<details>
<summary>Hint 2</summary>

Everything the button shows (`aria-pressed`, colour, icon) should read the optimistic value.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
