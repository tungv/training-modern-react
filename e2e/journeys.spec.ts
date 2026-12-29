import { conversations, expect, formAlert, seed, signIn, test, testAccount } from "./fixtures";

/**
 * User journeys: the things people actually do with the app, driven through
 * the same roles and labels a screen reader user would rely on.
 */

test.describe("signing in", () => {
  test("redirects signed-out visitors to the sign-in page", async ({ page }) => {
    await page.goto("/mail/inbox");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in to the demo");
  });

  test("reports validation errors, keeps what was typed, then signs in", async ({ page }, testInfo) => {
    await page.goto("/login");
    await page.getByRole("textbox", { name: "Name", exact: true }).fill("Ada");
    await page.getByRole("textbox", { name: "Email address", exact: true }).fill("not-an-email");
    await page.getByRole("button", { name: "Open my mailbox" }).click();

    await expect(formAlert(page)).toHaveText("Check the highlighted fields and try again.");
    await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveValue("Ada");
    await expect(page.getByRole("textbox", { name: "Email address", exact: true })).toHaveValue("not-an-email");
    await expect(page.getByRole("textbox", { name: "Email address", exact: true })).toHaveAccessibleDescription(/Enter an email address like/);

    await page.getByRole("textbox", { name: "Email address", exact: true }).fill(testAccount(testInfo).email);
    await page.getByRole("button", { name: "Open my mailbox" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox" })).toBeVisible();
  });

  test("signs out", async ({ page, mailbox }) => {
    void mailbox;
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/mail/inbox");
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe("reading mail", () => {
  test.beforeEach(({ mailbox }) => void mailbox);

  test("lists the inbox with unread counts and pagination", async ({ page }) => {
    await expect(page).toHaveTitle("Inbox · Pigeon");
    await expect(page.getByRole("link", { name: `Inbox ${seed.inboxUnread} unread` })).toHaveAttribute("aria-current", "page");
    await expect(page.getByText(`Page 1 of 2 · ${seed.inboxTotal} conversations`)).toBeVisible();

    await page.getByRole("link", { name: "Older" }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(conversations(page)).toHaveCount(10);
    await expect(page.getByRole("link", { name: "Newer" })).toBeVisible();
  });

  test("opening an unread conversation marks it read", async ({ page }) => {
    await page.getByRole("link", { name: seed.handoff }).click();
    await expect(page.getByRole("heading", { level: 1, name: seed.handoff })).toBeVisible();
    await expect(page).toHaveTitle(`${seed.handoff} · Pigeon`);
    await expect(page.getByRole("list", { name: "Messages" }).getByRole("listitem")).toHaveCount(1);
    // The cached sidebar count is invalidated by the action.
    await expect(page.getByRole("link", { name: `Inbox ${seed.inboxUnread - 1} unread` })).toBeVisible();

    await page.getByRole("link", { name: "Back to Inbox" }).click();
    await expect(page.getByRole("link", { name: seed.handoff })).not.toContainText("Unread.");
  });

  test("shows a not-found page for unknown folders and conversations", async ({ page }) => {
    await page.goto("/mail/nope");
    await expect(page.getByRole("heading", { level: 1, name: "We can’t find that" })).toBeVisible();
    await page.goto("/mail/inbox/t9999");
    await expect(page.getByRole("heading", { level: 1, name: "We can’t find that" })).toBeVisible();
  });

  test("searches from the header and keeps the query in the URL", async ({ page }) => {
    await page.getByRole("searchbox", { name: "Search mail" }).fill("wellington");
    await page.getByRole("searchbox", { name: "Search mail" }).press("Enter");

    await expect(page).toHaveURL(/\/mail\/all\?q=wellington/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Search results for “wellington”");
    await expect(conversations(page)).toHaveCount(2);
    await expect(page.getByRole("searchbox", { name: "Search mail" })).toHaveValue("wellington");

    await page.goto("/mail/all?q=zzzz");
    await expect(page.getByText("No conversations match “zzzz”.")).toBeVisible();
  });

  test("filters by label", async ({ page }) => {
    await page.getByRole("link", { name: "Travel", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Travel" })).toBeVisible();
    await expect(conversations(page)).toHaveCount(2);
    await expect(page.getByRole("link", { name: "Travel", exact: true })).toHaveAttribute("aria-current", "page");
  });
});

test.describe("writing mail", () => {
  test.beforeEach(({ mailbox }) => void mailbox);

  test("validates a new message on the server and keeps the draft text", async ({ page }) => {
    await page.getByRole("link", { name: "Compose" }).click();
    await page.getByRole("textbox", { name: "To", exact: true }).fill("jonas@northwind.example, nope");
    await page.getByRole("textbox", { name: "Message", exact: true }).fill("Hello there");
    await page.getByRole("button", { name: "Send", exact: true }).click();

    await expect(formAlert(page)).toHaveText("Your message was not sent. Fix the errors below.");
    await expect(formAlert(page)).toBeFocused();
    await expect(page.getByRole("textbox", { name: "To", exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("textbox", { name: "To", exact: true })).toHaveAccessibleDescription(/"nope" is not a valid email address/);
    await expect(page.getByRole("textbox", { name: "Subject", exact: true })).toHaveAccessibleDescription("Add a subject.");
    await expect(page.getByRole("textbox", { name: "Message", exact: true })).toHaveValue("Hello there");
  });

  test("sends a message and shows it in Sent", async ({ page }) => {
    await page.getByRole("link", { name: "Compose" }).click();
    await page.getByRole("textbox", { name: "To", exact: true }).fill("jonas@northwind.example");
    await page.getByRole("textbox", { name: "Subject", exact: true }).fill("Offsite venue shortlist");
    await page.getByRole("textbox", { name: "Message", exact: true }).fill("Three options attached.");
    await page.getByRole("button", { name: "Send", exact: true }).click();

    await expect(page).toHaveURL(/\/mail\/sent$/);
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("Message sent.");
    await expect(conversations(page).first()).toContainText("Offsite venue shortlist");
  });

  test("saves a draft, reopens it and sends it", async ({ page }) => {
    await page.getByRole("link", { name: "Compose" }).click();
    await page.getByRole("textbox", { name: "Subject", exact: true }).fill("Half-finished thought");
    await page.getByRole("button", { name: "Save draft" }).click();

    await expect(page).toHaveURL(/\/mail\/drafts$/);
    await expect(page.getByRole("link", { name: "Drafts 2 drafts" })).toBeVisible();
    await page.getByRole("link", { name: /Half-finished thought/ }).click();

    await expect(page.getByRole("textbox", { name: "Subject", exact: true })).toHaveValue("Half-finished thought");
    await page.getByRole("textbox", { name: "To", exact: true }).fill("dana@northwind.example");
    await page.getByRole("textbox", { name: "Message", exact: true }).fill("Now finished.");
    await page.getByRole("button", { name: "Send", exact: true }).click();

    await expect(page).toHaveURL(/\/mail\/sent$/);
    await expect(conversations(page).first()).toContainText("Half-finished thought");
    await expect(page.getByRole("link", { name: "Drafts 1 drafts" })).toBeVisible();
  });

  test("replies in a conversation", async ({ page }) => {
    await page.getByRole("link", { name: seed.lunch }).click();
    const messages = page.getByRole("list", { name: "Messages" }).getByRole("listitem");
    await expect(messages).toHaveCount(2);

    await page.getByRole("button", { name: "Send reply" }).click();
    await expect(formAlert(page)).toHaveText("Your reply is empty.");

    await page.getByRole("textbox", { name: "Reply", exact: true }).fill("Booked for 12:30.");
    await page.getByRole("button", { name: "Send reply" }).click();
    await expect(messages).toHaveCount(3);
    await expect(messages.last()).toContainText("Booked for 12:30.");
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("Reply sent.");
    await expect(page.getByRole("textbox", { name: "Reply", exact: true })).toHaveValue("");
  });
});

test.describe("organising mail", () => {
  test.beforeEach(({ mailbox }) => void mailbox);

  test("archives several conversations at once and undoes it", async ({ page }) => {
    await page.getByRole("checkbox", { name: `Select conversation: ${seed.flight}` }).check();
    await page.getByRole("checkbox", { name: `Select conversation: ${seed.lunch}` }).check();
    await expect(page.getByText("2 selected")).toBeVisible();

    await page.getByRole("button", { name: "Archive" }).click();
    const notifications = page.getByRole("region", { name: "Notifications" });
    await expect(notifications).toContainText("2 conversations archived.");
    await expect(page.getByRole("link", { name: seed.lunch })).toHaveCount(0);
    await expect(page.getByText(`Page 1 of 2 · ${seed.inboxTotal - 2} conversations`)).toBeVisible();
    // Archiving an unread conversation updates the cached unread count too.
    await expect(page.getByRole("link", { name: `Inbox ${seed.inboxUnread - 1} unread` })).toBeVisible();

    await notifications.getByRole("button", { name: "Undo" }).click();
    await expect(page.getByRole("link", { name: seed.lunch })).toBeVisible();
    await expect(page.getByText(`Page 1 of 2 · ${seed.inboxTotal} conversations`)).toBeVisible();
    await expect(notifications).not.toContainText("archived");
  });

  test("a notification can be dismissed, and waits while it has keyboard focus", async ({ page }) => {
    await page.getByRole("checkbox", { name: `Select conversation: ${seed.lunch}` }).check();
    await page.getByRole("button", { name: "Archive" }).click();
    const notifications = page.getByRole("region", { name: "Notifications" });
    await expect(notifications).toContainText("1 conversation archived.");

    // Notifications leave on their own after 8 seconds, unless someone is
    // on them: time to read is not something to take away (WCAG 2.2.1).
    const dismiss = notifications.getByRole("button", { name: "Dismiss notification" });
    await dismiss.focus();
    await page.waitForTimeout(9000);
    await expect(notifications).toContainText("1 conversation archived.");

    await dismiss.press("Enter");
    await expect(notifications).not.toContainText("archived");
    // The live region itself stays: it must exist before it has anything to say.
    await expect(notifications.getByRole("list")).toBeAttached();
  });

  test("selects a whole page and reports an empty selection", async ({ page }) => {
    await page.getByRole("button", { name: "Mark as read" }).click();
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("Select at least one conversation first.");

    await page.getByRole("checkbox", { name: "Select all conversations on this page" }).check();
    await expect(page.getByText("20 selected")).toBeVisible();
    await page.getByRole("button", { name: "Mark as read" }).click();
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("20 conversations marked as read.");
    await expect(page.getByRole("link", { name: "Inbox", exact: true })).toBeVisible();
    await expect(page.getByText("20 selected")).toHaveCount(0);
  });

  test("selects a range with shift-click and forgets rows that leave the list", async ({ page }) => {
    const selectAll = page.getByRole("checkbox", { name: "Select all conversations on this page" });
    const rows = page.getByRole("checkbox", { name: /^Select conversation:/ });
    await rows.nth(1).click();
    await rows.nth(4).click({ modifiers: ["Shift"] });
    await expect(page.getByText("4 selected")).toBeVisible();
    // Some, but not all: the "select all" box shows the mixed state.
    expect(await selectAll.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);

    await page.getByRole("button", { name: "Archive" }).click();
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("4 conversations archived.");
    await expect(page.getByText(/\d+ selected/)).toHaveCount(0);
    expect(await selectAll.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(false);

    // The page refills from the next one; the archived rows are not counted.
    await selectAll.check();
    await expect(page.getByText("20 selected")).toBeVisible();
    await selectAll.uncheck();
    await expect(page.getByText(/\d+ selected/)).toHaveCount(0);
  });

  test("stars a conversation optimistically", async ({ page }) => {
    const star = page.getByRole("button", { name: `Star conversation: ${seed.lunch}` });
    await expect(star).toHaveAttribute("aria-pressed", "false");

    // Hold the Server Action's request back: the star must not wait for it.
    await page.route("**/mail/inbox", async (route) => {
      if (route.request().method() === "POST") {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      await route.continue();
    });
    await star.click();
    await expect(star).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
    await page.unroute("**/mail/inbox");
    await expect(page.getByRole("link", { name: `Starred ${seed.starred + 1} starred` })).toBeVisible();

    await page.getByRole("link", { name: /^Starred/ }).click();
    await expect(page.getByRole("link", { name: seed.lunch })).toBeVisible();
  });

  test("moves a conversation to Trash and deletes it forever", async ({ page }) => {
    await page.getByRole("link", { name: seed.lunch }).click();
    // The list has a "Move to Trash" button too: wait for the conversation.
    await expect(page.getByRole("heading", { level: 1, name: seed.lunch })).toBeVisible();
    await page.getByRole("button", { name: "Move to Trash" }).click();

    await expect(page).toHaveURL(/\/mail\/inbox$/);
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("Conversation moved to Trash.");
    await expect(page.getByRole("link", { name: seed.lunch })).toHaveCount(0);

    await page.getByRole("link", { name: /^Trash/ }).click();
    await page.getByRole("checkbox", { name: `Select conversation: ${seed.lunch}` }).check();
    await page.getByRole("button", { name: "Delete forever" }).click();
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("1 conversation deleted forever.");
    await expect(conversations(page)).toHaveCount(1);
  });

  test("changes the labels on a conversation", async ({ page }) => {
    await page.getByRole("link", { name: seed.lunch }).click();
    await page.getByText("Labels: Personal").click();
    await page.getByRole("checkbox", { name: "Travel" }).check();
    await page.getByRole("button", { name: "Save labels" }).click();
    await expect(page.getByText("Labels: Personal, Travel")).toBeVisible();
  });
});

test.describe("settings", () => {
  test.beforeEach(({ mailbox }) => void mailbox);

  test("creates and deletes labels, updating the cached sidebar", async ({ page }) => {
    await page.getByRole("link", { name: "Settings" }).click();
    await page.getByRole("textbox", { name: "New label", exact: true }).fill("Urgent");
    await page.getByRole("button", { name: "Add label" }).click();

    await expect(page.getByRole("status").filter({ hasText: "Label \"Urgent\" created." })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Folders" }).getByRole("link", { name: "Urgent" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "New label", exact: true })).toHaveValue("");

    await page.getByRole("textbox", { name: "New label", exact: true }).fill("urgent");
    await page.getByRole("button", { name: "Add label" }).click();
    await expect(page.getByRole("textbox", { name: "New label", exact: true })).toHaveAccessibleDescription(/already exists/);

    await page.getByRole("button", { name: "Delete label Urgent" }).click();
    await expect(page.getByRole("navigation", { name: "Folders" }).getByRole("link", { name: "Urgent" })).toHaveCount(0);
  });

  test("saves theme and density, and applies them before first paint", async ({ page }) => {
    await page.getByRole("link", { name: "Settings" }).click();
    await page.getByRole("radio", { name: "Dark" }).check();
    await page.getByRole("radio", { name: "Compact" }).check();
    await page.getByRole("button", { name: "Save preferences" }).click();

    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(html).toHaveAttribute("data-density", "compact");

    // On a fresh load the inline script must set the theme before any paint:
    // the attribute is already there when the document starts loading.
    await page.goto("/", { waitUntil: "commit" });
    await expect(html).toHaveAttribute("data-theme", "dark");
    await page.goto("/mail/settings");
    await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  test("keeps each user's mailbox private", async ({ page, browser }, testInfo) => {
    await page.getByRole("link", { name: seed.lunch }).click();
    // The list has a "Move to Trash" button too: wait for the conversation.
    await expect(page.getByRole("heading", { level: 1, name: seed.lunch })).toBeVisible();
    await page.getByRole("button", { name: "Move to Trash" }).click();
    await expect(page.getByText(`Page 1 of 2 · ${seed.inboxTotal - 1} conversations`)).toBeVisible();

    const other = await browser.newContext();
    const otherPage = await other.newPage();
    await signIn(otherPage, testInfo, "Someone Else");
    await expect(otherPage.getByText(`Page 1 of 2 · ${seed.inboxTotal} conversations`)).toBeVisible();
    await other.close();
  });
});
