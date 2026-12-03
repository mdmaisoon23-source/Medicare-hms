import { test, expect } from "@playwright/test";

test.describe("Pharmacy Portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("should display login page", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Sign In");
  });

  test("should login as pharmacist", async ({ page }) => {
    await page.fill('input[type="email"]', "pharmacist@medicare.com");
    await page.fill('input[type="password"]', "Pharmacist123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
  });

  test("should navigate to Medicine Master", async ({ page }) => {
    await page.fill('input[type="email"]', "pharmacist@medicare.com");
    await page.fill('input[type="password"]', "Pharmacist123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
    await page.click('text=Medicine Master');
    await expect(page.locator("h1")).toContainText("Medicine Master");
  });
});
