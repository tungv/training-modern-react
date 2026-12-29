import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "How it’s built",
  description: `A tour of the ${SITE_NAME} codebase: where Server Components fetch data, how forms call Server Actions, and how Suspense streams the interface.`,
  alternates: { canonical: "/guide" },
};

const topics = [
  {
    title: "Data fetching in Server Components",
    where: "src/lib/data.ts, src/components/thread-list.tsx",
    body: "Components are async functions that read data directly through a small data access layer. There is no client-side fetching and no loading state to manage by hand.",
  },
  {
    title: "Native forms and Server Actions",
    where: "src/lib/actions/, src/components/compose-form.tsx",
    body: "Every mutation is an HTML form whose action is a server function. useActionState carries validation errors back, and useFormStatus drives pending buttons.",
  },
  {
    title: "Suspense and streaming",
    where: "src/app/mail/layout.tsx, src/app/mail/[folder]/page.tsx",
    body: "The shell is static and sent immediately. Each slow region sits in its own Suspense boundary with a skeleton of the same size, so content streams in without layout shift.",
  },
  {
    title: "State with context and reducers",
    where: "src/state/",
    body: "Row selection and toasts are reducers shared through context. Preferences travel as a promise through context and are unwrapped with use().",
  },
  {
    title: "Optimistic updates",
    where: "src/components/star-button.tsx",
    body: "Starring a conversation updates instantly with useOptimistic and settles to the server’s answer when the action completes.",
  },
  {
    title: "Transitions and motion",
    where: "src/components/action-button.tsx, src/lib/view-transitions.ts",
    body: "A button that takes an action runs it in a Transition and shows its own pending state. The same Transitions drive view transitions: pages slide the way you are travelling, and content rises into the place of its skeleton.",
  },
  {
    title: "Caching and invalidation",
    where: "src/lib/data.ts, src/lib/actions/mail.ts",
    body: "Sidebar counts and labels are cached with the use cache directive and tagged. Actions call updateTag so the next render already has fresh numbers.",
  },
  {
    title: "End-to-end quality gates",
    where: "e2e/",
    body: "Playwright tests cover user journeys, accessibility with axe, Core Web Vitals budgets, search engine metadata, and what the user sees before streaming finishes.",
  },
];

export default function GuidePage() {
  return (
    <div className="grid gap-8">
      <div className="grid gap-3">
        <h1 className="text-4xl font-semibold tracking-tight">How it’s built</h1>
        <p className="max-w-2xl text-lg text-muted">
          {SITE_NAME} is small on purpose. Each idea in modern React appears
          once, in the place you would expect to find it.
        </p>
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {topics.map((topic) => (
          <li key={topic.title} className="card grid content-start gap-2 p-5">
            <h2 className="text-lg font-semibold">{topic.title}</h2>
            <p className="text-muted">{topic.body}</p>
            <p className="text-sm">
              <span className="font-medium">Where: </span>
              <code>{topic.where}</code>
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
