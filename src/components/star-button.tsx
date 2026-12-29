"use client";

import { useOptimistic } from "react";
import { toggleStar } from "@/lib/actions/mail";
import { StarIcon } from "./icons";

/**
 * Optimistic UI: the star flips the instant it is pressed, while the Server
 * Action runs in the background. `useOptimistic` shows the optimistic value
 * only while the action is pending, then falls back to the `starred` prop,
 * which by then is the fresh value from the server (or the old one, if the
 * action failed).
 */
export function StarButton({
  threadId,
  starred,
  subject,
}: {
  threadId: string;
  starred: boolean;
  subject: string;
}) {
  const [optimisticStarred, setOptimisticStarred] = useOptimistic(starred);

  return (
    <form
      action={async (formData) => {
        setOptimisticStarred(!optimisticStarred);
        await toggleStar(formData);
      }}
    >
      <input type="hidden" name="threadId" value={threadId} />
      <input type="hidden" name="starred" value={String(!optimisticStarred)} />
      <button
        aria-pressed={optimisticStarred}
        aria-label={`Star conversation: ${subject}`}
        className={`grid size-10 cursor-pointer place-items-center rounded-full hover:bg-surface-2 ${
          optimisticStarred ? "text-accent" : "text-muted"
        }`}
      >
        <StarIcon filled={optimisticStarred} />
      </button>
    </form>
  );
}
