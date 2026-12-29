"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveDraft, sendMessage } from "@/lib/actions/compose";
import { IDLE, type ActionState } from "@/lib/types";
import { Field, FormMessage, SubmitButton } from "./form-parts";

/**
 * A native form with two submit buttons and two Server Actions: "Send" uses
 * the form's own `action`, "Save draft" overrides it with `formAction`.
 *
 * Validation happens on the server. On failure the action returns the errors
 * *and* the submitted values, which become `defaultValue`s, so the fields are
 * uncontrolled and the whole form still works without JavaScript.
 */
export function ComposeForm({
  draftId,
  initial,
}: {
  draftId?: string;
  initial?: Record<string, string>;
}) {
  const start: ActionState = { ...IDLE, values: initial };
  const [sendState, sendAction] = useActionState(sendMessage, start);
  const [draftState, draftAction] = useActionState(saveDraft, start);
  // Show whichever action answered last.
  const state =
    (draftState.nonce ?? 0) > (sendState.nonce ?? 0) ? draftState : sendState;

  return (
    <form action={sendAction} className="grid gap-4" noValidate>
      {draftId && <input type="hidden" name="draftId" value={draftId} />}
      <FormMessage state={state} />
      <Field
        label="To"
        name="to"
        state={state}
        hint="Separate several addresses with commas."
      >
        {(control) => (
          <input {...control} type="text" inputMode="email" autoComplete="off" className="field" />
        )}
      </Field>
      <Field label="Subject" name="subject" state={state}>
        {(control) => <input {...control} type="text" className="field" />}
      </Field>
      <Field label="Message" name="body" state={state}>
        {(control) => <textarea {...control} rows={12} className="field" />}
      </Field>
      <div className="flex flex-wrap gap-2">
        <SubmitButton pendingLabel="Sending…">Send</SubmitButton>
        <SubmitButton formAction={draftAction} className="btn">
          Save draft
        </SubmitButton>
        <Link href="/mail/inbox" className="btn ml-auto">
          Discard
        </Link>
      </div>
    </form>
  );
}
