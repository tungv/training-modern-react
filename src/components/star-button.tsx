"use client";

import { toggleStar } from "@/lib/actions/mail";
import { StarIcon } from "./icons";

/**
 * TODO(lesson 08): this works, but the star only changes once the server has
 * answered. On a slow connection that feels broken. Make the star flip the
 * instant it is pressed, and settle on the server's answer afterwards.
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
  return (
    <form action={toggleStar}>
      <input type="hidden" name="threadId" value={threadId} />
      <input type="hidden" name="starred" value={String(!starred)} />
      <button
        aria-pressed={starred}
        aria-label={`Star conversation: ${subject}`}
        className={`grid size-10 cursor-pointer place-items-center rounded-full hover:bg-surface-2 ${
          starred ? "text-accent" : "text-muted"
        }`}
      >
        <StarIcon filled={starred} />
      </button>
    </form>
  );
}
