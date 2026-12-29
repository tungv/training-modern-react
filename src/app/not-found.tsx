import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto grid max-w-xl gap-4 px-4 py-24 outline-none">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="text-muted">
        The page you are looking for does not exist or has moved.
      </p>
      <div>
        <Link href="/" className="btn btn-primary">
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
