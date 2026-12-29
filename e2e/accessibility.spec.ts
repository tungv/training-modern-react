import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { conversations, expect, formAlert, seed, test } from "./fixtures";

/**
 * Accessibility, checked two ways:
 *  1. axe-core scans every screen (in every state and both themes) against
 *     WCAG 2.2 A/AA. Automated rules catch roughly a third of real issues.
 *  2. Hand-written tests cover what a scanner cannot: keyboard operation,
 *     focus management, announcements, reflow and target size.
 */

async function expectNoViolations(page: Page) {
  // Titles of dynamic pages are streamed like any other content: wait for it.
  await expect(page).toHaveTitle(/\S/);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  // Report rule ids and the offending elements, not the whole axe payload.
  const summary = results.violations.map((violation) => ({
    rule: violation.id,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.target.join(" ")),
  }));
  expect(summary).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`axe scan, ${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("public pages", async ({ page }) => {
      for (const path of ["/", "/guide", "/login", "/this-page-does-not-exist"]) {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expectNoViolations(page);
      }
    });

    test("sign-in form with validation errors", async ({ page }) => {
      await page.goto("/login");
      await page.getByRole("button", { name: "Open my mailbox" }).click();
      await expect(formAlert(page)).toBeVisible();
      await expectNoViolations(page);
    });

    test("inbox, loading and loaded", async ({ page, mailbox }) => {
      void mailbox;
      await expectNoViolations(page);
      // With rows selected and a toast on screen.
      await page.getByRole("checkbox", { name: `Select conversation: ${seed.lunch}` }).check();
      await page.getByRole("button", { name: "Archive" }).click();
      await expect(page.getByRole("region", { name: "Notifications" })).toContainText("archived");
      await expectNoViolations(page);
    });

    test("conversation, with the label editor open", async ({ page, mailbox }) => {
      void mailbox;
      await page.getByRole("link", { name: seed.roadmap }).click();
      await expect(page.getByRole("heading", { level: 1, name: seed.roadmap })).toBeVisible();
      await expect(page.getByRole("status", { name: "Loading related conversations" })).toHaveCount(0);
      await page.getByText("Labels: Work").click();
      await expectNoViolations(page);
    });

    test("compose, empty and with errors", async ({ page, mailbox }) => {
      void mailbox;
      await page.getByRole("link", { name: "Compose" }).click();
      await expect(page.getByRole("textbox", { name: "Subject", exact: true })).toBeVisible();
      await expectNoViolations(page);
      await page.getByRole("button", { name: "Send", exact: true }).click();
      await expect(formAlert(page)).toBeVisible();
      await expectNoViolations(page);
    });

    test("settings, empty search results and not-found", async ({ page, mailbox }) => {
      void mailbox;
      await page.getByRole("link", { name: "Settings" }).click();
      await expect(page.getByRole("button", { name: "Delete label Work" })).toBeVisible();
      await expectNoViolations(page);

      await page.goto("/mail/all?q=zzzz");
      await expect(page.getByText("No conversations match")).toBeVisible();
      await expectNoViolations(page);

      await page.goto("/mail/nope");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoViolations(page);
    });
  });
}

test("a saved dark theme passes the scan regardless of the device setting", async ({ page, mailbox }) => {
  void mailbox;
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("radio", { name: "Dark" }).check();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("link", { name: /^Inbox/ }).click();
  await expect(conversations(page)).toHaveCount(20);
  await expectNoViolations(page);
});

test.describe("keyboard and focus", () => {
  test("the skip link is the first stop and moves focus to the main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });

  test("a failed submit moves focus to the error summary and links errors to fields", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("textbox", { name: "Name", exact: true }).focus();
    await page.keyboard.press("Enter");

    await expect(formAlert(page)).toBeFocused();
    const email = page.getByRole("textbox", { name: "Email address" });
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription(/Enter your email address\./);
    // The next Tab continues into the form, at the first field.
    await page.keyboard.press("Tab");
    await expect(page.getByRole("textbox", { name: "Name", exact: true })).toBeFocused();
  });

  test("the inbox can be operated with the keyboard alone", async ({ page, mailbox }) => {
    void mailbox;
    const checkbox = page.getByRole("checkbox", { name: `Select conversation: ${seed.roadmap}` });
    await checkbox.focus();
    await page.keyboard.press("Space");
    await expect(checkbox).toBeChecked();
    await expect(page.getByText("1 selected")).toBeVisible();

    // Star: a toggle button that exposes its state.
    await page.keyboard.press("Tab");
    const star = page.getByRole("button", { name: `Star conversation: ${seed.roadmap}` });
    await expect(star).toBeFocused();
    await expect(star).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Enter");
    await expect(star).toHaveAttribute("aria-pressed", "false");

    // Open the conversation from the keyboard.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1, name: seed.roadmap })).toBeVisible();
  });

  test("focus is always visible", async ({ page, mailbox }) => {
    void mailbox;
    for (const control of [
      page.getByRole("link", { name: "Compose" }),
      page.getByRole("searchbox", { name: "Search mail" }),
      page.getByRole("button", { name: "Archive" }),
      page.getByRole("link", { name: seed.roadmap }),
    ]) {
      await control.focus();
      // Simulate keyboard focus so :focus-visible applies.
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const outline = await control.evaluate((element) => {
        const style = getComputedStyle(element);
        return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
      });
      expect(outline.style).not.toBe("none");
      expect(outline.width).toBeGreaterThanOrEqual(2);
    }
  });
});

test.describe("announcements and structure", () => {
  test("results of actions are announced through a live region that exists up front", async ({ page, mailbox }) => {
    void mailbox;
    const live = page.getByRole("region", { name: "Notifications" }).getByRole("list");
    await expect(live).toHaveAttribute("aria-live", "polite");
    await expect(live).toBeEmpty();

    await page.getByRole("button", { name: "Archive" }).click();
    await expect(live).toHaveText(/Select at least one conversation first\./);
    await live.getByRole("button", { name: "Dismiss notification" }).click();
    await expect(live).toBeEmpty();
  });

  test("each page has one main landmark, one h1, a banner and named navigation", async ({ page, mailbox }) => {
    void mailbox;
    for (const path of ["/mail/inbox", "/mail/inbox/t1", "/mail/compose", "/mail/settings"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("navigation", { name: "Folders" })).toBeVisible();
      await expect(page.getByRole("search")).toBeVisible();
    }
  });

  test("client-side navigation updates the title, which the route announcer reads out", async ({ page, mailbox }) => {
    void mailbox;
    await page.getByRole("link", { name: "Compose" }).click();
    await expect(page).toHaveTitle("New message · Pigeon");
    await expect(page.locator("#__next-route-announcer__")).toHaveText(/New message/);
  });

  test("unread conversations are distinguishable without relying on bold text", async ({ page, mailbox }) => {
    void mailbox;
    await expect(page.getByRole("link", { name: seed.roadmap })).toHaveAccessibleName(/^Unread\./);
    await expect(page.getByRole("link", { name: seed.lunch })).not.toHaveAccessibleName(/Unread/);
  });
});

test.describe("resilient layout", () => {
  test("content reflows at 320 CSS pixels without horizontal scrolling (WCAG 1.4.10)", async ({ page, mailbox }) => {
    void mailbox;
    await page.setViewportSize({ width: 320, height: 640 });
    for (const path of ["/", "/login", "/mail/inbox", "/mail/inbox/t1", "/mail/compose"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // Measure the finished page, not the skeletons it streams in behind.
      await expect(page.getByRole("status", { name: /^Loading/ })).toHaveCount(0);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} scrolls horizontally`).toBeLessThanOrEqual(0);
    }
  });

  test("pointer targets are at least 24 by 24 CSS pixels (WCAG 2.5.8)", async ({ page, mailbox }) => {
    void mailbox;
    const tooSmall = await page
      .locator("main, header, aside")
      .locator("a, button, input, summary")
      .filter({ visible: true })
      .evaluateAll((elements) =>
        elements
          .map((element) => {
            // A checkbox's target is its (larger) label.
            const target = element.closest("label") ?? element;
            const box = target.getBoundingClientRect();
            return { name: element.outerHTML.slice(0, 80), width: box.width, height: box.height };
          })
          .filter((box) => box.width < 24 || box.height < 24),
      );
    expect(tooSmall).toEqual([]);
  });

  test("skeleton animations stop when the user prefers reduced motion", async ({ page, mailbox }) => {
    void mailbox;
    await page.emulateMedia({ reducedMotion: "reduce" });
    // "Related conversations" is slow on purpose, so a skeleton stays on
    // screen long enough to be inspected.
    await page.getByRole("link", { name: seed.lunch }).click();
    const animation = await page
      .getByRole("status")
      .locator(".skeleton")
      .first()
      .evaluate((element) => getComputedStyle(element).animationName);
    expect(animation).toBe("none");
  });
});
