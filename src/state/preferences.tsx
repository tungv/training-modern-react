"use client";

import { createContext, use, type ReactNode } from "react";
import type { Preferences } from "@/lib/types";

/**
 * Preferences come from a cookie, which only the server can read reliably.
 * The layout starts that read and hands the *promise* to this provider
 * without awaiting it, so nothing above a <Suspense> boundary has to wait.
 * Client Components unwrap it with `use()`.
 */

const PreferencesContext = createContext<Promise<Preferences> | null>(null);

export function PreferencesProvider({
  preferences,
  children,
}: {
  preferences: Promise<Preferences>;
  children: ReactNode;
}) {
  return (
    <PreferencesContext value={preferences}>{children}</PreferencesContext>
  );
}

/** Suspends until the cookie has been read: render inside <Suspense>. */
export function usePreferences() {
  const preferences = use(PreferencesContext);
  if (!preferences) {
    throw new Error("usePreferences must be used inside <PreferencesProvider>");
  }
  return use(preferences);
}

/**
 * Keeps <html data-theme data-density> in sync after a client-side update.
 * (On a full page load the inline script in the root layout does this before
 * first paint.)
 */
export function ApplyPreferences() {
  // TODO(lesson 04): <html> lives outside anything this component renders.
  // Synchronise it: theme "system" means no data-theme attribute at all;
  // "light" and "dark" set it; data-density is always set.
  const { theme, density } = usePreferences();
  void theme;
  void density;
  return null;
}
