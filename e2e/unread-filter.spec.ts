import AxeBuilder from "@axe-core/playwright";
import { conversations, expect, seed, test } from "./fixtures";

/**
 * Feature: "Unread" filter on every conversation list. See SCENARIO.md.
 *
 * The filter lives in the URL (`?unread=1`), so it survives a reload, can be
 * bookmarked and shared, and works before JavaScript has loaded.
 */

test.beforeEach(({ mailbox }) => void mailbox);

function filter(page: import("@playwright/test").Page) {
  return page.getByRole("navigation", { name: "Filter conversations" });
}

test("offers All and Unread, with All current by default", async ({ page }) => {
  await expect(filter(page).getByRole("link", { name: "All", exact: true })).toHaveAttribute("aria-current", "true");
  await expect(filter(page).getByRole("link", { name: "Unread", exact: true })).not.toHaveAttribute("aria-current");
  await expect(conversations(page)).toHaveCount(20);
});

test("shows only unread conversations and keeps the choice in the URL", async ({ page }) => {
  await filter(page).getByRole("link", { name: "Unread", exact: true }).click();

  await expect(page).toHaveURL(/\/mail\/inbox\?unread=1$/);
  await expect(conversations(page)).toHaveCount(seed.inboxUnread);
  for (const row of await conversations(page).all()) {
    await expect(row).toContainText("Unread.");
  }
  await expect(page.getByText(`Page 1 of 1 · ${seed.inboxUnread} conversations`)).toBeVisible();
  await expect(filter(page).getByRole("link", { name: "Unread", exact: true })).toHaveAttribute("aria-current", "true");
  await expect(filter(page).getByRole("link", { name: "All", exact: true })).not.toHaveAttribute("aria-current");
  // Still the inbox: the heading and the title do not change.
  await expect(page.getByRole("heading", { level: 1, name: "Inbox" })).toBeVisible();
  await expect(page).toHaveTitle("Inbox · Pigeon");

  // A reload (or a shared link) gives the same view.
  await page.reload();
  await expect(conversations(page)).toHaveCount(seed.inboxUnread);

  await filter(page).getByRole("link", { name: "All", exact: true }).click();
  await expect(page).toHaveURL(/\/mail\/inbox$/);
  await expect(conversations(page)).toHaveCount(20);
});

test("only ?unread=1 turns the filter on", async ({ page }) => {
  await page.goto("/mail/inbox?unread=banana");
  await expect(conversations(page)).toHaveCount(20);
  await expect(filter(page).getByRole("link", { name: "All", exact: true })).toHaveAttribute("aria-current", "true");
});

test("combines with search", async ({ page }) => {
  await page.goto("/mail/all?q=wellington&unread=1");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Search results for “wellington”");
  await expect(conversations(page)).toHaveCount(1);
  await expect(page.getByRole("link", { name: seed.flight })).toBeVisible();

  // Switching the filter keeps the search.
  await expect(filter(page).getByRole("link", { name: "All", exact: true })).toHaveAttribute("href", "/mail/all?q=wellington");
  await filter(page).getByRole("link", { name: "All", exact: true }).click();
  await expect(conversations(page)).toHaveCount(2);
  await expect(filter(page).getByRole("link", { name: "Unread", exact: true })).toHaveAttribute("href", "/mail/all?q=wellington&unread=1");
});

test("pagination keeps the filter, and the filter resets the page", async ({ page }) => {
  // Mark the whole inbox as unread: more than one page of unread mail.
  for (const [path, rows] of [["/mail/inbox", 20], ["/mail/inbox?page=2", 10]] as const) {
    await page.goto(path);
    await expect(conversations(page)).toHaveCount(rows);
    await page.getByRole("checkbox", { name: "Select all conversations on this page" }).check();
    await page.getByRole("button", { name: "Mark as unread" }).click();
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText(`${rows} conversations marked as unread.`);
  }

  await page.goto("/mail/inbox?unread=1");
  await expect(page.getByText(`Page 1 of 2 · ${seed.inboxTotal} conversations`)).toBeVisible();
  await expect(filter(page).getByRole("link", { name: "Unread", exact: true })).toHaveAttribute("aria-current", "true");
  await page.getByRole("link", { name: "Older" }).click();
  await expect(page).toHaveURL(/unread=1/);
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText(/Page 2 of 2/)).toBeVisible();
  for (const row of await conversations(page).all()) {
    await expect(row).toContainText("Unread.");
  }

  // Changing the filter starts again from the first page.
  await expect(filter(page).getByRole("link", { name: "All", exact: true })).toHaveAttribute("href", "/mail/inbox");
});

test("reading a conversation removes it from the unread view", async ({ page }) => {
  await page.goto("/mail/inbox?unread=1");
  await page.getByRole("link", { name: seed.handoff }).click();
  await expect(page.getByRole("heading", { level: 1, name: seed.handoff })).toBeVisible();
  await expect(page.getByRole("link", { name: `Inbox ${seed.inboxUnread - 1} unread` })).toBeVisible();

  await page.goto("/mail/inbox?unread=1");
  await expect(conversations(page)).toHaveCount(seed.inboxUnread - 1);
  await expect(page.getByRole("link", { name: seed.handoff })).toHaveCount(0);
});

test("says so when nothing is unread", async ({ page }) => {
  await page.goto("/mail/inbox?unread=1");
  await expect(conversations(page)).toHaveCount(seed.inboxUnread);
  await page.getByRole("checkbox", { name: "Select all conversations on this page" }).check();
  await page.getByRole("button", { name: "Mark as read" }).click();

  await expect(page.getByText("No unread conversations.")).toBeVisible();
  await expect(conversations(page)).toHaveCount(0);
  // The filter is still there, so there is a way back.
  await expect(filter(page).getByRole("link", { name: "All", exact: true })).toBeVisible();
});

test("the filtered view has no accessibility violations", async ({ page }) => {
  await page.goto("/mail/inbox?unread=1");
  await expect(conversations(page)).toHaveCount(seed.inboxUnread);
  await expect(page).toHaveTitle(/\S/);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});
