import Link from "next/link";

export default function MailNotFound() {
  return (
    <div className="grid gap-3 p-8">
      <h1 className="text-xl font-semibold">We can’t find that</h1>
      <p className="text-muted">
        The folder or conversation may have been moved or deleted.
      </p>
      <div>
        <Link href="/mail/inbox" className="btn btn-primary">
          Back to Inbox
        </Link>
      </div>
    </div>
  );
}
