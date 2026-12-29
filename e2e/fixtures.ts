import { expect, test as base, type Page, type TestInfo } from "@playwright/test";

let accounts = 0;

/**
 * A unique account for the running test. Authentication in this app is
 * mocked: there are no passwords, and any name and email signs in. Each
 * account gets its own mailbox, seeded with the same conversations, so tests
 * never see each other's changes and can run in parallel without resetting
 * shared state. The address names the worker and test, which makes a stray
 * mailbox in the database easy to trace back.
 */
export function testAccount(info: TestInfo, name = "Test User") {
  const id = [info.parallelIndex, info.testId, info.retry, ++accounts, Date.now()].join("-");
  return { name, email: `w${id}@test.example` };
}

/** Signs in through the real sign-in form as a brand-new account. */
export async function signIn(page: Page, info: TestInfo, name?: string) {
  const { name: displayName, email } = testAccount(info, name);
  return signInAs(page, displayName, email);
}

async function signInAs(page: Page, name: string, email: string) {
  await page.goto("/login");
  await page.getByRole("textbox", { name: "Name", exact: true }).fill(name);
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("button", { name: "Open my mailbox" }).click();
  await page.waitForURL("**/mail/inbox");
  return { name, email };
}

/** The conversation list, once it has streamed in. */
export function conversations(page: Page) {
  return page.getByRole("list", { name: "Conversations" }).getByRole("listitem");
}

/**
 * A form's error summary. (Next.js' own route announcer is also an "alert",
 * so `getByRole("alert")` alone is ambiguous.)
 */
export function formAlert(page: Page) {
  return page.locator("form").getByRole("alert");
}

export const test = base.extend<{ mailbox: { name: string; email: string } }>({
  /** Request this fixture to start the test signed in, on the inbox. */
  mailbox: async ({ page }, use, testInfo) => {
    const user = await signIn(page, testInfo);
    await expect(conversations(page)).toHaveCount(20);
    await use(user);
  },
});

export { expect };

/** Seed data the tests rely on (see src/lib/seed.ts). */
export const seed = {
  inboxTotal: 30,
  inboxUnread: 5,
  starred: 3,
  roadmap: "Q3 roadmap review — notes and next steps",
  handoff: "Design handoff: onboarding flow v2",
  flight: "Your flight to Wellington is confirmed",
  lunch: "Lunch on Friday?",
  interview: "Interview panel for the senior engineer role",
};
