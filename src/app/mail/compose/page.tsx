import type { Metadata } from "next";
import { Suspense } from "react";
import { ComposeForm } from "@/components/compose-form";
import { getComposeVersion, getThread } from "@/lib/data";

export const metadata: Metadata = { title: "New message" };

type Props = PageProps<"/mail/compose">;

export default function ComposePage({ searchParams }: Props) {
  return (
    <div className="grid max-w-3xl gap-4 p-4">
      <h1 className="text-xl font-semibold">New message</h1>
      <Suspense
        fallback={
          <div role="status" aria-label="Loading editor" className="skeleton h-112" />
        }
      >
        <Editor searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** Reads ?draft= to continue a saved draft; otherwise starts empty. */
async function Editor({ searchParams }: Pick<Props, "searchParams">) {
  const { draft } = await searchParams;
  const draftId = Array.isArray(draft) ? draft[0] : draft;
  const [thread, version] = await Promise.all([
    draftId ? getThread(draftId) : null,
    getComposeVersion(),
  ]);
  const message = thread?.location === "drafts" ? thread.messages[0] : undefined;

  return (
    <ComposeForm
      // Next.js keeps visited pages mounted but hidden (React <Activity>), so
      // this form would come back with the previous message's text and errors
      // after it was sent. The key changes when a message is sent or saved,
      // which gives a fresh form then, and only then: a half-written message
      // survives a trip to another folder.
      key={message ? thread?.id : `new-${version}`}
      draftId={message ? thread?.id : undefined}
      initial={
        message && {
          to: message.to.map((person) => person.email).join(", "),
          subject: thread?.subject ?? "",
          body: message.body,
        }
      }
    />
  );
}
