import { test, expect } from "@playwright/test";

test.describe("Главная страница", () => {
  test("открыть главную страницу", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Juiciest Burgers!")).toBeVisible();
  });

  test("клик по кнопке добавить в корзину", async ({ page }) => {
    await page.goto("/");
    const addBtn = page.getByRole("button", { name: "Add to Cart" }).first();
    await page.waitForLoadState("networkidle");
    await addBtn.click();
    await expect(page.getByText("Remove from Cart")).toBeVisible();
  });

  test("скриншот главной страницы", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveScreenshot("home.png");
  });
});
