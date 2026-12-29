"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { labelsTag, requireUser } from "../data";
import { addLabel, removeLabel } from "../db";
import {
  PREFS_COOKIE,
  parsePreferences,
  type ActionState,
} from "../types";

export async function savePreferences(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireUser();
  const preferences = parsePreferences(
    `${formData.get("theme")}.${formData.get("density")}`,
  );
  // Not HTTP-only on purpose: an inline script in the root layout reads it
  // before first paint so the saved theme never flashes.
  (await cookies()).set(
    PREFS_COOKIE,
    `${preferences.theme}.${preferences.density}`,
    { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" },
  );
  return {
    status: "success",
    message: "Preferences saved.",
    nonce: Date.now(),
  };
}

export async function createLabel(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();

  let error = "";
  if (!name) error = "Enter a label name.";
  else if (name.length > 24) error = "Keep label names under 24 characters.";

  const label = error ? null : await addLabel(user.id, name);
  if (!error && !label) error = `A label like "${name}" already exists.`;
  if (error) {
    return {
      status: "error",
      message: error,
      fieldErrors: { name: error },
      values: { name },
      nonce: Date.now(),
    };
  }

  updateTag(labelsTag(user.id));
  return {
    status: "success",
    message: `Label "${name}" created.`,
    nonce: Date.now(),
  };
}

export async function deleteLabel(formData: FormData) {
  const user = await requireUser();
  await removeLabel(user.id, String(formData.get("labelId")));
  updateTag(labelsTag(user.id));
}
