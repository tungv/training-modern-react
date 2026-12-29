"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SearchIcon } from "./icons";

/**
 * Search is a plain GET form: the query lives in the URL (?q=), which makes
 * results linkable, bookmarkable and server-rendered. `next/form` upgrades the
 * submit to a client-side navigation when JavaScript is available.
 */
function SearchInput({ defaultValue }: { defaultValue?: string }) {
  return (
    <input
      type="search"
      name="q"
      // Remount when the URL's query changes so the box follows the URL.
      key={defaultValue}
      defaultValue={defaultValue}
      aria-label="Search mail"
      placeholder="Search mail"
      className="field pl-10"
    />
  );
}

function SearchInputFromUrl() {
  return <SearchInput defaultValue={useSearchParams().get("q") ?? ""} />;
}

export function SearchForm() {
  return (
    <Form action="/mail/all" role="search" className="relative w-full max-w-xl">
      <span className="pointer-events-none absolute left-3 top-2.5 text-muted">
        <SearchIcon />
      </span>
      <Suspense fallback={<SearchInput />}>
        <SearchInputFromUrl />
      </Suspense>
    </Form>
  );
}
