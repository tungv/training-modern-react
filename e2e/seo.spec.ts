import { expect, test } from "./fixtures";

/**
 * Search engine readiness. Most assertions read the raw HTML with `request`
 * (no browser, no JavaScript): that is what a crawler receives first.
 */

const publicPages = [
  { path: "/", h1: "Mail that feels instant." },
  { path: "/guide", h1: "How it’s built" },
  { path: "/login", h1: "Sign in to the demo" },
];

for (const { path, h1 } of publicPages) {
  test.describe(`public page ${path}`, () => {
    test("is server-rendered with complete, valid metadata", async ({ page, request, baseURL }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      // The content itself is in the HTML: nothing depends on client rendering.
      expect(html).toContain(h1.replace("’", "&#x27;").replace("&#x27;", "’"));

      await page.setContent(html, { waitUntil: "commit" });
      const head = page.locator("head");

      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(head.locator("meta[name=viewport]")).toHaveAttribute("content", /width=device-width/);

      const title = await page.title();
      expect(title).toContain("Pigeon");
      expect(title.length).toBeGreaterThanOrEqual(10);
      expect(title.length).toBeLessThanOrEqual(60);

      const description = await head.locator("meta[name=description]").getAttribute("content");
      expect(description!.length).toBeGreaterThanOrEqual(50);
      expect(description!.length).toBeLessThanOrEqual(160);

      await expect(head.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        new URL(path, baseURL).href.replace(/\/$/, path === "/" ? "" : "/"),
      );
      await expect(head.locator("meta[name=robots][content*=noindex]")).toHaveCount(0);

      // Social sharing.
      await expect(head.locator("meta[property='og:title']")).toHaveAttribute("content", /.+/);
      await expect(head.locator("meta[property='og:description']")).toHaveAttribute("content", /.+/);
      await expect(head.locator("meta[property='og:image']")).toHaveAttribute("content", /^http/);
      await expect(head.locator("meta[property='og:image:alt']")).toHaveAttribute("content", /.+/);
      await expect(head.locator("meta[name='twitter:card']")).toHaveAttribute("content", "summary_large_image");
    });

    test("has a sound document outline and crawlable links", async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

      // Heading levels never skip (h1 -> h3).
      const levels = await page
        .getByRole("heading")
        .evaluateAll((headings) => headings.map((heading) => Number(heading.tagName[1])));
      levels.reduce((previous, level) => {
        expect(level - previous, `heading levels ${levels.join(",")}`).toBeLessThanOrEqual(1);
        return level;
      }, 0);

      // Every link is a real <a href> with readable text.
      for (const link of await page.getByRole("link").all()) {
        await expect(link).toHaveAttribute("href", /^(\/|#|https?:)/);
        await expect(link).toHaveAccessibleName(/\S/);
      }
      // Every image has alternative text (decorative ones use alt="").
      await expect(page.locator("img:not([alt])")).toHaveCount(0);
    });
  });
}

test("titles and descriptions are unique across public pages", async ({ request }) => {
  const seen = { titles: new Set<string>(), descriptions: new Set<string>() };
  for (const { path } of publicPages) {
    const html = await (await request.get(path)).text();
    seen.titles.add(html.match(/<title>(.*?)<\/title>/)![1]);
    seen.descriptions.add(html.match(/<meta name="description" content="(.*?)"/)![1]);
  }
  expect(seen.titles.size).toBe(publicPages.length);
  expect(seen.descriptions.size).toBe(publicPages.length);
});

test("the home page carries valid JSON-LD structured data", async ({ page }) => {
  await page.goto("/");
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw!);
  expect(data).toMatchObject({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Pigeon",
    applicationCategory: "CommunicationApplication",
  });
  expect(data.description.length).toBeGreaterThan(50);
});

test("robots.txt allows the public site, blocks the mailbox and points at the sitemap", async ({ request, baseURL }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toMatch(/User-Agent: \*/i);
  expect(body).toMatch(/Allow: \/\n/);
  expect(body).toMatch(/Disallow: \/mail\//);
  expect(body).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
});

test("sitemap.xml lists exactly the public pages, and each one resolves", async ({ request, baseURL }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("xml");
  const urls = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

  expect(urls.sort()).toEqual(publicPages.map(({ path }) => new URL(path, baseURL).href.replace(/\/$/, path === "/" ? "/" : "")).sort());
  for (const url of urls) {
    expect(url).not.toContain("/mail");
    expect((await request.get(url)).status(), url).toBe(200);
  }
});

test("the social share image and the web app manifest are served", async ({ page, request }) => {
  await page.goto("/");
  const image = await page.locator("meta[property='og:image']").getAttribute("content");
  const imageResponse = await request.get(image!);
  expect(imageResponse.status()).toBe(200);
  expect(imageResponse.headers()["content-type"]).toBe("image/png");

  const manifest = await request.get("/manifest.webmanifest");
  expect(await manifest.json()).toMatchObject({ name: "Pigeon", display: "standalone" });
});

test("unknown URLs return a real 404 status, not a soft 404", async ({ request }) => {
  const response = await request.get("/this-page-does-not-exist");
  expect(response.status()).toBe(404);
  expect(await response.text()).toContain("Page not found");
});

test("the private mailbox is never indexable", async ({ page, request, mailbox }) => {
  void mailbox;
  // Signed out: crawlers are redirected away before anything renders.
  const anonymous = await request.get("/mail/inbox", { maxRedirects: 0 });
  expect(anonymous.status()).toBe(307);
  expect(anonymous.headers().location).toContain("/login");

  // Signed in: pages still say noindex.
  for (const path of ["/mail/inbox", "/mail/inbox/t1", "/mail/compose", "/mail/settings"]) {
    await page.goto(path);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /nofollow/);
  }
});
