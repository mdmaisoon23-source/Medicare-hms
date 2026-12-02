import { test, expect } from "@playwright/test";

test.describe("Patient Portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("should display login page", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Sign In");
  });

  test("should login as patient", async ({ page }) => {
    await page.fill('input[type="email"]', "patient@medicare.com");
    await page.fill('input[type="password"]', "Patient123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
  });

  test("should access medical records", async ({ page }) => {
    await page.fill('input[type="email"]', "patient@medicare.com");
    await page.fill('input[type="password"]', "Patient123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
    await page.click('text=Medical Records');
    await expect(page.locator("h1")).toContainText("Medical Records");
  });
});
