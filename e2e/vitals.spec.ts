import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { conversations, expect, seed, signIn, test } from "./fixtures";

/**
 * Core Web Vitals budgets, measured in a real browser against the production
 * build with Google's `web-vitals` library (the same code that feeds field
 * data), under a 4x CPU slowdown to approximate a mid-range phone.
 *
 * These are lab numbers on a local server: they catch regressions (a layout
 * shift, a blocking script, a slow interaction), they do not replace field
 * monitoring. Run with `npm run test:vitals` (one test at a time).
 */

const BUDGET = {
  // Lab budgets sit well inside the "good" field thresholds (TTFB 800 ms,
  // FCP 1.8 s, LCP 2.5 s, CLS 0.1, INP 200 ms): a local server has no network
  // latency, so anything close to those numbers here is already a regression.
  ttfb: 200, // ms
  fcp: 1000, // ms
  lcp: 1500, // ms
  cls: 0.05,
  inp: 200, // ms
  /** Compressed JavaScript downloaded for the first view of a public page. */
  publicJsKb: 200,
};

const webVitalsSource = readFileSync(
  join(process.cwd(), "node_modules/web-vitals/dist/web-vitals.iife.js"),
  "utf8",
);

type Vitals = Partial<Record<"TTFB" | "FCP" | "LCP" | "CLS" | "INP", number>>;

async function throttleCpu(page: Page, rate = 4) {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate });
}

/** Loads web-vitals before any page script and collects every report. */
async function collectVitals(page: Page) {
  await page.addInitScript(`${webVitalsSource};
    window.__vitals = {};
    for (const on of ["onTTFB", "onFCP", "onLCP", "onCLS", "onINP"]) {
      webVitals[on]((metric) => { window.__vitals[metric.name] = metric.value; }, { reportAllChanges: true });
    }`);
}

/** LCP, CLS and INP are only final once the page is hidden. */
async function readVitals(page: Page): Promise<Vitals> {
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  return page.evaluate(() => (window as unknown as { __vitals: Vitals }).__vitals);
}

function expectGoodLoad(vitals: Vitals) {
  expect.soft(vitals.TTFB, "TTFB").toBeLessThan(BUDGET.ttfb);
  expect.soft(vitals.FCP, "FCP").toBeLessThan(BUDGET.fcp);
  expect.soft(vitals.LCP, "LCP").toBeLessThan(BUDGET.lcp);
  expect.soft(vitals.CLS ?? 0, "CLS").toBeLessThan(BUDGET.cls);
}

test.beforeEach(async ({ page }) => {
  await collectVitals(page);
});

for (const path of ["/", "/guide", "/login"]) {
  test(`public page ${path} loads within budget`, async ({ page }) => {
    await throttleCpu(page);
    await page.goto(path, { waitUntil: "networkidle" });
    const vitals = await readVitals(page);
    test.info().annotations.push({ type: "vitals", description: JSON.stringify(vitals) });
    expectGoodLoad(vitals);
  });
}

test("the home page ships a small JavaScript payload", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const bytes = await page.evaluate(() =>
    (performance.getEntriesByType("resource") as PerformanceResourceTiming[])
      .filter((entry) => entry.name.endsWith(".js"))
      .reduce((total, entry) => total + entry.transferSize, 0),
  );
  test.info().annotations.push({ type: "js-kb", description: (bytes / 1024).toFixed(1) });
  expect(bytes / 1024).toBeLessThan(BUDGET.publicJsKb);
});

test.describe("mailbox", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await signIn(page, testInfo);
    await expect(conversations(page)).toHaveCount(20);
  });

  test("the inbox paints its shell fast and streams data in without layout shift", async ({ page }) => {
    await throttleCpu(page);
    await page.reload();
    await expect(conversations(page)).toHaveCount(20);
    await expect(page.getByRole("link", { name: `Inbox ${seed.inboxUnread} unread` })).toBeVisible();
    await expect(page.getByRole("link", { name: "Travel", exact: true })).toBeVisible();

    const vitals = await readVitals(page);
    test.info().annotations.push({ type: "vitals", description: JSON.stringify(vitals) });
    expectGoodLoad(vitals);
    // FCP is the static shell: it must not wait for the database (~450 ms).
    expect.soft(vitals.FCP, "shell paints before data").toBeLessThan(450);
  });

  test("a conversation page streams two regions in without layout shift", async ({ page }) => {
    await throttleCpu(page);
    await page.goto("/mail/inbox/t10");
    await expect(page.getByRole("heading", { level: 1, name: seed.interview })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Related conversations" }).getByRole("link")).not.toHaveCount(0);

    const vitals = await readVitals(page);
    test.info().annotations.push({ type: "vitals", description: JSON.stringify(vitals) });
    expectGoodLoad(vitals);
  });

  test("interactions respond within the INP budget", async ({ page }) => {
    await throttleCpu(page);
    await page.reload();
    await expect(conversations(page)).toHaveCount(20);

    // A mix of client-only and server-backed interactions.
    await page.getByRole("checkbox", { name: "Select all conversations on this page" }).click();
    await expect(page.getByText("20 selected")).toBeVisible();
    await page.getByRole("checkbox", { name: `Select conversation: ${seed.lunch}` }).click();
    await page.getByRole("button", { name: `Star conversation: ${seed.lunch}` }).click();
    await page.getByRole("searchbox", { name: "Search mail" }).pressSequentially("roadmap");
    await page.getByRole("button", { name: "Mark as read" }).click();
    await expect(page.getByRole("region", { name: "Notifications" })).toContainText("marked as read");

    const vitals = await readVitals(page);
    test.info().annotations.push({ type: "vitals", description: JSON.stringify(vitals) });
    expect(vitals.INP, "INP was measured").toBeGreaterThan(0);
    expect(vitals.INP, "INP").toBeLessThan(BUDGET.inp);
    expect(vitals.CLS ?? 0, "CLS during interaction").toBeLessThan(BUDGET.cls);
  });

  test("client-side navigation between folders causes no layout shift", async ({ page }) => {
    await page.reload();
    await expect(conversations(page)).toHaveCount(20);
    for (const folder of [/^Starred/, /^Sent/, /^Archive/, /^Inbox/]) {
      await page.getByRole("navigation", { name: "Folders" }).getByRole("link", { name: folder }).click();
      await expect(page.getByRole("status", { name: "Loading conversations" })).toHaveCount(0);
      await expect(conversations(page).first()).toBeVisible();
    }
    const vitals = await readVitals(page);
    test.info().annotations.push({ type: "vitals", description: JSON.stringify(vitals) });
    expect(vitals.CLS ?? 0, "CLS").toBeLessThan(BUDGET.cls);
  });
});
