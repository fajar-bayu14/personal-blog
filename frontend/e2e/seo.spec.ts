import { expect, test } from "@playwright/test";

test("homepage exposes site metadata and structured data", async ({ page }) => {
  await page.goto("/");
  const origin = new URL(page.url()).origin;

  await expect(page).toHaveTitle("E2E Blog");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "E2E blog description for metadata checks."
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    origin
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "E2E Blog"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://example.com/e2e-og.png"
  );

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();

  expect(jsonLd).toContain('"@type":"WebSite"');
  expect(jsonLd).toContain('"@type":"Organization"');
});

test("article exposes canonical, social metadata, and JSON-LD", async ({
  page,
}) => {
  await page.goto("/blog/e2e-seeded-article");
  const origin = new URL(page.url()).origin;

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${origin}/blog/e2e-seeded-article`
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "article"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://example.com/e2e-og.png"
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image"
  );

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();

  expect(jsonLd).toContain('"@type":"Article"');
  expect(jsonLd).toContain(`${origin}/blog/e2e-seeded-article`);
  expect(jsonLd).toContain('"@type":"Organization"');
});

test("search is not indexable", async ({ page }) => {
  await page.goto("/search");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/
  );
});

test("sitemap covers content and excludes private routes", async ({ page }) => {
  await page.goto("/");
  const origin = new URL(page.url()).origin;
  const response = await page.request.get(`${origin}/sitemap.xml`);

  expect(response.ok()).toBeTruthy();
  const xml = await response.text();

  expect(xml).toContain("/blog/e2e-seeded-article");
  expect(xml).toContain("/category/e2e-category");
  expect(xml).toContain("/tag/e2e-tag");
  expect(xml).not.toContain("/search");
  expect(xml).not.toContain("/admin");
  expect(xml).not.toContain("/api/");
});
