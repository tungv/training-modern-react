"use client";

import Link from "next/link";
import type { ReactNode } from "react";

// `relative` keeps the visually hidden count text (position: absolute) inside
// the link, so it scrolls with the nav on small screens instead of widening
// the page.
export const navLinkClass =
  "relative flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-text hover:bg-surface-2 aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold";

/**
 * A link that marks itself as the current page.
 *
 * `usePathname()` cannot be known while the static shell of a dynamic route
 * is prerendered, so every <ActiveNavLink> must sit inside <Suspense>;
 * <NavLink> in folder-nav.tsx provides that boundary with a plain link as
 * the fallback.
 */
export function ActiveNavLink({
  href,
  label,
  children,
}: {
  href: string;
  /** When set, the link is current if ?label= matches instead of the path. */
  label?: string;
  children: ReactNode;
}) {
  // TODO(lesson 05): work out from the URL whether this link is the current
  // page. A folder link is current on its own path and on everything below
  // it (/mail/inbox and /mail/inbox/<id>), unless a label filter is active.
  // A label link is current when ?label= holds its id.
  void label;
  const isCurrent = false;

  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={navLinkClass}
    >
      {children}
    </Link>
  );
}
