"use client";

import { createContext, use, type ReactNode } from "react";

/**
 * Transient notifications ("3 conversations archived. Undo").
 * State and dispatch live in separate contexts so that components which only
 * *send* toasts do not re-render every time one appears or disappears.
 */

export type Toast = {
  id: number;
  message: string;
  tone: "info" | "error";
  /** Conversation ids an "Undo" button can put back. */
  undoIds?: string[];
};

type ToastAction =
  | { type: "add"; toast: Toast }
  | { type: "dismiss"; id: number };

const MAX_VISIBLE = 3;

// TODO(lesson 03): this module is a shell. The types and the hooks' names are
// the contract the rest of the app relies on; the logic is yours to write.

export function toastReducer(state: Toast[], action: ToastAction): Toast[] {
  // TODO: "add" appends a toast and keeps only the newest MAX_VISIBLE;
  // "dismiss" removes the toast with that id.
  void action;
  return state;
}

type ToastApi = {
  notify: (toast: Omit<Toast, "id" | "tone"> & { tone?: Toast["tone"] }) => void;
  dismiss: (id: number) => void;
};

const ToastStateContext = createContext<Toast[]>([]);
const ToastApiContext = createContext<ToastApi | null>(null);

const NOT_IMPLEMENTED: ToastApi = { notify: () => {}, dismiss: () => {} };

export function ToastProvider({ children }: { children: ReactNode }) {
  // TODO: hold the toasts in a reducer, and provide the list and the API
  // (`notify`, `dismiss`) through the two contexts above. `notify` gives each
  // toast a unique id and defaults `tone` to "info". The API object must keep
  // its identity between renders: see LESSON.md for why that matters here.
  return (
    <ToastApiContext value={NOT_IMPLEMENTED}>
      <ToastStateContext value={[]}>{children}</ToastStateContext>
    </ToastApiContext>
  );
}

export function useToasts() {
  return use(ToastStateContext);
}

export function useToastApi() {
  const api = use(ToastApiContext);
  if (!api) throw new Error("useToastApi must be used inside <ToastProvider>");
  return api;
}
