import { instant } from "@next/playwright";
import { conversations, expect, seed, test } from "./fixtures";

/**
 * What does the user see *before* the data arrives?
 *
 * `instant()` pauses all dynamic, streamed content while its callback runs, so
 * these tests can assert on the static shell and the Suspense fallbacks
 * deterministically, with no sleeps and no artificially slowed network.
 * Docs: node_modules/next/dist/docs/app/guides/testing/playwright.md
 */

test("public pages are fully static: everything is in the first response", async ({ page, baseURL }) => {
  await instant(
    page,
    async () => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mail that feels instant.");
      await expect(page.getByRole("link", { name: "Open the demo mailbox" })).toBeVisible();
    },
    { baseURL },
  );
});

test.describe("mail shell", () => {
  test.beforeEach(({ mailbox }) => void mailbox);

  test("a page load shows the shell and skeletons first, then streams the data in", async ({ page }) => {
    await instant(page, async () => {
      await page.reload();
      // Static shell: usable immediately.
      await expect(page.getByRole("link", { name: "Compose" })).toBeVisible();
      await expect(page.getByRole("searchbox", { name: "Search mail" })).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Folders" }).getByRole("link", { name: "Inbox" })).toBeVisible();
      // Dynamic regions: placeholders, not content.
      await expect(page.getByRole("status", { name: "Loading conversations" })).toBeVisible();
      await expect(conversations(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
    });

    // Streaming resumes once the callback returns.
    await expect(conversations(page)).toHaveCount(20);
    await expect(page.getByRole("status", { name: "Loading conversations" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
    await expect(page.getByRole("link", { name: `Inbox ${seed.inboxUnread} unread` })).toBeVisible();
  });

  test("navigating to a conversation is instant: the new page's shell replaces the list at once", async ({ page }) => {
    await instant(page, async () => {
      await page.getByRole("link", { name: seed.roadmap }).click();
      await page.waitForURL("**/mail/inbox/t1");
      await expect(page.getByRole("status", { name: "Loading conversation", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: "Related conversations" })).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(0);
    });
    await expect(page.getByRole("heading", { level: 1, name: seed.roadmap })).toBeVisible();
  });

  test("a slow region does not hold back a fast one", async ({ page }) => {
    await page.getByRole("link", { name: seed.interview }).click();
    // The conversation is readable while "related" is still loading...
    await expect(page.getByRole("heading", { level: 1, name: seed.interview })).toBeVisible();
    await expect(page.getByRole("status", { name: "Loading related conversations" })).toBeVisible();
    // ...and the slow region fills in afterwards.
    await expect(page.getByRole("complementary", { name: "Related conversations" }).getByRole("link")).not.toHaveCount(0);
  });

  test("the response is streamed: the shell arrives before the conversations", async ({ page, baseURL }) => {
    const cookies = (await page.context().cookies()).map((c) => `${c.name}=${c.value}`).join("; ");
    const response = await fetch(`${baseURL}/mail/inbox`, { headers: { cookie: cookies } });
    const reader = response.body!.getReader();
    const decoder = new TextDecoder();

    let html = "";
    let shellAt = -1;
    let dataAt = -1;
    for (let index = 0; ; index++) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      if (shellAt < 0 && html.includes("Loading conversations")) shellAt = index;
      if (dataAt < 0 && html.includes(seed.roadmap)) dataAt = index;
    }
    expect(shellAt, "skeleton is in the HTML").toBeGreaterThanOrEqual(0);
    expect(dataAt, "conversations arrive in a later chunk than the shell").toBeGreaterThan(shellAt);
  });
});
