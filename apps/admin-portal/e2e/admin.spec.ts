import { test, expect } from "@playwright/test";

test.describe("Admin Portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("should display login page", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Sign In");
  });

  test("should login as admin", async ({ page }) => {
    await page.fill('input[type="email"]', "admin@medicare.com");
    await page.fill('input[type="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
  });

  test("should navigate to Staff Management", async ({ page }) => {
    await page.fill('input[type="email"]', "admin@medicare.com");
    await page.fill('input[type="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
    await page.click('text=Staff Management');
    await expect(page.locator("h1")).toContainText("Staff Management");
  });
});
