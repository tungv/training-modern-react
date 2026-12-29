"use client";

import { useSelection } from "@/state/selection";

const boxClass = "size-4 cursor-pointer accent-(--accent)";

/** One row's checkbox. A real input, submitted with the toolbar's form. */
export function SelectCheckbox({ id, subject }: { id: string; subject: string }) {
  const { formId, ids, selected, dispatch } = useSelection();
  return (
    <label className="grid size-10 shrink-0 cursor-pointer place-items-center">
      <span className="sr-only">Select conversation: {subject}</span>
      <input
        type="checkbox"
        name="ids"
        value={id}
        form={formId}
        checked={selected.has(id)}
        onChange={(event) => {
          const shift = (event.nativeEvent as MouseEvent).shiftKey;
          dispatch(
            shift ? { type: "range", id, order: ids } : { type: "toggle", id },
          );
        }}
        className={boxClass}
      />
    </label>
  );
}

export function SelectAllCheckbox() {
  const { ids, selected, dispatch } = useSelection();
  const all = ids.length > 0 && selected.size === ids.length;
  const some = selected.size > 0 && !all;

  // TODO(lesson 04): when `some` is true the box must show the "mixed" state.
  // `indeterminate` exists only as a DOM property, not an HTML attribute, so
  // JSX cannot set it for you.
  void some;

  return (
    <label className="grid size-10 shrink-0 cursor-pointer place-items-center">
      <span className="sr-only">Select all conversations on this page</span>
      <input
        type="checkbox"
        checked={all}
        onChange={() => dispatch(all ? { type: "clear" } : { type: "all", ids })}
        className={boxClass}
      />
    </label>
  );
}
