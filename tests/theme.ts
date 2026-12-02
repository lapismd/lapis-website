import { expect, type Page } from "@playwright/test";

export async function setTheme(page: Page, theme: string) {
  const toggle = page.getByRole("switch", { name: "Dark mode" });
  await expect(toggle).toBeVisible();
  if ((await toggle.isChecked()) !== (theme === "dark")) await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}
