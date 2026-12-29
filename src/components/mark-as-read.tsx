"use client";

import { markRead } from "@/lib/actions/mail";

/**
 * Opening an unread conversation marks it read. That is a mutation, and
 * mutations do not belong in rendering, so the page renders this component
 * and the Server Action is called from an effect once it is on screen.
 */
export function MarkAsRead({ threadId }: { threadId: string }) {
  // TODO(lesson 04): call the `markRead` Server Action once this component
  // is on screen. Not during rendering: rendering must stay free of side
  // effects.
  void markRead;
  void threadId;
  return null;
}
