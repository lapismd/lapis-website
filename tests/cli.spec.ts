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
  await expect(
    page.getByRole("link", { name: "Save a context" }),
  ).toHaveAttribute(
    "href",
    "/help/getting-started/cli/#save-and-switch-contexts",
  );
  await expect(
    page.getByText("lapis --context work vault list --json", { exact: true }),
  ).toBeVisible();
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
  await expect(
    page.getByRole("heading", { name: "Save and switch contexts" }),
  ).toBeVisible();
  await expect(
    page.getByText("lapis context use personal", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "release CLI reference" }),
  ).toHaveAttribute(
    "href",
    `https://github.com/lapismd/lapis-server/blob/${cli.sourceCommit}/crates/lapis-cli/README.md`,
  );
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
  const tokens = terminal.locator('span[style*="--shiki-"]');
  expect(await tokens.count()).toBeGreaterThan(5);
  const examples = page.getByRole("region", {
    name: "What you can do with the CLI",
  });
  await expect(examples.getByRole("article")).toHaveCount(6);
  for (const heading of await examples
    .getByRole("heading", { level: 3 })
    .all()) {
    await expect(heading.locator('svg[aria-hidden="true"]')).toBeVisible();
    await expect(heading).toHaveCSS("display", "flex");
    await expect(heading).toHaveCSS("align-items", "center");
  }
  const macPaths = page.getByRole("tabpanel", { name: "macOS" });
  await expect(
    macPaths.getByText("~/.local/share/lapis/cli/lapis", { exact: true }),
  ).toBeVisible();
  await expect(
    macPaths.getByText("~/.local/bin/lapis", { exact: true }),
  ).toBeVisible();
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

test("documentation terminals join their headers and wrap long commands", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1046, height: 989 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.documentElement.dataset.copied = text;
        },
      },
    });
  });
  await page.goto("/help/getting-started/cli/");
  const terminals = page.locator(".expressive-code .frame.is-terminal");
  await expect(terminals).toHaveCount(6);
  for (const theme of ["dark", "light"]) {
    await setTheme(page, theme);
    for (const terminal of await terminals.all()) {
      const code = terminal.locator("pre");
      await expect(code).toHaveCSS("border-top-left-radius", "0px");
      await expect(code).toHaveCSS("border-top-right-radius", "0px");
      await expect(code).toHaveCSS("border-top-width", "0px");
      const layout = await terminal.evaluate((frame) => {
        const header = frame.querySelector("figcaption")!;
        const pre = frame.querySelector("pre")!;
        const button = frame
          .querySelector(".copy button")!
          .getBoundingClientRect();
        const bar = header.getBoundingClientRect();
        return {
          copyInHeader:
            button.top - bar.top >= 3 && bar.bottom - button.bottom >= 3,
          copyAtRight:
            button.right < bar.right && bar.right - button.right < 16,
          gap:
            pre.getBoundingClientRect().top -
            header.getBoundingClientRect().bottom,
          overflow: pre.scrollWidth - pre.clientWidth,
        };
      });
      expect(layout).toEqual({
        gap: 0,
        overflow: 0,
        copyInHeader: true,
        copyAtRight: true,
      });
    }
  }
  await terminals.nth(2).getByRole("button", { name: /copy/i }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute(
    "data-copied",
    'lapis --target desktop note list --vault "$VAULT_ID" --limit 25\n' +
      'lapis --target desktop note read --vault "$VAULT_ID" --path "Inbox/Meeting notes.md"',
  );
});

test("CLI install timeline and platform tabs expose the correct paths", async ({
  page,
}) => {
  await page.goto("/cli/#install");
  const install = page.getByRole("region", { name: "Install Lapis CLI" });
  const releaseLink = install.getByRole("link", {
    name: "CLI releases and checksums",
  });
  await expect(releaseLink).toHaveAttribute(
    "href",
    "https://github.com/lapismd/lapis-server/releases/tag/v" + cli.version,
  );
  await expect(releaseLink).toHaveClass(/site-button--secondary/);
  await expect(releaseLink.locator("svg")).toBeVisible();
  const steps = install.getByRole("list").filter({
    has: page.getByRole("heading", { name: "Download and verify" }),
  });
  await expect(steps.getByRole("heading")).toHaveText([
    "Download and verify",
    "Install the command",
    "Check your shell",
  ]);
  const mac = install.getByRole("tab", { name: "macOS" });
  const linux = install.getByRole("tab", { name: "Linux" });
  await expect(mac).toHaveAttribute("aria-selected", "true");
  const macPanel = install.getByRole("tabpanel", { name: "macOS" });
  await expect(macPanel).toContainText("shasum -a 256 -c FILE.sha256");
  await mac.focus();
  await mac.press("ArrowRight");
  await expect(linux).toBeFocused();
  await expect(linux).toHaveAttribute("aria-selected", "true");
  const linuxPanel = install.getByRole("tabpanel", { name: "Linux" });
  await expect(linuxPanel).toContainText("sha256sum -c FILE.sha256");
  await expect(linuxPanel).toContainText("~/.local/share/lapis/cli/lapis");
  await expect(linuxPanel).toContainText("~/.local/bin/lapis");
});
