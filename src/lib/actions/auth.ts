"use server";

import { redirect } from "next/navigation";
import { ensureMailbox } from "../db";
import { clearSession, userIdFor, writeSession } from "../session";
import type { ActionState } from "../types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signIn(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.name = "Enter your name.";
  if (!email) fieldErrors.email = "Enter your email address.";
  else if (!EMAIL.test(email)) {
    fieldErrors.email = "Enter an email address like name@example.com.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Check the highlighted fields and try again.",
      fieldErrors,
      values: { name, email },
      nonce: Date.now(),
    };
  }

  const user = { id: userIdFor(email), name, email };
  ensureMailbox(user);
  await writeSession(user);
  redirect("/mail/inbox");
}

export async function signOut() {
  await clearSession();
  redirect("/");
}
