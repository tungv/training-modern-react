"use client";

import { useActionState } from "react";
import { sendReply } from "@/lib/actions/mail";
import { IDLE } from "@/lib/types";
import { useToastApi } from "@/state/toasts";
import {
  Field,
  FormMessage,
  SubmitButton,
  useActionResult,
} from "./form-parts";

export function ReplyForm({ threadId }: { threadId: string }) {
  const [state, formAction] = useActionState(sendReply, IDLE);
  const { notify } = useToastApi();
  // Success is a passing toast; only errors stay in the form.
  useActionResult(state, (result) => {
    if (result.status === "success" && result.message) {
      notify({ message: result.message });
    }
  });
  return (
    <form action={formAction} className="card grid gap-3 p-4" noValidate>
      <input type="hidden" name="threadId" value={threadId} />
      {state.status === "error" && <FormMessage state={state} />}
      <Field label="Reply" name="body" state={state}>
        {(control) => <textarea {...control} rows={4} className="field" />}
      </Field>
      <div>
        <SubmitButton pendingLabel="Sending…">Send reply</SubmitButton>
      </div>
    </form>
  );
}
