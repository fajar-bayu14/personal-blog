import { expect, test } from "@playwright/test";

test("home renders the live seeded post", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("E2E Seeded Article").first()).toBeVisible();
  await expect(page.getByText("Preview Mode: Data Dummy")).toHaveCount(0);
});

test("seeded article opens with its content", async ({ page }) => {
  await page.goto("/");
  await page.locator('a[href="/blog/e2e-seeded-article"]').first().click();

  await expect(page).toHaveURL(/\/blog\/e2e-seeded-article$/);
  await expect(
    page.getByRole("heading", { name: "E2E Seeded Article", level: 1 })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "E2E Seeded Content", level: 2 })
  ).toBeVisible();
});

test("search finds the seeded article", async ({ page }) => {
  await page.goto("/search?q=seeded");

  await expect(page.getByText("E2E Seeded Article").first()).toBeVisible({
    timeout: 15_000,
  });
});

test("unknown tag is empty, not every post", async ({ page }) => {
  const response = await page.goto("/tag/nonexistent-tag");

  expect(response?.status()).toBe(200);
  await expect(page.getByText("Belum ada artikel")).toBeVisible();
  await expect(page.getByText("E2E Seeded Article")).toHaveCount(0);
});
