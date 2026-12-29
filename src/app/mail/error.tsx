"use client";

/** Error boundary for everything inside the mail shell. Must be a Client Component. */
export default function MailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="grid gap-3 p-8">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-muted">
        {error.digest
          ? `We could not load this page (reference ${error.digest}).`
          : "We could not load this page."}
      </p>
      <div>
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
      </div>
    </div>
  );
}
