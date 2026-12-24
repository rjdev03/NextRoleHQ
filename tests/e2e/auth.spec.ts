
import { test, expect } from "@playwright/test";
import { registerTestAccount } from "./helpers";

test.describe("Authentication", () => {
  test("landing page loads successfully", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        name: "Your career search, under control.",
      })
    ).toBeVisible();

    await page
      .getByRole("button", { name: "Get started for free" })
      .click();

    await expect(page).toHaveURL(/\/sign-up$/);
  });

  test("unauthenticated users cannot access the dashboard", async ({
    page,
  }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/sign-in$/);

    await expect(
      page.getByText("Welcome back", { exact: true })
    ).toBeVisible();

    await expect(
      page
        .locator("form")
        .getByRole("button", { name: /^sign in$/i })
    ).toBeVisible();
  });

  test("registration creates an account and initializes its board", async ({
    page,
  }) => {
    await registerTestAccount(page);

    await expect(
      page.getByRole("link", { name: "Overview" })
    ).toBeVisible();

    const defaultColumns = [
      "Wish List",
      "Applied",
      "Interviewing",
      "Offer",
      "Rejected",
    ];

    for (const column of defaultColumns) {
      await expect(
        page.getByText(column, { exact: true })
      ).toBeVisible();
    }
  });

  test("user can sign in and sign out", async ({ page }) => {
    const account = await registerTestAccount(page);

    await page
      .locator('[data-slot="dropdown-menu-trigger"]')
      .first()
      .click();

    await page.getByRole("menuitem", { name: "Log Out" }).click();

    await expect(page).toHaveURL(/\/sign-in$/);

    await page.getByLabel("Email address").fill(account.email);
    await page.getByLabel("Password").fill(account.password);

    await page
      .locator("form")
      .getByRole("button", { name: /^sign in$/i })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);

    await expect(
      page.getByRole("link", { name: "Overview" })
    ).toBeVisible();
  });
});
