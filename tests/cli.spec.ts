import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import cli from "../snapshots/cli-release.json" with { type: "json" };
import { setTheme } from "./theme";

test("CLI connects downloads, the landing page, the footer, and Help", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("#footer")
    .getByRole("link", { name: "CLI", exact: true })
    .click();
  await expect(page).toHaveURL(/\/cli\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your notes in the terminal.",
  );
  await page.getByRole("link", { name: "Download CLI" }).click();
  await expect(page).toHaveURL(/\/download\/#cli$/);
  const downloads = page.getByRole("region", { name: "Lapis CLI" });
  await expect(downloads).toContainText("Version " + cli.version);
  for (const { url } of cli.archives) {
    await expect(downloads.locator('a[href="' + url + '"]')).toBeVisible();
    await expect(
      downloads.locator('a[href="' + url + '.sha256"]'),
    ).toBeVisible();
  }
  await downloads.getByRole("link", { name: "CLI installation guide" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Lapis CLI" }),
  ).toBeVisible();
  await expect(
    page
      .locator(".sidebar-content")
      .getByRole("link", { name: "Lapis CLI", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("heading", { name: "Connect to Desktop" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Connect to Lapis Server" }),
  ).toBeVisible();
});

test("CLI examples copy exactly and the landing page fits a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.documentElement.dataset.copied = text;
        },
      },
    });
  });
  await page.goto("/cli/");
  const terminal = page.locator(".cli-terminal");
  const snippet = await terminal.locator("code").textContent();
  expect(snippet).toContain("\nlapis --target desktop vault list --json\n");
  await terminal
    .getByRole("button", { name: "Copy CLI examples" })
    .press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-copied", snippet!);
  for (const theme of ["light", "dark"]) {
    await setTheme(page, theme);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});
