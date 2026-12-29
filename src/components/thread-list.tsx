import Link from "next/link";
import { getLabels, getRequestTime, listThreads } from "@/lib/data";
import type { ThreadQuery } from "@/lib/db";
import { formatFullDate, formatListDate } from "@/lib/format";
import { SelectionProvider } from "@/state/selection";
import { BulkToolbar } from "./bulk-toolbar";
import { SelectCheckbox } from "./select-checkbox";
import { StarButton } from "./star-button";

function pageHref(query: ThreadQuery, page: number) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.label) params.set("label", query.label);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return `/mail/${query.folder}${search ? `?${search}` : ""}`;
}

/**
 * A Server Component that fetches its own data. It is rendered inside a
 * <Suspense> boundary (see app/mail/[folder]/page.tsx), so the page shell is
 * sent first and this list streams in when the query finishes.
 */
export async function ThreadList({ query }: { query: ThreadQuery }) {
  // Start both reads before awaiting either: no request waterfall.
  const [threads, labels, now] = await Promise.all([
    listThreads(query),
    getLabels(),
    getRequestTime(),
  ]);
  const labelNames = new Map(labels.map((label) => [label.id, label.name]));
  const { items, total, page, pageCount } = threads;

  return (
    // Not keyed, and rendered even when the list is empty: the toolbar must
    // stay mounted across re-renders to receive the result of its own action.
    <SelectionProvider ids={items.map((item) => item.id)}>
      <BulkToolbar folder={query.folder} />
      {/*
        TODO(lesson 01): describe this part of the UI.

        1. When `items` is empty, say so: "Nothing here yet.", or
           `No conversations match “${query.q}”.` when the user searched.
        2. Render one <li> per conversation inside the list below.

        Everything you need is already imported or computed above:
        `items`, `labelNames`, `now`, <SelectCheckbox>, <StarButton>, <Link>,
        `formatListDate` and `formatFullDate`. See LESSON.md for what a row
        must contain.
      */}
      <ul aria-label="Conversations"></ul>
      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
      >
        <p className="text-muted">
          Page {page} of {pageCount} · {total}{" "}
          {total === 1 ? "conversation" : "conversations"}
        </p>
        <div className="flex gap-2">
          {page > 1 && (
            <Link href={pageHref(query, page - 1)} className="btn" rel="prev">
              Newer
            </Link>
          )}
          {page < pageCount && (
            <Link href={pageHref(query, page + 1)} className="btn" rel="next">
              Older
            </Link>
          )}
        </div>
      </nav>
    </SelectionProvider>
  );
}

export function ThreadListSkeleton() {
  return (
    <div role="status" aria-label="Loading conversations">
      <div className="h-12 border-b border-border" />
      <ul aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <li
            key={index}
            className="flex h-[calc(2.5rem+2*var(--row-py))] items-center gap-4 border-b border-border px-5"
          >
            <span className="skeleton size-4" />
            <span className="skeleton size-4" />
            <span className="skeleton hidden h-4 w-36 sm:block" />
            <span className="skeleton h-4 grow" />
            <span className="skeleton h-4 w-12" />
          </li>
        ))}
      </ul>
    </div>
  );
}
