"use client";

import type { ComponentProps } from "react";

/**
 * A button that takes an `action` instead of an `onClick`.
 *
 * The caller says *what* should happen; this component owns *how the wait is
 * shown*. The action runs inside a Transition, so React keeps the current
 * screen interactive while it is pending and `pending` stays true until the
 * action, and every update it caused, has finished. Nobody using this button
 * has to write a loading flag again.
 *
 * While pending the button stays focusable (aria-disabled, not disabled) and
 * ignores further presses, so an impatient double-click runs the action once.
 */
export function ActionButton({
  action,
  pendingLabel,
  children,
  ...props
}: Omit<ComponentProps<"button">, "onClick" | "type"> & {
  action: () => void | Promise<void>;
  pendingLabel?: string;
}) {
  // TODO(lesson 12): the comment above describes the finished component.
  // Right now the action just runs: nothing shows that it is pending, and
  // nothing stops a second press.
  void pendingLabel;
  return (
    <button type="button" onClick={() => void action()} {...props}>
      {children}
    </button>
  );
}
