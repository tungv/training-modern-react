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
  if (query.unread) params.set("unread", "1");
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
      <nav
        aria-label="Filter conversations"
        className="flex gap-2 border-b border-border px-4 py-2 text-sm"
      >
        {[
          { name: "All", unread: false },
          { name: "Unread", unread: true },
        ].map((option) => {
          const current = Boolean(query.unread) === option.unread;
          return (
            <Link
              key={option.name}
              // Page 1: the other view has a different number of pages.
              href={pageHref({ ...query, unread: option.unread }, 1)}
              aria-current={current ? "true" : undefined}
              className={`rounded-full px-3 py-1 ${
                current ? "bg-surface-2 font-semibold" : "text-muted hover:bg-surface-2"
              }`}
            >
              {option.name}
            </Link>
          );
        })}
      </nav>
      {items.length === 0 && (
        <p className="px-4 py-16 text-center text-muted">
          {query.unread
            ? "No unread conversations."
            : query.q
              ? `No conversations match “${query.q}”.`
              : "Nothing here yet."}
        </p>
      )}
      <ul aria-label="Conversations">
        {items.map((thread) => (
          <li
            key={thread.id}
            className="flex items-center border-b border-border px-2 py-(--row-py) hover:bg-surface-2/60"
          >
            <SelectCheckbox id={thread.id} subject={thread.subject} />
            <StarButton
              threadId={thread.id}
              starred={thread.starred}
              subject={thread.subject}
            />
            <Link
              href={
                query.folder === "drafts"
                  ? `/mail/compose?draft=${thread.id}`
                  : `/mail/${query.folder}/${thread.id}`
              }
              // Opening a conversation is a step deeper: slide that way.
              transitionTypes={["nav-forward"]}
              className={`grid min-w-0 grow grid-cols-[minmax(0,1fr)] gap-x-3 px-2 py-1 sm:grid-cols-[11rem_minmax(0,1fr)_auto] ${
                thread.unread ? "font-semibold" : ""
              }`}
            >
              {/* `relative` so the clipped box also contains the sr-only spans. */}
              <span className="relative truncate">
                {thread.unread && <span className="sr-only">Unread. </span>}
                {thread.participants}
                {thread.messageCount > 1 && (
                  <span className="font-normal text-muted">
                    {" "}
                    <span aria-hidden="true">{thread.messageCount}</span>
                    <span className="sr-only">
                      ({thread.messageCount} messages)
                    </span>
                  </span>
                )}
              </span>
              <span className="flex min-w-0 items-baseline gap-2">
                <span className="max-w-full shrink-0 truncate md:max-w-[60%]">{thread.subject}</span>
                {thread.labelIds.map((id) => (
                  <span
                    key={id}
                    className="hidden shrink-0 rounded bg-surface-2 px-1.5 text-xs font-medium lg:inline"
                  >
                    {labelNames.get(id)}
                  </span>
                ))}
                <span className="hidden truncate font-normal text-muted md:inline">
                  {thread.snippet}
                </span>
              </span>
              <time
                dateTime={thread.updatedAt}
                title={formatFullDate(thread.updatedAt)}
                className="text-sm font-normal tabular-nums text-muted"
              >
                {formatListDate(thread.updatedAt, now)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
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
