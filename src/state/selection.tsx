"use client";

import {
  createContext,
  use,
  useId,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";

/**
 * Which conversations are ticked in the list.
 *
 * This is UI state, so it lives in a reducer on the client. The data itself
 * still travels the native way: each checkbox is a real <input name="ids">
 * attached to the toolbar's <form>, so a Server Action receives the selection
 * as FormData even before (or without) JavaScript.
 */

type State = { selected: ReadonlySet<string>; anchor: string | null };

export type SelectionAction =
  | { type: "toggle"; id: string }
  | { type: "range"; id: string; order: readonly string[] }
  | { type: "all"; ids: readonly string[] }
  | { type: "clear" };

export function selectionReducer(state: State, action: SelectionAction): State {
  switch (action.type) {
    case "toggle": {
      const selected = new Set(state.selected);
      if (!selected.delete(action.id)) selected.add(action.id);
      return { selected, anchor: action.id };
    }
    case "range": {
      // Shift-click: select everything between the last click and this one.
      const from = action.order.indexOf(state.anchor ?? action.id);
      const to = action.order.indexOf(action.id);
      const selected = new Set(state.selected);
      for (const id of action.order.slice(
        Math.min(from, to),
        Math.max(from, to) + 1,
      )) {
        selected.add(id);
      }
      return { selected, anchor: action.id };
    }
    case "all":
      return { selected: new Set(action.ids), anchor: null };
    case "clear":
      return { selected: new Set(), anchor: null };
  }
}

type Selection = {
  /** Id of the toolbar <form>; checkboxes point at it with `form={formId}`. */
  formId: string;
  ids: readonly string[];
  selected: ReadonlySet<string>;
  dispatch: Dispatch<SelectionAction>;
};

const SelectionContext = createContext<Selection | null>(null);

const EMPTY: State = { selected: new Set(), anchor: null };

export function SelectionProvider({
  ids,
  children,
}: {
  ids: readonly string[];
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(selectionReducer, EMPTY);
  const formId = useId();
  // Rows can disappear after an action (archived, deleted...). Deriving the
  // visible selection during render means stale ids never need "syncing".
  const idsKey = ids.join();
  const value = useMemo(() => {
    const visible = idsKey.split(",");
    const selected = new Set(visible.filter((id) => state.selected.has(id)));
    return { formId, ids: visible, selected, dispatch };
  }, [formId, idsKey, state.selected]);
  return <SelectionContext value={value}>{children}</SelectionContext>;
}

export function useSelection() {
  const selection = use(SelectionContext);
  if (!selection) {
    throw new Error("useSelection must be used inside <SelectionProvider>");
  }
  return selection;
}
