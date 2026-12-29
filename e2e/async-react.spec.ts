import { conversations, expect, seed, test } from "./fixtures";

/**
 * "Async React": waiting is coordinated by React (Transitions, Actions,
 * Suspense) instead of by loading flags scattered through components, and
 * the same Transitions drive the motion between screens.
 */

test.beforeEach(({ mailbox }) => void mailbox);

test("a button with an action shows that it is working and cannot be pressed twice", async ({ page }) => {
  await page.getByRole("checkbox", { name: `Select conversation: ${seed.lunch}` }).check();
  await page.getByRole("button", { name: "Archive" }).click();
  const notifications = page.getByRole("region", { name: "Notifications" });
  await expect(notifications).toContainText("1 conversation archived.");

  // Hold the Server Action's request back and count how many are sent.
  let requests = 0;
  await page.route("**/mail/inbox", async (route) => {
    if (route.request().method() === "POST") {
      requests += 1;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    await route.continue();
  });

  const undo = notifications.getByRole("button", { name: /^Undo/ });
  await undo.click();
  // Pending is announced, and the button stays focusable while it waits.
  await expect(undo).toHaveAttribute("aria-busy", "true", { timeout: 1000 });
  await expect(undo).toHaveText("Undoing…");
  await undo.focus();
  await expect(undo).toBeFocused();
  await undo.click({ force: true });

  await expect(page.getByRole("link", { name: seed.lunch })).toBeVisible();
  await expect(notifications).not.toContainText("archived");
  expect(requests).toBe(1);
});

test.describe("view transitions", () => {
  // Record every transition the page starts, and the direction it declares.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const started: string[][] = [];
      Object.assign(window, { __viewTransitions: started });
      const original = document.startViewTransition.bind(document);
      document.startViewTransition = ((options: unknown) => {
        const declared = (options as { types?: Iterable<string> | null } | null)?.types;
        const types = declared ? [...declared] : [];
        started.push(types);
        return original(options as never);
      }) as typeof document.startViewTransition;
    });
    await page.reload();
    await expect(conversations(page)).toHaveCount(20);
  });

  const started = (page: import("@playwright/test").Page) =>
    page.evaluate(() => (window as unknown as { __viewTransitions: string[][] }).__viewTransitions);

  test("opening a conversation moves forward, going back to the list moves back", async ({ page }) => {
    await page.getByRole("link", { name: seed.lunch }).click();
    await expect(page.getByRole("heading", { level: 1, name: seed.lunch })).toBeVisible();
    expect(await started(page)).toContainEqual(["nav-forward"]);

    await page.getByRole("link", { name: "Back to Inbox" }).click();
    await expect(conversations(page)).toHaveCount(20);
    expect(await started(page)).toContainEqual(["nav-back"]);
  });

  test("slow content animates into the place of its skeleton", async ({ page }) => {
    await page.getByRole("link", { name: seed.lunch }).click();
    await expect(page.getByRole("heading", { level: 1, name: seed.lunch })).toBeVisible();
    const related = page.getByRole("complementary", { name: "Related conversations" });
    await expect(related.getByRole("status")).toHaveCount(0);
    // One transition for the navigation, and another when the slow region
    // replaces its skeleton.
    await expect.poll(async () => (await started(page)).length).toBeGreaterThanOrEqual(2);
  });

  test("moving between folders in the sidebar does not slide", async ({ page }) => {
    await page.getByRole("link", { name: /^Sent/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Sent" })).toBeVisible();
    const directions = (await started(page)).flat();
    expect(directions).not.toContain("nav-forward");
    expect(directions).not.toContain("nav-back");
  });
});
