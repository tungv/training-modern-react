"use server";

/* eslint-disable @typescript-eslint/no-unused-vars -- TODO(lesson 07): remove this line when the actions are written */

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

/*
 * TODO(lesson 07): write the two Server Actions behind the compose form.
 * The imports and helpers above are what the finished actions use.
 * LESSON.md lists the validation rules and what must happen on success.
 */

export async function sendMessage(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  void formData;
  return {
    status: "error",
    message: "Sending is not implemented yet.",
    nonce: Date.now(),
  };
}

export async function saveDraft(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  void formData;
  return {
    status: "error",
    message: "Saving drafts is not implemented yet.",
    nonce: Date.now(),
  };
}
