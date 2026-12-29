"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/types";

/**
 * A submit button that knows whether *its* form is submitting.
 * `useFormStatus` reads the nearest parent <form>, so no props are needed.
 * While pending it stays focusable (aria-disabled, not disabled) so keyboard
 * and screen reader users do not lose their place.
 */
export function SubmitButton({
  children,
  pendingLabel,
  className = "btn btn-primary",
  ...props
}: ComponentProps<"button"> & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      aria-disabled={pending}
      onClick={(event) => {
        if (pending) event.preventDefault();
      }}
      {...props}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}

export function Field({
  label,
  name,
  state,
  hint,
  children,
}: {
  label: string;
  name: string;
  state: ActionState;
  hint?: string;
  /** Receives the ids/aria attributes the control must spread. */
  children: (control: {
    id: string;
    name: string;
    defaultValue: string;
    "aria-invalid": boolean | undefined;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  // Generated, never hard-coded: Next.js keeps previously visited pages in the
  // DOM (hidden), so two forms with a "name" field can exist at the same time.
  const id = useId();
  const error = state.fieldErrors?.[name];
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        name,
        defaultValue: state.values?.[name] ?? "",
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Runs `onResult` once for each *new* result of a Server Action.
 *
 * A plain `useEffect(..., [state])` is not enough: Next.js keeps visited pages
 * mounted but hidden (React <Activity>), and effects run again when a page is
 * shown again. Without the ref, going back to a page would replay its last
 * toast or steal focus for an error the user has already seen.
 */
export function useActionResult(
  state: ActionState,
  onResult: (state: ActionState) => void,
) {
  const handled = useRef(state.nonce);
  const report = useEffectEvent(onResult);
  useEffect(() => {
    if (state.nonce === handled.current) return;
    handled.current = state.nonce;
    report(state);
  }, [state]);
}

/**
 * The form-level result. Errors are an alert that takes focus, so the outcome
 * of a failed submit is announced and the next Tab lands on the first field.
 */
export function FormMessage({ state }: { state: ActionState }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useActionResult(state, (result) => {
    if (result.status === "error") ref.current?.focus();
  });

  if (state.status === "idle" || !state.message) return null;
  const isError = state.status === "error";
  return (
    <p
      ref={ref}
      tabIndex={-1}
      role={isError ? "alert" : "status"}
      className={`rounded-lg border px-3 py-2 text-sm font-medium ${
        isError ? "border-danger text-danger" : "border-border text-text"
      }`}
    >
      {state.message}
    </p>
  );
}
