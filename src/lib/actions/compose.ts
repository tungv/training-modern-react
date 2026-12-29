"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { countsTag, requireUser } from "../data";
import { saveThread } from "../db";
import type { ActionState } from "../types";
import { setFlash } from "./flash";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function read(formData: FormData) {
  return {
    to: String(formData.get("to") ?? "").trim(),
    subject: String(formData.get("subject") ?? "").trim(),
    body: String(formData.get("body") ?? "").trim(),
    draftId: String(formData.get("draftId") ?? ""),
  };
}

function invalidRecipients(to: string) {
  return to
    .split(",")
    .map((email) => email.trim())
    .filter((email) => email && !EMAIL.test(email));
}

export async function sendMessage(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const { draftId, ...values } = read(formData);

  const fieldErrors: Record<string, string> = {};
  const invalid = invalidRecipients(values.to);
  if (!values.to) fieldErrors.to = "Add at least one recipient.";
  else if (invalid.length > 0) {
    fieldErrors.to = `"${invalid[0]}" is not a valid email address.`;
  }
  if (!values.subject) fieldErrors.subject = "Add a subject.";
  else if (values.subject.length > 150) {
    fieldErrors.subject = "Keep the subject under 150 characters.";
  }
  if (!values.body) fieldErrors.body = "Write a message.";

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Your message was not sent. Fix the errors below.",
      fieldErrors,
      values,
      nonce: Date.now(),
    };
  }

  await saveThread(user.id, values, "sent", draftId || undefined);
  updateTag(countsTag(user.id));
  await setFlash("Message sent.");
  redirect("/mail/sent");
}

export async function saveDraft(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const { draftId, ...values } = read(formData);

  if (!values.to && !values.subject && !values.body) {
    return {
      status: "error",
      message: "There is nothing to save yet.",
      values,
      nonce: Date.now(),
    };
  }

  await saveThread(user.id, values, "drafts", draftId || undefined);
  updateTag(countsTag(user.id));
  await setFlash("Draft saved.");
  redirect("/mail/drafts");
}
