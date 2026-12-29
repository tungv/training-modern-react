import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getFolderCounts, getLabels } from "@/lib/data";
import { FOLDER_TITLES, type Folder } from "@/lib/types";
import { ActiveNavLink, navLinkClass } from "./nav-link";

const NAV_FOLDERS: Folder[] = [
  "inbox",
  "starred",
  "sent",
  "drafts",
  "archive",
  "trash",
  "all",
];

function NavLink(props: { href: string; label?: string; children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className={navLinkClass}>
          {props.children}
        </Link>
      }
    >
      <ActiveNavLink {...props} />
    </Suspense>
  );
}

const COUNT_LABELS: Partial<Record<Folder, string>> = {
  inbox: "unread",
  starred: "starred",
  drafts: "drafts",
  trash: "in Trash",
};

/** Streams in on its own: the link around it is already usable. */
async function FolderCount({ folder }: { folder: Folder }) {
  const counts = await getFolderCounts();
  const count = counts[folder];
  if (!COUNT_LABELS[folder] || count === 0) return null;
  return (
    <>
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">
        {count} {COUNT_LABELS[folder]}
      </span>
    </>
  );
}

async function LabelLinks() {
  const labels = await getLabels();
  return labels.map((label) => (
    <li key={label.id}>
      <NavLink href={`/mail/all?label=${label.id}`} label={label.id}>
        <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
        {label.name}
      </NavLink>
    </li>
  ));
}

export function FolderNav() {
  return (
    <nav aria-label="Folders" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <ul className="flex gap-1 overflow-x-auto md:grid">
        {NAV_FOLDERS.map((folder) => (
          <li key={folder} className="shrink-0">
            <NavLink href={`/mail/${folder}`}>
              <span className="grow">{FOLDER_TITLES[folder]}</span>
              {/* Fixed-width slot: the count streaming in cannot shift layout. */}
              <span className="min-w-6 text-right text-xs tabular-nums text-muted">
                <Suspense fallback={null}>
                  <FolderCount folder={folder} />
                </Suspense>
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="hidden md:block">
        <h2 className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">
          Labels
        </h2>
        <ul className="grid min-h-40 content-start gap-1">
          <Suspense
            fallback={
              <li className="grid gap-2 px-3 py-2" aria-hidden="true">
                <span className="skeleton h-4 w-24" />
                <span className="skeleton h-4 w-20" />
                <span className="skeleton h-4 w-28" />
              </li>
            }
          >
            <LabelLinks />
          </Suspense>
        </ul>
      </div>
    </nav>
  );
}
