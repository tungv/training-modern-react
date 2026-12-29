"use client";

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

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

export function toastReducer(state: Toast[], action: ToastAction): Toast[] {
  switch (action.type) {
    case "add":
      return [...state, action.toast].slice(-MAX_VISIBLE);
    case "dismiss":
      return state.filter((toast) => toast.id !== action.id);
  }
}

type ToastApi = {
  notify: (toast: Omit<Toast, "id" | "tone"> & { tone?: Toast["tone"] }) => void;
  dismiss: (id: number) => void;
};

const ToastStateContext = createContext<Toast[]>([]);
const ToastApiContext = createContext<ToastApi | null>(null);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const notify = useCallback<ToastApi["notify"]>((toast) => {
    dispatch({
      type: "add",
      toast: { tone: "info", ...toast, id: nextId++ },
    });
  }, []);
  const dismiss = useCallback((id: number) => {
    dispatch({ type: "dismiss", id });
  }, []);
  const api = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <ToastApiContext value={api}>
      <ToastStateContext value={toasts}>{children}</ToastStateContext>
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
