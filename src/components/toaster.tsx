"use client";

import { useEffect, useState } from "react";
import { undoMove } from "@/lib/actions/mail";
import { useToastApi, useToasts, type Toast } from "@/state/toasts";
import { ActionButton } from "./action-button";
import { CloseIcon } from "./icons";

const VISIBLE_FOR_MS = 8000;

function ToastItem({ toast }: { toast: Toast }) {
  const { dismiss } = useToastApi();
  const [paused, setPaused] = useState(false);

  // Auto-dismiss, but never while the pointer or keyboard focus is on it.
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismiss(toast.id), VISIBLE_FOR_MS);
    return () => clearTimeout(timer);
  }, [paused, dismiss, toast.id]);

  return (
    <li
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`card flex items-center gap-3 px-4 py-2.5 text-sm shadow-lg ${
        toast.tone === "error" ? "border-danger" : ""
      }`}
    >
      <span className="grow">{toast.message}</span>
      {toast.undoIds && toast.undoIds.length > 0 && (
        <ActionButton
          action={async () => {
            const formData = new FormData();
            for (const id of toast.undoIds ?? []) formData.append("ids", id);
            await undoMove(formData);
            dismiss(toast.id);
          }}
          pendingLabel="Undoing…"
          className="cursor-pointer font-semibold text-accent underline underline-offset-2 aria-disabled:cursor-progress aria-disabled:opacity-70"
        >
          Undo
        </ActionButton>
      )}
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss notification"
        className="-mr-2 grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2"
      >
        <CloseIcon />
      </button>
    </li>
  );
}

/**
 * The live region is always in the DOM (even when empty): screen readers only
 * announce changes to regions they already know about.
 */
export function Toaster() {
  const toasts = useToasts();
  return (
    <section
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
    >
      <ul
        aria-live="polite"
        className="pointer-events-auto grid w-full max-w-md gap-2"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </ul>
    </section>
  );
}
