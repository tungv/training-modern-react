import Link from "next/link";
import { LogoIcon } from "@/components/icons";
import { SITE_NAME } from "@/lib/site";

/** Shared chrome for the public, indexable pages. Fully static. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
            <LogoIcon />
            {SITE_NAME}
          </Link>
          <nav aria-label="Main" className="ml-auto flex items-center gap-2">
            <Link href="/guide" className="btn border-transparent bg-transparent">
              How it’s built
            </Link>
            <Link href="/login" className="btn btn-primary">
              Open the demo
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl grow px-4 py-12 outline-none">
        {children}
      </main>
      <footer className="border-t border-border">
        <p className="mx-auto max-w-5xl px-4 py-6 text-sm text-muted">
          {SITE_NAME} is a training app. Mail is never actually sent.
        </p>
      </footer>
    </>
  );
}
