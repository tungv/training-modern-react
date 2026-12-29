import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to the ${SITE_NAME} demo with any name and email address to get your own private, pre-filled mailbox. No password needed.`,
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <div className="mx-auto grid max-w-md gap-6">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold">Sign in to the demo</h1>
        <p className="text-muted">
          There are no passwords here. Tell us who you are and we’ll set up a
          mailbox full of sample conversations.
        </p>
      </div>
      <div className="card p-6">
        <LoginForm />
      </div>
    </div>
  );
}
