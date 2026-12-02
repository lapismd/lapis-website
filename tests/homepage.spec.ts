import { test, expect } from "@playwright/test";

const guide = "/help/getting-started/download-and-install/";
const demo = "https://app.lapis.md/";

test("homepage actions and community destinations", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Open web demo" }),
  ).toHaveAttribute("href", demo);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByText("Community")
    .click();
  await expect(page).toHaveURL(/#community$/);
  await expect(
    page.getByRole("link", { name: "Open Discord" }),
  ).toHaveAttribute(
    "href",
    "https://discord.com/channels/1511718088381562940/1511719335909916807",
  );
  await expect(
    page.getByRole("link", { name: "Visit the forum" }),
  ).toHaveAttribute("href", "https://forum.lapis.md/");
});

for (const width of [375, 768, 1440]) {
  test("workspace preview at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const tabs = page.getByRole("tablist", { name: "Workspace views" });
    for (const theme of ["light", "dark"]) {
      await page.getByLabel("Select theme").selectOption(theme);
      await tabs.getByRole("tab", { name: "Notes" }).click();
      let firstHeight;
      for (const name of ["Notes", "Graph", "Canvas"]) {
        const tab = tabs.getByRole("tab", { name });
        if (name !== "Notes") await page.keyboard.press("ArrowRight");
        await expect(tab).toBeFocused();
        await expect(tab).toHaveAttribute("aria-selected", "true");
        const panel = page.getByRole("tabpanel", { name, exact: true });
        const image = panel.locator('img[data-product-theme="' + theme + '"]');
        await expect(image).toBeVisible();
        const box = await image.evaluate(async (node) => {
          const img = node as HTMLImageElement;
          await img.decode();
          return {
            width: img.clientWidth,
            height: img.clientHeight,
            natural: img.naturalWidth,
          };
        });
        expect(box.natural).toBe(2400);
        expect(Math.abs(box.width - box.height * 1.5)).toBeLessThanOrEqual(1);
        const frame = await page.locator("main figure").boundingBox();
        firstHeight ??= frame!.height;
        expect(frame!.height).toBe(firstHeight);
        await expect(panel.locator("p")).toHaveText(/\S/);
      }
      await page.keyboard.press("Home");
      await expect(tabs.getByRole("tab", { name: "Notes" })).toBeFocused();
      await page.keyboard.press("End");
      await expect(tabs.getByRole("tab", { name: "Canvas" })).toBeFocused();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

const downloads = [
  { platform: "macOS", arch: "arm", bits: "64", target: "macos-arm64.zip" },
  { platform: "Linux", arch: "arm", bits: "64", target: "linux-arm64.tar.gz" },
  { platform: "Linux", arch: "x86", bits: "64", target: "linux-x64.tar.gz" },
  { platform: "macOS", target: guide + "#macos" },
  { platform: "Linux", target: guide + "#linux" },
  { platform: "Linux", deny: true, target: guide + "#linux" },
  { platform: "macOS", arch: "x86", bits: "64", target: guide },
  { platform: "Linux", arch: "arm", bits: "32", target: guide },
  { platform: "Windows", target: guide },
  { platform: "Chrome OS", target: guide },
  { platform: "Android", target: guide },
  { platform: "iPadOS", target: guide },
  { platform: "Unknown", target: guide },
];

for (const [i, device] of downloads.entries()) {
  test(
    "download selection " + i + " – " + device.platform,
    async ({ page }) => {
      await page.addInitScript((d) => {
        const legacyMac = d.platform === "iPadOS" || d.platform === "macOS";
        Object.defineProperties(navigator, {
          platform: { value: legacyMac ? "MacIntel" : d.platform },
          userAgent: {
            value: legacyMac
              ? "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)"
              : "Mozilla/5.0 (" + d.platform + ")",
          },
          maxTouchPoints: { value: d.platform === "iPadOS" ? 5 : 0 },
          userAgentData: {
            value:
              d.platform === "iPadOS" || (legacyMac && !d.arch)
                ? undefined
                : {
                    platform: d.platform,
                    mobile: d.platform === "Android",
                    getHighEntropyValues: async () => {
                      if (d.deny) throw new Error("Hints unavailable");
                      return {
                        architecture: d.arch ?? "",
                        bitness: d.bits ?? "",
                      };
                    },
                  },
          },
        });
      }, device);
      await page.goto("/");
      const link = page
        .getByRole("link", {
          name: /^(View desktop downloads|Download preview for|Choose .+ preview)/,
        })
        .first();
      if (device.target.startsWith("/")) {
        await expect(link).toHaveAttribute("href", device.target);
      } else {
        await expect(link).toHaveAttribute(
          "href",
          new RegExp(
            "/releases/download/.+" +
              device.target.replaceAll(".", "\\.") +
              "$",
          ),
        );
        await expect(
          page.getByRole("link", { name: "All platforms" }),
        ).toHaveAttribute("href", guide);
      }
      await expect(
        page.getByRole("link", { name: "Open web demo" }),
      ).toBeVisible();
    },
  );
}

test("homepage fallback without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(
      main.getByRole("link", { name: "View desktop downloads" }),
    ).toHaveAttribute("href", guide);
    await expect(
      main.getByRole("link", { name: "Open web demo" }),
    ).toHaveAttribute("href", demo);
    await expect(main.getByRole("img")).toHaveCount(1);
    await expect(main.getByRole("img")).toBeVisible();
    await expect(main.getByRole("tablist")).toHaveCount(0);
  } finally {
    await page.close();
  }
});
