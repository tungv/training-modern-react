# Lesson 07 — Native forms and Server Actions

**Tier 3 — Next.js: routes, data and forms** · concepts: `<form action>`, Server Actions, `useActionState`, server-side validation, progressive enhancement

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- `node_modules/next/dist/docs/app/getting-started/mutating-data.md`
- `node_modules/next/dist/docs/app/guides/forms.md`
- [useActionState](https://react.dev/reference/react/useActionState)
- [<form>](https://react.dev/reference/react-dom/components/form)
- [useFormStatus](https://react.dev/reference/react-dom/hooks/useFormStatus)

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

Compose is a form with nothing behind it. The two Server Actions return “not implemented”, and the form is not connected to them anyway.

Files: `src/lib/actions/compose.ts`, `src/components/compose-form.tsx`. Search for `TODO(lesson 07)`.

## Your task

1. `sendMessage` validates on the server. `to`: required (`Add at least one recipient.`), and every comma-separated address must be valid (`"<address>" is not a valid email address.`). `subject`: required (`Add a subject.`), at most 150 characters (`Keep the subject under 150 characters.`). `body`: required (`Write a message.`).
2. On failure it returns `status: "error"`, the message `Your message was not sent. Fix the errors below.`, the `fieldErrors`, the submitted `values` (so nothing the user typed is lost) and a fresh `nonce`.
3. On success it saves with `saveThread(user.id, values, "sent", draftId || undefined)`, expires the cached folder counts, leaves the flash message `Message sent.` and redirects to `/mail/sent`.
4. `saveDraft` refuses a completely empty form (`There is nothing to save yet.`); otherwise it saves to `"drafts"`, expires the counts, flashes `Draft saved.` and redirects to `/mail/drafts`.
5. Both actions start with `requireUser()`: an action is a public HTTP endpoint, whatever the UI shows.
6. In `ComposeForm`, connect “Send” as the form's `action` and “Save draft” as a second submit button with its own `formAction`, each through `useActionState`. Show the state of whichever answered last (compare `nonce`).
7. The fields stay uncontrolled. The form must work with JavaScript switched off: one test does exactly that.

## Check your work

6 tests fail: the three “writing mail” journeys that compose, “…without client-side JavaScript”, and the compose accessibility scan in both themes.

```bash
npx playwright test --project=e2e -g "writing mail|without client-side JavaScript|compose, empty and with errors"
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- How does this form work before JavaScript has loaded? What does `useActionState` add once it has?
- Why validate on the server when the browser could do it? What is `noValidate` for here?
- `redirect()` is called after the save and never returns. Why must it not sit inside a `try`/`catch`?
- Why does the action return the submitted values, and how do they get back into fields that have no `value` prop?
- What would break if the compose page kept the To, Subject and Message fields in `useState`?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`const [state, action] = useActionState(serverAction, initialState)`; the action then receives `(previousState, formData)`.

</details>

<details>
<summary>Hint 2</summary>

The helpers `read` and `invalidRecipients` are already at the top of `compose.ts`, and `signIn` in `src/lib/actions/auth.ts` is a finished action in the same style.

</details>

<details>
<summary>Hint 3</summary>

`updateTag(countsTag(user.id))` expires the sidebar counts; `setFlash` is in `./flash`.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
