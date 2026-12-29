"use client";

import {
  createContext,
  use,
  useId,
  type Dispatch,
  type ReactNode,
} from "react";

/**
 * Which conversations are ticked in the list.
 *
 * This is UI state, so it lives on the client. The data itself still travels
 * the native way: each checkbox is a real <input name="ids"> attached to the
 * toolbar's <form>, so a Server Action receives the selection as FormData.
 *
 * TODO(scenario): this module has been hollowed out. See SCENARIO.md.
 */

type State = { selected: ReadonlySet<string>; anchor: string | null };

export type SelectionAction =
  | { type: "toggle"; id: string }
  | { type: "range"; id: string; order: readonly string[] }
  | { type: "all"; ids: readonly string[] }
  | { type: "clear" };

export function selectionReducer(state: State, action: SelectionAction): State {
  // TODO(scenario): handle every action type.
  void action;
  return state;
}

type Selection = {
  /** Id of the toolbar <form>; checkboxes point at it with `form={formId}`. */
  formId: string;
  /** Ids of the conversations on screen, in display order. */
  ids: readonly string[];
  /** The ticked conversations. Never contains an id that is not on screen. */
  selected: ReadonlySet<string>;
  dispatch: Dispatch<SelectionAction>;
};

const SelectionContext = createContext<Selection | null>(null);

const NOTHING: ReadonlySet<string> = new Set();

export function SelectionProvider({
  ids,
  children,
}: {
  ids: readonly string[];
  children: ReactNode;
}) {
  const formId = useId();
  // TODO(scenario): hold the selection in state and provide the real thing.
  const value: Selection = {
    formId,
    ids,
    selected: NOTHING,
    dispatch: () => {},
  };
  return <SelectionContext value={value}>{children}</SelectionContext>;
}

export function useSelection() {
  const selection = use(SelectionContext);
  if (!selection) {
    throw new Error("useSelection must be used inside <SelectionProvider>");
  }
  return selection;
}
