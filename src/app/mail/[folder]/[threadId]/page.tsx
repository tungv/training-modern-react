import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import { MarkAsRead } from "@/components/mark-as-read";
import { ReplyForm } from "@/components/reply-form";
import { StarButton } from "@/components/star-button";
import { threadAction, updateLabels } from "@/lib/actions/mail";
import {
  getLabels,
  getRelatedThreads,
  getRequestTime,
  getThread,
} from "@/lib/data";
import { formatFullDate, formatListDate } from "@/lib/format";
import { FOLDER_TITLES, isFolder } from "@/lib/types";
import { DIRECTIONAL } from "@/lib/view-transitions";

type Props = PageProps<"/mail/[folder]/[threadId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { threadId } = await params;
  const thread = await getThread(threadId);
  return { title: thread?.subject ?? "Conversation not found" };
}

/**
 * Two sibling <Suspense> boundaries: the conversation (fast) and "related
 * conversations" (slow on purpose). They load in parallel and each appears as
 * soon as it is ready, so the slow one never holds back the one people came
 * here to read.
 *
 * <ViewTransition> adds motion with meaning. The page slides in from the
 * side the user is travelling towards (the links say which: see
 * `transitionTypes` on the row link and on "Back to …"), and the
 * conversation rises into the place its skeleton leaves.
 */
export default function ThreadPage({ params }: Props) {
  return (
    <ViewTransition enter={DIRECTIONAL} exit={DIRECTIONAL} default="none">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 p-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <Suspense
          fallback={
            <ViewTransition exit="slide-down" default="none">
              <ConversationSkeleton />
            </ViewTransition>
          }
        >
          <ViewTransition enter="slide-up" default="none">
            <Conversation params={params} />
          </ViewTransition>
        </Suspense>
        <aside
          aria-labelledby="related-heading"
          className="grid content-start gap-3"
        >
          <h2
            id="related-heading"
            className="text-sm font-semibold uppercase tracking-wide text-muted"
          >
            Related conversations
          </h2>
          <Suspense
            fallback={
              <ViewTransition exit="slide-down" default="none">
                <RelatedSkeleton />
              </ViewTransition>
            }
          >
            <ViewTransition enter="slide-up" default="none">
              <Related params={params} />
            </ViewTransition>
          </Suspense>
        </aside>
      </div>
    </ViewTransition>
  );
}

async function Conversation({ params }: Pick<Props, "params">) {
  const { folder, threadId } = await params;
  // TODO(lesson 10): an unknown address is not a crash.
  if (!isFolder(folder)) throw new Error(`Unknown folder: ${folder}`);
  const [thread, labels] = await Promise.all([
    getThread(threadId),
    getLabels(),
  ]);
  if (!thread) throw new Error(`No conversation with id ${threadId}`);

  const intents =
    thread.location === "trash"
      ? [["inbox", "Move to Inbox"]]
      : [
          thread.location === "archive"
            ? ["inbox", "Move to Inbox"]
            : ["archive", "Archive"],
          ["trash", "Move to Trash"],
          ["unread", "Mark as unread"],
        ];

  return (
    <article className="grid min-w-0 content-start gap-4">
      {thread.unread && <MarkAsRead threadId={thread.id} />}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/mail/${folder}`}
          transitionTypes={["nav-back"]}
          className="btn"
        >
          <ArrowLeftIcon />
          Back to {FOLDER_TITLES[folder]}
        </Link>
        {/* One form, several buttons: the pressed button's value is the intent. */}
        <form action={threadAction} className="flex flex-wrap gap-2">
          <input type="hidden" name="threadId" value={thread.id} />
          <input type="hidden" name="folder" value={folder} />
          {intents.map(([intent, text]) => (
            <button key={intent} name="intent" value={intent} className="btn">
              {text}
            </button>
          ))}
        </form>
      </div>

      <div className="flex items-start gap-1">
        <h1 className="grow text-2xl font-semibold">
          {thread.subject || "(no subject)"}
        </h1>
        <StarButton
          threadId={thread.id}
          starred={thread.starred}
          subject={thread.subject}
        />
      </div>

      <details className="card px-4 py-2">
        <summary className="cursor-pointer text-sm font-medium">
          Labels:{" "}
          {labels
            .filter((label) => thread.labelIds.includes(label.id))
            .map((label) => label.name)
            .join(", ") || "none"}
        </summary>
        <form
          action={updateLabels}
          className="flex flex-wrap items-center gap-4 py-3"
        >
          <input type="hidden" name="threadId" value={thread.id} />
          {labels.map((label) => (
            <label
              key={label.id}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="checkbox"
                name="labelIds"
                value={label.id}
                defaultChecked={thread.labelIds.includes(label.id)}
                className="size-4 accent-(--accent)"
              />
              {label.name}
            </label>
          ))}
          <button className="btn">Save labels</button>
        </form>
      </details>

      <ol aria-label="Messages" className="grid gap-3">
        {thread.messages.map((message) => (
          <li key={message.id} className="card p-4">
            <header className="flex flex-wrap items-baseline gap-x-3 pb-3">
              <p className="font-semibold">{message.from.name}</p>
              <p className="text-sm text-muted">
                to {message.to.map((person) => person.name).join(", ")}
              </p>
              <time
                dateTime={message.sentAt}
                className="ml-auto text-sm text-muted"
              >
                {formatFullDate(message.sentAt)}
              </time>
            </header>
            <div className="grid max-w-prose gap-3 whitespace-pre-line">
              {message.body.split("\n\n").map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </li>
        ))}
      </ol>

      {thread.location !== "trash" && <ReplyForm threadId={thread.id} />}
    </article>
  );
}

async function Related({ params }: Pick<Props, "params">) {
  const { threadId } = await params;
  const [related, now] = await Promise.all([
    getRelatedThreads(threadId),
    getRequestTime(),
  ]);
  if (related.length === 0) {
    return (
      <p className="text-sm text-muted">
        No other conversations with these people.
      </p>
    );
  }
  return (
    <ul className="grid gap-2">
      {related.map((thread) => (
        <li key={thread.id}>
          <Link
            href={`/mail/all/${thread.id}`}
            className="card block px-3 py-2 hover:bg-surface-2"
          >
            <span className="block truncate text-sm font-medium">
              {thread.subject}
            </span>
            <span className="block text-xs text-muted">
              {thread.participants} · {formatListDate(thread.updatedAt, now)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ConversationSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading conversation"
      className="grid content-start gap-4"
    >
      <div className="skeleton h-10 w-72" />
      <div className="skeleton h-8 w-2/3" />
      <div className="skeleton h-10" />
      <div className="skeleton h-44" />
      <div className="skeleton h-44" />
    </div>
  );
}

function RelatedSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading related conversations"
      className="grid gap-2"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="skeleton h-14" />
      ))}
    </div>
  );
}
