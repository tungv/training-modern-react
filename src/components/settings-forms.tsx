"use client";

import { useActionState } from "react";
import { createLabel, savePreferences } from "@/lib/actions/settings";
import { DENSITIES, IDLE, THEMES } from "@/lib/types";
import { usePreferences } from "@/state/preferences";
import { Field, FormMessage, SubmitButton } from "./form-parts";

const NAMES: Record<string, string> = {
  system: "Match my device",
  light: "Light",
  dark: "Dark",
  comfortable: "Comfortable",
  compact: "Compact",
};

function RadioGroup({
  legend,
  name,
  options,
  current,
}: {
  legend: string;
  name: string;
  options: readonly string[];
  current: string;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="pb-1 text-sm font-medium">{legend}</legend>
      {options.map((option) => (
        <label key={option} className="flex cursor-pointer items-center gap-2">
          <input
            type="radio"
            name={name}
            value={option}
            defaultChecked={option === current}
            className="size-4 accent-(--accent)"
          />
          {NAMES[option]}
        </label>
      ))}
    </fieldset>
  );
}

/** Reads the saved preferences from context (a promise unwrapped by `use`). */
export function PreferencesForm() {
  const preferences = usePreferences();
  const [state, formAction] = useActionState(savePreferences, IDLE);
  return (
    <form
      action={formAction}
      // Remount with the new defaults once the server has saved them.
      key={`${preferences.theme}.${preferences.density}`}
      className="grid gap-5"
    >
      <FormMessage state={state} />
      <RadioGroup legend="Theme" name="theme" options={THEMES} current={preferences.theme} />
      <RadioGroup legend="Density" name="density" options={DENSITIES} current={preferences.density} />
      <div>
        <SubmitButton pendingLabel="Saving…">Save preferences</SubmitButton>
      </div>
    </form>
  );
}

export function LabelForm() {
  const [state, formAction] = useActionState(createLabel, IDLE);
  return (
    <form action={formAction} className="grid gap-3" noValidate>
      {state.status === "success" && <FormMessage state={state} />}
      <Field label="New label" name="name" state={state}>
        {(control) => (
          <input
            {...control}
            // After a success the field should be empty again.
            key={state.status === "success" ? state.nonce : "name"}
            type="text"
            maxLength={40}
            className="field"
          />
        )}
      </Field>
      <div>
        <SubmitButton pendingLabel="Adding…">Add label</SubmitButton>
      </div>
    </form>
  );
}
