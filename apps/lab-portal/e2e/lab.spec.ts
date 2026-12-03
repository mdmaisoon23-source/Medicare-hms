import { test, expect } from "@playwright/test";

test.describe("Lab Portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("should display login page", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Sign In");
  });

  test("should login as lab_technician", async ({ page }) => {
    await page.fill('input[type="email"]', "lab@medicare.com");
    await page.fill('input[type="password"]', "Lab123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
  });

  test("should navigate to Test Catalog", async ({ page }) => {
    await page.fill('input[type="email"]', "lab@medicare.com");
    await page.fill('input[type="password"]', "Lab123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
    await page.click('text=Test Catalog');
    await expect(page.locator("h1")).toContainText("Test Catalog");
  });
});
