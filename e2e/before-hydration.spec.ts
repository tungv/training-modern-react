import { expect, seed, test, testAccount } from "./fixtures";

/**
 * Progressive enhancement: forms backed by Server Actions are real HTML forms,
 * so they keep working when the JavaScript bundles have not loaded (slow
 * network, flaky CDN, a click before hydration).
 *
 * We block every script *file*. Inline scripts still run, which is what lets
 * streamed Suspense content appear, but React never hydrates, so every
 * interaction below is a plain browser form submission.
 */
test.beforeEach(async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
});

test("sign in, compose, send, search and archive without client-side JavaScript", async ({ page }, testInfo) => {
  await page.goto("/login");

  // Server-side validation still reports errors and keeps the input.
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("No Script");
  await page.getByRole("button", { name: "Open my mailbox" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Check the highlighted fields and try again.");
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveValue("No Script");

  await page.getByRole("textbox", { name: "Email address" }).fill(testAccount(testInfo).email);
  await page.getByRole("button", { name: "Open my mailbox" }).click();
  await expect(page).toHaveURL(/\/mail\/inbox$/);
  await expect(page.getByRole("link", { name: seed.lunch })).toBeVisible();

  // Compose: validation, then a successful send that redirects to Sent.
  await page.getByRole("link", { name: "Compose" }).click();
  await page.getByRole("textbox", { name: "To", exact: true }).fill("jonas@northwind.example");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Your message was not sent. Fix the errors below.");
  await expect(page.getByRole("textbox", { name: "To", exact: true })).toHaveValue("jonas@northwind.example");

  await page.getByRole("textbox", { name: "Subject", exact: true }).fill("Sent without JavaScript");
  await page.getByRole("textbox", { name: "Message", exact: true }).fill("It still works.");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page).toHaveURL(/\/mail\/sent$/);
  await expect(page.getByRole("link", { name: "Sent without JavaScript" })).toBeVisible();

  // Search is a GET form.
  await page.getByRole("searchbox", { name: "Search mail" }).fill("wellington");
  await page.getByRole("searchbox", { name: "Search mail" }).press("Enter");
  await expect(page).toHaveURL(/\/mail\/all\?q=wellington$/);
  await expect(page.getByRole("link", { name: seed.flight })).toBeVisible();

  // Bulk actions: the ticked checkboxes belong to the toolbar's form.
  await page.goto("/mail/inbox");
  await page.getByRole("checkbox", { name: `Select conversation: ${seed.lunch}` }).check();
  await page.getByRole("button", { name: "Archive" }).click();
  await expect(page.getByRole("link", { name: seed.roadmap })).toBeVisible();
  await expect(page.getByRole("link", { name: seed.lunch })).toHaveCount(0);
  await page.goto("/mail/archive");
  await expect(page.getByRole("link", { name: seed.lunch })).toBeVisible();
});
