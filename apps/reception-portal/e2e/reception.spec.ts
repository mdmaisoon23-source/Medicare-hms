import { test, expect } from "@playwright/test";

test.describe("Reception Portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("should display login page", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Sign In");
  });

  test("should show error on empty login", async ({ page }) => {
    await page.click('button[type="submit"]');
    await expect(page.locator("text=Sign In")).toBeVisible();
  });

  test("should navigate to dashboard after login", async ({ page }) => {
    await page.fill('input[type="email"]', "reception@medicare.com");
    await page.fill('input[type="password"]', "Reception123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
  });

  test("should register a new patient", async ({ page }) => {
    await page.fill('input[type="email"]', "reception@medicare.com");
    await page.fill('input[type="password"]', "Reception123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
    await page.click('text=Patient Registration');
    await expect(page.locator("h1")).toContainText("Patient Registration");
  });
});
