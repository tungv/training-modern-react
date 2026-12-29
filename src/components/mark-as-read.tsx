"use client";

import { useEffect } from "react";
import { markRead } from "@/lib/actions/mail";

/**
 * Opening an unread conversation marks it read. That is a mutation, and
 * mutations do not belong in rendering, so the page renders this component
 * and the Server Action is called from an effect once it is on screen.
 */
export function MarkAsRead({ threadId }: { threadId: string }) {
  useEffect(() => {
    void markRead(threadId);
  }, [threadId]);
  return null;
}
