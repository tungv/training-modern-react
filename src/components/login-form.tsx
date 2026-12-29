"use client";

import { useActionState } from "react";
import { signIn } from "@/lib/actions/auth";
import { IDLE } from "@/lib/types";
import { Field, FormMessage, SubmitButton } from "./form-parts";

export function LoginForm() {
  const [state, formAction] = useActionState(signIn, IDLE);
  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <FormMessage state={state} />
      <Field label="Name" name="name" state={state}>
        {(control) => (
          <input {...control} type="text" autoComplete="name" className="field" />
        )}
      </Field>
      <Field
        label="Email address"
        name="email"
        state={state}
        hint="Any address works. Each one gets its own private demo mailbox."
      >
        {(control) => (
          <input {...control} type="email" autoComplete="email" className="field" />
        )}
      </Field>
      <SubmitButton pendingLabel="Opening your mailbox…">
        Open my mailbox
      </SubmitButton>
    </form>
  );
}
