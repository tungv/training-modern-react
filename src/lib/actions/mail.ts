"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { countsTag, requireUser } from "../data";
import {
  addReply,
  deleteThreads,
  moveThreads,
  restoreThreads,
  setStarred,
  setThreadLabels,
  setUnread,
} from "../db";
import { isFolder, type ActionState } from "../types";
import { setFlash } from "./flash";

function plural(count: number) {
  return count === 1 ? "1 conversation" : `${count} conversations`;
}

async function applyIntent(userId: string, intent: string, ids: string[]) {
  switch (intent) {
    case "archive":
      return {
        changed: await moveThreads(userId, ids, "archive"),
        verb: "archived",
        undoable: true,
      };
    case "trash":
      return {
        changed: await moveThreads(userId, ids, "trash"),
        verb: "moved to Trash",
        undoable: true,
      };
    case "inbox":
      return {
        changed: await moveThreads(userId, ids, "inbox"),
        verb: "moved to Inbox",
        undoable: true,
      };
    case "read":
      return {
        changed: await setUnread(userId, ids, false),
        verb: "marked as read",
        undoable: false,
      };
    case "unread":
      return {
        changed: await setUnread(userId, ids, true),
        verb: "marked as unread",
        undoable: false,
      };
    case "delete":
      return {
        changed: await deleteThreads(userId, ids),
        verb: "deleted forever",
        undoable: false,
      };
    default:
      return null;
  }
}

/** Toolbar above the conversation list. One form, one button per intent. */
export async function bulkAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const ids = formData.getAll("ids").map(String);
  const intent = String(formData.get("intent") ?? "");

  if (ids.length === 0) {
    return {
      status: "error",
      message: "Select at least one conversation first.",
      nonce: Date.now(),
    };
  }
  const result = await applyIntent(user.id, intent, ids);
  if (!result) {
    return { status: "error", message: "Unknown action.", nonce: Date.now() };
  }

  // The sidebar counts are cached; expire them so this response already
  // carries the new numbers (read-your-own-writes).
  updateTag(countsTag(user.id));
  return {
    status: "success",
    message: `${plural(result.changed.length)} ${result.verb}.`,
    undoIds: result.undoable ? result.changed : undefined,
    nonce: Date.now(),
  };
}

/** "Undo" in a toast. */
export async function undoMove(formData: FormData) {
  const user = await requireUser();
  await restoreThreads(user.id, formData.getAll("ids").map(String));
  updateTag(countsTag(user.id));
}

export async function toggleStar(formData: FormData) {
  const user = await requireUser();
  await setStarred(
    user.id,
    String(formData.get("threadId")),
    formData.get("starred") === "true",
  );
  updateTag(countsTag(user.id));
}

/** Called from an effect when an unread conversation is opened. */
export async function markRead(threadId: string) {
  const user = await requireUser();
  await setUnread(user.id, [threadId], false);
  updateTag(countsTag(user.id));
}

/** Buttons on the conversation page. Leaves the page, so it redirects. */
export async function threadAction(formData: FormData) {
  const user = await requireUser();
  const threadId = String(formData.get("threadId"));
  const folder = String(formData.get("folder"));
  const result = await applyIntent(
    user.id,
    String(formData.get("intent")),
    [threadId],
  );
  if (!result) return;

  updateTag(countsTag(user.id));
  await setFlash(`Conversation ${result.verb}.`);
  redirect(`/mail/${isFolder(folder) ? folder : "inbox"}`);
}

export async function updateLabels(formData: FormData) {
  const user = await requireUser();
  await setThreadLabels(
    user.id,
    String(formData.get("threadId")),
    formData.getAll("labelIds").map(String),
  );
  // Nothing cached depends on a conversation's labels: re-render is enough.
  refresh();
}

export async function sendReply(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) {
    return {
      status: "error",
      message: "Your reply is empty.",
      fieldErrors: { body: "Write a reply before sending." },
      nonce: Date.now(),
    };
  }
  const threadId = await addReply(user.id, String(formData.get("threadId")), body);
  if (!threadId) {
    return {
      status: "error",
      message: "This conversation no longer exists.",
      values: { body },
      nonce: Date.now(),
    };
  }
  refresh();
  return { status: "success", message: "Reply sent.", nonce: Date.now() };
}
