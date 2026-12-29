import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FlashListener } from "@/components/flash-listener";
import { FolderNav } from "@/components/folder-nav";
import { LogoIcon, PencilIcon } from "@/components/icons";
import { SearchForm } from "@/components/search-form";
import { Toaster } from "@/components/toaster";
import { UserMenu, UserMenuSkeleton } from "@/components/user-menu";
import { getPreferences } from "@/lib/data";
import { SITE_NAME } from "@/lib/site";
import { ApplyPreferences, PreferencesProvider } from "@/state/preferences";
import { ToastProvider } from "@/state/toasts";

// A private mailbox has no business in a search index.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * The application shell. Nothing here awaits anything, so the header, the
 * search box and the folder links are prerendered into a static shell that is
 * sent immediately. Everything that needs the session or the database sits
 * behind a <Suspense> boundary and streams into its placeholder.
 */
export default function MailLayout({ children }: LayoutProps<"/mail">) {
  // Started here, awaited nowhere: consumers unwrap it with `use()`.
  const preferences = getPreferences();

  return (
    <PreferencesProvider preferences={preferences}>
      <ToastProvider>
        <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_1fr] md:grid-cols-[15rem_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
          <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-surface px-4 py-2 md:col-span-2 md:flex-nowrap">
            <Link
              href="/mail/inbox"
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <LogoIcon />
              {SITE_NAME}
            </Link>
            <div className="order-last flex w-full justify-center md:order-none md:w-auto md:grow">
              <SearchForm />
            </div>
            <Suspense fallback={<UserMenuSkeleton />}>
              <UserMenu />
            </Suspense>
          </header>

          <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 border-b border-border bg-surface p-3 md:border-b-0 md:border-r">
            <Link href="/mail/compose" className="btn btn-primary justify-start">
              <PencilIcon />
              Compose
            </Link>
            <FolderNav />
          </aside>

          <main id="main" tabIndex={-1} className="min-w-0 bg-surface outline-none">
            {children}
          </main>
        </div>

        <Toaster />
        <Suspense fallback={null}>
          <FlashListener />
          <ApplyPreferences />
        </Suspense>
      </ToastProvider>
    </PreferencesProvider>
  );
}
