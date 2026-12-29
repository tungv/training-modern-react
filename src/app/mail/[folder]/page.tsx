import type { Metadata } from "next";
import { Suspense, ViewTransition } from "react";
import { ThreadList, ThreadListSkeleton } from "@/components/thread-list";
import { getLabels } from "@/lib/data";
import { FOLDER_TITLES, isFolder } from "@/lib/types";
import { DIRECTIONAL } from "@/lib/view-transitions";

type Props = PageProps<"/mail/[folder]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { folder } = await params;
  return { title: isFolder(folder) ? FOLDER_TITLES[folder] : "Not found" };
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * The page itself awaits nothing. `params` and `searchParams` are promises;
 * they are handed, still pending, to two children that each sit in their own
 * <Suspense> boundary. The heading only needs the URL, so it appears almost
 * at once; the list also needs the database and streams in when it is ready.
 */
export default function FolderPage({ params, searchParams }: Props) {
  return (
    // Slides only when a link names a direction (see lib/view-transitions.ts).
    // In the page, not the layout: layouts persist, so they never enter or exit.
    <ViewTransition enter={DIRECTIONAL} exit={DIRECTIONAL} default="none">
      <div>
        <Suspense
          fallback={
            <div className="px-4 py-3" aria-hidden="true">
              <div className="skeleton h-7 w-40" />
            </div>
          }
        >
          <FolderHeading params={params} searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<ThreadListSkeleton />}>
          <FolderThreads params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </ViewTransition>
  );
}

type Urls = Pick<Props, "params" | "searchParams">;

async function FolderHeading({ params, searchParams }: Urls) {
  const [{ folder }, query] = await Promise.all([params, searchParams]);
  // TODO(lesson 10): an unknown address is not a crash.
  if (!isFolder(folder)) throw new Error(`Unknown folder: ${folder}`);
  const q = first(query.q)?.trim();
  const labelId = first(query.label);
  const label = labelId
    ? (await getLabels()).find((candidate) => candidate.id === labelId)
    : undefined;

  return (
    <div className="flex min-h-13 flex-wrap items-baseline gap-x-3 px-4 py-3">
      <h1 className="text-xl font-semibold">
        {q
          ? `Search results for “${q}”`
          : (label?.name ?? FOLDER_TITLES[folder])}
      </h1>
      {(q || label) && (
        <p className="text-sm text-muted">in {FOLDER_TITLES[folder]}</p>
      )}
    </div>
  );
}

async function FolderThreads({ params, searchParams }: Urls) {
  const [{ folder }, query] = await Promise.all([params, searchParams]);
  // TODO(lesson 10): an unknown address is not a crash.
  if (!isFolder(folder)) throw new Error(`Unknown folder: ${folder}`);
  return (
    <ThreadList
      query={{
        folder,
        q: first(query.q)?.trim() || undefined,
        label: first(query.label) || undefined,
        page: Number(first(query.page)) || 1,
      }}
    />
  );
}
