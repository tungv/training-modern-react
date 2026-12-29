import type { Metadata } from "next";
import Link from "next/link";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const features = [
  {
    title: "Your inbox, before you blink",
    body: "The page shell is prerendered and sent at once. Conversations stream into place as soon as the server has them.",
  },
  {
    title: "Forms that just work",
    body: "Sending, replying, archiving and searching are plain HTML forms backed by Server Actions. They work before JavaScript loads.",
  },
  {
    title: "Built for everyone",
    body: "Every screen is keyboard friendly, screen reader friendly and tested against WCAG 2.2 AA in light and dark themes.",
  },
];

// Structured data helps search engines understand what the page describes.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  applicationCategory: "CommunicationApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so the JSON can never close the script element.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section className="grid gap-6 py-8">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
          Mail that feels instant.
        </h1>
        <p className="max-w-2xl text-lg text-muted">
          {SITE_NAME} is a calm, fast mail client, and a complete reference
          app for learning modern React with Next.js: Server Components,
          Server Actions, Suspense and streaming.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login" className="btn btn-primary min-h-12 px-6 text-base">
            Open the demo mailbox
          </Link>
          <Link href="/guide" className="btn min-h-12 px-6 text-base">
            See how it’s built
          </Link>
        </div>
      </section>

      <section aria-labelledby="features" className="grid gap-6 py-8">
        <h2 id="features" className="text-2xl font-semibold">
          Why it feels fast
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title} className="card grid content-start gap-2 p-5">
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="text-muted">{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
