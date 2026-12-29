# Lesson 11 — Metadata and SEO

**Tier 4 — Next.js: making it feel fast and behave well** · concepts: Static and generated metadata, canonical URLs, robots, sitemap, structured data

This branch is the complete app with one piece taken out. Put it back. The full curriculum is in [LEARN.md](https://github.com/tungv/training-modern-react/blob/complete/LEARN.md).

## Read first

- `node_modules/next/dist/docs/app/getting-started/metadata-and-og-images.md`
- `node_modules/next/dist/docs/app/api-reference/functions/generate-metadata.md`
- `node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/robots.md`
- `node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/sitemap.md`
- `node_modules/next/dist/docs/app/guides/json-ld.md`

The Next.js pages are the copy installed with this project (run `npm install` first). They match the version in use here, which the website may not.

## What is missing

Everything a search engine or a browser tab reads has been stripped, apart from the defaults in the root layout. Every page has the same title, the mailbox is indexable, and there is no robots.txt or sitemap.

Files: `src/app/(public)/page.tsx`, `src/app/(public)/guide/page.tsx`, `src/app/mail/layout.tsx`, `src/app/mail/[folder]/page.tsx`, `src/app/mail/[folder]/[threadId]/page.tsx`, `src/app/robots.ts` (new), `src/app/sitemap.ts` (new). Search for `TODO(lesson 11)`.

## Your task

1. Public pages: `/` and `/guide` each need a canonical URL; `/guide` also needs its own title and description (50 to 160 characters, unlike any other page's).
2. Mail pages: a folder's title is its name (`Inbox`), a conversation's title is its subject. The root layout's template adds the site name.
3. The whole mail section is `noindex, nofollow`.
4. `robots.txt` allows `/`, disallows `/mail/` and points at the sitemap. `sitemap.xml` lists exactly `/`, `/guide` and `/login`, as absolute URLs built from `SITE_URL`.
5. The home page carries JSON-LD of type `SoftwareApplication` with a name, description and URL.

## Check your work

9 tests fail: seven in `e2e/seo.spec.ts`, plus the two journeys that check a page title.

```bash
npx playwright test --project=e2e e2e/seo.spec.ts e2e/journeys.spec.ts
```

You are done when the whole suite is green again:

```bash
npm run lint && npm test
```

## Explain afterwards

Passing tests are half of it. Be ready to answer these to a colleague, without notes:

- When is a `metadata` object enough, and when do you need `generateMetadata`?
- The thread page's `generateMetadata` and the page itself both call `getThread`. Is the database queried twice?
- Titles in this app are streamed, not blocking. What did that buy, and what would a crawler that does not run JavaScript see?
- Why escape `<` when writing JSON-LD into a `<script>`?
- The mailbox is blocked in `robots.txt` *and* marked `noindex`. What does each one do that the other does not?

## Hints

Open one at a time, and only when you are stuck.

<details>
<summary>Hint 1</summary>

`alternates: { canonical: "/guide" }` is resolved against `metadataBase` from the root layout.

</details>

<details>
<summary>Hint 2</summary>

`robots.ts` and `sitemap.ts` export a default function returning `MetadataRoute.Robots` and `MetadataRoute.Sitemap`.

</details>

<details>
<summary>Hint 3</summary>

Read `e2e/seo.spec.ts`: it is the specification.

</details>

## Compare with the reference

When you are done, or after an honest hour of being stuck:

```bash
git diff HEAD origin/complete -- src
```

Your version does not have to match. If it differs, work out whether the difference matters.
