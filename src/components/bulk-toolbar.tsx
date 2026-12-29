"use client";

import { useActionState } from "react";
import { bulkAction } from "@/lib/actions/mail";
import { IDLE, type Folder } from "@/lib/types";
import { useSelection } from "@/state/selection";
import { useToastApi } from "@/state/toasts";
import { useActionResult } from "./form-parts";
import { SelectAllCheckbox } from "./select-checkbox";

const INTENTS: Record<string, string> = {
  archive: "Archive",
  trash: "Move to Trash",
  inbox: "Move to Inbox",
  delete: "Delete forever",
  read: "Mark as read",
  unread: "Mark as unread",
};

function intentsFor(folder: Folder) {
  if (folder === "trash") return ["inbox", "delete"];
  if (folder === "archive") return ["inbox", "trash", "read", "unread"];
  if (folder === "drafts") return ["trash"];
  return ["archive", "trash", "read", "unread"];
}

/**
 * One native <form> with several submit buttons. The pressed button's
 * name/value pair ("intent") travels in the FormData together with every
 * ticked checkbox that points at this form (see select-checkbox.tsx), so the
 * Server Action needs no client state at all.
 */
export function BulkToolbar({ folder }: { folder: Folder }) {
  const { formId, selected, dispatch } = useSelection();
  const { notify } = useToastApi();
  const [state, formAction, pending] = useActionState(bulkAction, IDLE);

  // Turn each action result into a toast (with Undo when it can be undone).
  useActionResult(state, (result) => {
    if (!result.message) return;
    notify({
      message: result.message,
      tone: result.status === "error" ? "error" : "info",
      undoIds: result.undoIds,
    });
    if (result.status === "success") dispatch({ type: "clear" });
  });

  return (
    <form
      id={formId}
      action={formAction}
      aria-label="Actions for selected conversations"
      aria-busy={pending}
      className="flex min-h-12 flex-wrap items-center gap-2 border-b border-border px-2 py-1"
    >
      <SelectAllCheckbox />
      {intentsFor(folder).map((intent) => (
        <button
          key={intent}
          name="intent"
          value={intent}
          aria-disabled={pending}
          className="btn min-h-9"
        >
          {INTENTS[intent]}
        </button>
      ))}
      <p className="ml-auto pr-2 text-sm text-muted" aria-live="polite">
        {pending
          ? "Working…"
          : selected.size > 0
            ? `${selected.size} selected`
            : ""}
      </p>
    </form>
  );
}
