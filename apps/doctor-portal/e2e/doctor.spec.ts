import { test, expect } from "@playwright/test";

test.describe("Doctor Portal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("should display login page", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Sign In");
  });

  test("should login as doctor", async ({ page }) => {
    await page.fill('input[type="email"]', "doctor@medicare.com");
    await page.fill('input[type="password"]', "Doctor123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
  });

  test("should navigate to Patient Queue", async ({ page }) => {
    await page.fill('input[type="email"]', "doctor@medicare.com");
    await page.fill('input[type="password"]', "Doctor123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");
    await page.click('text=Patient Queue');
    await expect(page.locator("h1")).toContainText("Patient Queue");
  });
});
