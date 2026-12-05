import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = "e2e@example.com";
const ADMIN_PASSWORD = "E2e-Password-2026!";

test("admin can create and delete a post", async ({ page }) => {
  const stamp = Date.now();
  const title = `E2E Created ${stamp}`;
  const slug = `e2e-created-${stamp}`;
  const content = `E2E created body ${stamp}`;

  await page.goto("/admin/login");
  await page.fill("#email", ADMIN_EMAIL);
  await page.fill("#password", ADMIN_PASSWORD);
  await page.getByRole("button", { name: /Masuk ke Dashboard/ }).click();
  await expect(page).toHaveURL(/\/admin\/?$/);

  await page.goto("/admin/posts/new");
  await page.fill("#post-title", title);
  await page.locator("#post-category").click();
  await page.getByRole("option", { name: "E2E Category" }).click();
  await page
    .getByPlaceholder("Tulis konten Markdown di sini...")
    .fill(`## ${content}`);

  await page.getByRole("button", { name: "Publish Post" }).click();
  await expect(page).toHaveURL(/\/admin\/posts$/);

  const row = page.locator("tr", { hasText: title });
  await expect(row).toBeVisible();

  await page.goto(`/blog/${slug}`);
  await expect(
    page.getByRole("heading", { name: title, level: 1 })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: content, level: 2 })
  ).toBeVisible();

  await page.goto("/admin/posts");
  const createdRow = page.locator("tr", { hasText: title });
  await createdRow.getByRole("button", { name: "Delete post" }).click();
  await page.getByRole("button", { name: "Hapus", exact: true }).click();
  await expect(page.getByText("Artikel dihapus")).toBeVisible();

  // Let the revalidation webhook finish before the first public read.
  await page.waitForTimeout(1_000);

  await expect
    .poll(
      async () => {
        await page.goto(`/blog/${slug}`);
        return (await page.locator("body").innerText()).includes(
          "This page could not be found"
        );
      },
      { timeout: 20_000 }
    )
    .toBe(true);
});
