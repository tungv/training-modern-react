import type { Metadata } from "next";
import { Suspense } from "react";
import { LabelForm, PreferencesForm } from "@/components/settings-forms";
import { deleteLabel } from "@/lib/actions/settings";
import { getLabels } from "@/lib/data";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="grid max-w-2xl gap-8 p-4">
      <h1 className="text-xl font-semibold">Settings</h1>

      <section aria-labelledby="appearance" className="grid gap-4">
        <h2 id="appearance" className="text-lg font-semibold">
          Appearance
        </h2>
        <Suspense fallback={<div className="skeleton h-64" role="status" aria-label="Loading preferences" />}>
          <PreferencesForm />
        </Suspense>
      </section>

      <section aria-labelledby="labels" className="grid gap-4">
        <h2 id="labels" className="text-lg font-semibold">
          Labels
        </h2>
        <Suspense fallback={<div className="skeleton h-40" role="status" aria-label="Loading labels" />}>
          <LabelList />
        </Suspense>
        <LabelForm />
      </section>
    </div>
  );
}

async function LabelList() {
  const labels = await getLabels();
  return (
    <ul aria-label="Your labels" className="card divide-y divide-border">
      {labels.map((label) => (
        <li key={label.id} className="flex items-center gap-3 px-4 py-2">
          <span className="grow">{label.name}</span>
          <form action={deleteLabel}>
            <input type="hidden" name="labelId" value={label.id} />
            <button className="btn min-h-9" aria-label={`Delete label ${label.name}`}>
              Delete
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
