import Link from "next/link";
import { signOut } from "@/lib/actions/auth";
import { getCurrentUser } from "@/lib/data";

/** Reads the session, so it must render inside <Suspense> (see mail layout). */
export async function UserMenu() {
  const user = await getCurrentUser();
  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-sm text-muted lg:block">
        {user.email}
      </span>
      <Link href="/mail/settings" className="btn">
        Settings
      </Link>
      <form action={signOut}>
        <button className="btn">Sign out</button>
      </form>
    </div>
  );
}

export function UserMenuSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span className="skeleton h-10 w-24" />
      <span className="skeleton h-10 w-24" />
    </div>
  );
}
