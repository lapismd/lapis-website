import { test, expect } from "@playwright/test";

import { setTheme } from "./theme";
import release from "../snapshots/desktop-release.json" with { type: "json" };
import containers from "../snapshots/container-images.json" with { type: "json" };
const downloadPage = "/download/";
const demo = "https://app.lapis.md/";

test("header and footer wordmarks swap colors on hover and keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 976, height: 989 });
  await page.goto("/");
  const header = page.getByRole("banner");
  const footer = page.getByRole("contentinfo");
  for (const theme of ["dark", "light"]) {
    await setTheme(page, theme);
    const accent =
      theme === "dark" ? "rgb(167, 139, 250)" : "rgb(120, 82, 238)";
    const ink = theme === "dark" ? "rgb(229, 229, 229)" : "rgb(34, 34, 34)";
    const activeInk = theme === "dark" ? "rgb(255, 255, 255)" : ink;
    for (const [region, nextLink] of [
      [header, "Download"],
      [footer, "Discord"],
    ] as const) {
      const brand = region.getByRole("link", {
        name: "Lapis Notes",
        exact: true,
      });
      const lapis = brand.getByText("Lapis", { exact: true });
      const notes = brand.getByText("Notes", { exact: true });
      await expect(brand).toHaveAttribute("href", "/");
      await expect(brand.locator("img")).toHaveCSS("width", "24px");
      await expect(lapis).toHaveCSS("color", ink);
      await expect(notes).toHaveCSS("color", accent);

      await brand.hover();
      await expect(lapis).toHaveCSS("color", accent);
      await expect(notes).toHaveCSS("color", activeInk);
      await page.mouse.move(0, 0);
      await expect(lapis).toHaveCSS("color", ink);
      await expect(notes).toHaveCSS("color", accent);

      await region.getByRole("link", { name: nextLink, exact: true }).focus();
      await page.keyboard.press("Shift+Tab");
      await expect(brand).toBeFocused();
      await expect(lapis).toHaveCSS("color", accent);
      await expect(notes).toHaveCSS("color", activeInk);
    }
  }
});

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
  const community = page.getByRole("region", {
    name: "Meet the Lapis community",
  });
  await expect(community.getByRole("heading", { level: 3 })).toHaveCount(3);
  await expect(
    community.getByRole("link", { name: "Developer docs" }),
  ).toHaveAttribute("href", "/developers/");
  await expect(
    community.getByRole("link", { name: "Explore the plugin registry" }),
  ).toHaveAttribute("href", "https://registry.lapis.md/");
  await expect(community.locator("a svg[aria-hidden=true]")).toHaveCount(4);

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

for (const width of [320, 375, 768, 1440]) {
  test("workspace preview at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const tabs = page.getByRole("tablist", { name: "Workspace views" });
    const chooser = page.getByRole("combobox", { name: "Workspace view" });
    const views = ["Notes", "Graph", "Tasks", "Notebook", "Beancount"];
    const narrow = width < 680;
    for (const theme of ["light", "dark"]) {
      await setTheme(page, theme);
      if (narrow) {
        await expect(tabs).toBeHidden();
        await expect(chooser.locator("option")).toHaveText(views);
      } else {
        await expect(chooser).toBeHidden();
        await tabs.getByRole("tab", { name: "Notes" }).click();
        await expect(tabs.getByRole("tab")).toHaveCount(5);
        await expect(
          tabs.locator('button svg[aria-hidden="true"]'),
        ).toHaveCount(5);
      }
      const toolbar = (await page.locator(".workspace-toolbar").boundingBox())!;
      expect(toolbar.height).toBeLessThanOrEqual(39);
      let firstHeight;
      for (const name of views) {
        const control = narrow ? chooser : tabs.getByRole("tab", { name });
        if (narrow) {
          await chooser.selectOption(name);
        } else {
          if (name !== "Notes") await page.keyboard.press("ArrowRight");
          await expect(control).toBeFocused();
          await expect(control).toHaveAttribute("aria-selected", "true");
        }
        const bounds = (await control.boundingBox())!;
        expect(bounds.x).toBeGreaterThanOrEqual(toolbar.x);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(
          toolbar.x + toolbar.width,
        );
        const panel = page.getByRole(narrow ? "region" : "tabpanel", {
          name,
          exact: true,
        });
        const image = panel.locator('img[data-product-theme="' + theme + '"]');
        await expect(image).toBeVisible();
        if (name === "Beancount")
          await expect(image).toHaveAttribute(
            "src",
            "/media/beancount-dashboard." + theme + ".webp",
          );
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
        const caption = panel.locator("p");
        await expect(caption).toHaveText(/\S/);
        expect((await caption.boundingBox())!.height).toBeLessThanOrEqual(
          width < 400 ? 53 : 32,
        );
      }
      if (!narrow) {
        await page.keyboard.press("Home");
        await expect(tabs.getByRole("tab", { name: "Notes" })).toBeFocused();
        await page.keyboard.press("End");
        await expect(
          tabs.getByRole("tab", { name: "Beancount" }),
        ).toBeFocused();
      }
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

test("mobile workspace chooser keeps the selection on resize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/");
  const chooser = page.getByRole("combobox", { name: "Workspace view" });
  const tabs = page.getByRole("tablist", { name: "Workspace views" });
  await expect(tabs).toBeHidden();
  await expect(chooser).toHaveValue("Notes");
  const chevron = chooser.locator("..").locator("svg");
  await expect(chevron).toBeVisible();
  const chooserBounds = (await chooser.boundingBox())!;
  const iconBounds = (await chevron.boundingBox())!;
  expect(
    chooserBounds.x + chooserBounds.width - iconBounds.x - iconBounds.width,
  ).toBeGreaterThanOrEqual(8);
  await chooser.selectOption("Beancount");
  await expect(
    page.getByRole("region", { name: "Beancount", exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 1006, height: 900 });
  await expect(chooser).toBeHidden();
  await expect(tabs.getByRole("tab", { name: "Beancount" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await tabs.getByRole("tab", { name: "Graph" }).click();
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(chooser).toHaveValue("Graph");
  await expect(chooser).toBeFocused();
});

const downloads = [
  { platform: "macOS", arch: "arm", bits: "64", target: "macos-arm64.zip" },
  { platform: "Linux", arch: "arm", bits: "64", target: "linux-arm64.tar.gz" },
  { platform: "Linux", arch: "x86", bits: "64", target: "linux-x64.tar.gz" },
  { platform: "macOS", target: downloadPage + "#macos" },
  { platform: "Linux", target: downloadPage + "#linux" },
  { platform: "Linux", deny: true, target: downloadPage + "#linux" },
  { platform: "macOS", arch: "x86", bits: "64", target: downloadPage },
  { platform: "Linux", arch: "arm", bits: "32", target: downloadPage },
  { platform: "Windows", target: downloadPage },
  { platform: "Chrome OS", target: downloadPage },
  { platform: "Android", target: downloadPage },
  { platform: "iPadOS", target: downloadPage },
  { platform: "Unknown", target: downloadPage },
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
      for (const route of ["/", downloadPage]) {
        await page.goto(route);
        const link = page.locator("[data-desktop-download]");
        if (device.target.startsWith("/")) {
          const expected =
            route === downloadPage && device.target === downloadPage
              ? "#platforms"
              : device.target;
          await expect(link).toHaveAttribute("href", expected);
        } else {
          const asset = release.assets.find((asset) =>
            asset.name.endsWith(device.target),
          )!;
          await expect(link).toHaveAttribute("href", asset.url);
          if (route === "/")
            await expect(
              page.getByRole("link", { name: "All platforms" }),
            ).toHaveAttribute("href", downloadPage);
        }
        await expect(
          page.getByRole("link", { name: "Open web demo" }),
        ).toBeVisible();
      }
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
    ).toHaveAttribute("href", downloadPage);
    await expect(
      main.getByRole("link", { name: "Open web demo" }),
    ).toHaveAttribute("href", demo);
    const preview = main.getByRole("figure", {
      name: "Lapis workspace preview",
    });
    await expect(preview.getByRole("img")).toHaveCount(1);
    await expect(preview.getByRole("img")).toBeVisible();
    await expect(main.locator("#features").getByRole("img")).toHaveCount(6);
    await expect(main.getByRole("tablist")).toHaveCount(0);
    await expect(main.getByRole("combobox")).toHaveCount(0);
    await main.getByRole("link", { name: "View desktop downloads" }).click();
    await expect(
      main.getByRole("link", { name: "Choose a download" }),
    ).toHaveAttribute("href", "#platforms");
    await expect(
      main.getByRole("link", { name: "Open web demo" }),
    ).toHaveAttribute("href", demo);
    for (const asset of release.assets) {
      if (asset.name.endsWith(".zip") || asset.name.endsWith(".tar.gz"))
        await expect(main.locator('a[href="' + asset.url + '"]')).toBeVisible();
    }
  } finally {
    await page.close();
  }
});

test("plugin features link to the guides and registry", async ({ page }) => {
  await page.goto("/");
  const plugins = page.getByRole("region", { name: "Put your notes to work." });
  for (const [name, path] of [
    ["Links", "/help/editing/links-embeds-and-tags/"],
    ["Tasks", "/help/plugins/tasks/"],
    ["Notebook", "/help/plugins/notebook/"],
    ["Graph", "/help/plugins/graph-view/"],
    ["Bases", "/help/plugins/bases/"],
    ["Beancount", "https://registry.lapis.md/plugins/beancount/"],
  ]) {
    await expect(
      plugins.getByRole("link", { name, exact: true }),
    ).toHaveAttribute("href", path);
  }
  await expect(
    plugins.getByRole("link", { name: "Browse the plugin registry" }),
  ).toHaveAttribute("href", "https://registry.lapis.md/");
  for (const route of ["/", "/help/", "/download/"]) {
    await page.goto(route);
    await expect(
      page.locator('footer a[href="https://registry.lapis.md/"]').first(),
    ).toBeVisible();
  }
});

test("download page orders web and desktop builds and lists reviewed Docker images", async ({
  page,
}) => {
  await page.goto(downloadPage);
  await expect(page.locator("main h2")).toHaveText([
    "Web app",
    "Available downloads",
    "Lapis CLI",
    "Docker images",
  ]);
  await expect(
    page.locator("#browser").getByRole("link", { name: "Open web demo" }),
  ).toHaveAttribute("href", demo);
  await expect(page.locator(".release-date time")).toHaveAttribute(
    "datetime",
    release.publishedAt,
  );
  await expect(page.locator("#docker summary")).toHaveText([
    "Agent mods and loader",
  ]);
  await page.getByText("Agent mods and loader", { exact: true }).click();
  for (const image of containers.images) {
    await expect(
      page.locator("#docker code").filter({ hasText: image.image }),
    ).toBeVisible();
    await expect(
      page.locator('#docker a[href="' + image.packageUrl + '"]').first(),
    ).toBeVisible();
    expect(image.digest).toMatch(/^sha256:[0-9a-f]{64}$/);
  }
});

test("main site and docs share a keyboard-operable theme preference", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  const toggle = page.getByRole("switch", { name: "Dark mode" });
  const html = page.locator("html");
  const routes = ["/help/", "/developers/", "/"];

  for (const path of routes) {
    await page.goto(path);
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toBeChecked();
  }

  await toggle.press("Space");
  expect(
    await page.evaluate(() => localStorage.getItem("starlight-theme")),
  ).toBe("light");
  for (const path of routes) {
    await page.goto(path);
    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(toggle).not.toBeChecked();
  }
  await page.reload();
  await expect(toggle).not.toBeChecked();

  await page.goto("/developers/");
  await toggle.press("Enter");
  expect(
    await page.evaluate(() => localStorage.getItem("starlight-theme")),
  ).toBe("dark");
  for (const path of routes) {
    await page.goto(path);
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toBeChecked();
  }
  await page.reload();
  await expect(toggle).toBeChecked();
});

test("copy the Docker pull command and recover from denied clipboard access", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let attempts = 0;
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          attempts++;
          if (attempts === 1)
            throw new DOMException("Copy denied", "NotAllowedError");
          document.documentElement.dataset.copied = text;
        },
      },
    });
  });
  await page.goto("/download/");
  const copy = page.getByRole("button", { name: "Copy Docker pull command" });
  const snippet = page.locator(".copy-command");
  const copyIcon = copy.locator(".copy-icon");
  const tickIcon = copy.locator(".tick-icon");
  await expect(copy).toHaveText("");
  await expect(copyIcon).toBeVisible();
  await expect(tickIcon).toBeHidden();
  const command = await snippet.locator("code").innerText();
  expect(command).toBe(
    "docker pull " +
      containers.images.find((img) => img.group === "server")!.image,
  );
  await copy.press("Enter");
  await expect(snippet.getByRole("status")).toHaveText(/selected command/);
  await expect(copyIcon).toBeVisible();
  await expect(tickIcon).toBeHidden();
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(command);
  await copy.click();
  await expect(page.locator("html")).toHaveAttribute("data-copied", command);
  await expect(snippet.getByRole("status")).toHaveText("Copied to clipboard.");
  await expect(tickIcon).toBeVisible();
  await expect(copyIcon).toBeHidden();
  await expect(copyIcon).toBeVisible();
  await expect(tickIcon).toBeHidden();
});

test("feature cards show six illustrated workflows in both themes", async ({
  page,
}) => {
  await page.goto("/#features");
  const features = page.getByRole("region", {
    name: "Put your notes to work.",
  });
  for (const width of [375, 1006]) {
    await page.setViewportSize({ width, height: 989 });
    for (const theme of ["dark", "light"]) {
      await setTheme(page, theme);
      await expect(features.getByRole("heading", { level: 3 })).toHaveText([
        "Links",
        "Graph",
        "Tasks",
        "Notebook",
        "Bases",
        "Beancount",
      ]);
      const images = features.getByRole("img");
      await expect(images).toHaveCount(6);
      const boxes = [];
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((el) => (el as HTMLImageElement).decode());
        await expect(image).toHaveAttribute(
          "src",
          new RegExp("\\." + theme + "\\.webp$"),
        );
        boxes.push((await image.locator("..").boundingBox())!);
      }
      for (const box of boxes) {
        expect(Math.abs(box.width - boxes[0].width)).toBeLessThan(1);
        expect(Math.abs(box.height - boxes[0].height)).toBeLessThan(1);
      }
      if (width === 375)
        expect(boxes[1].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
      else expect(boxes[1].y).toBe(boxes[0].y);
    }
  }
});

test("site footer groups links beside the Lapis brand", async ({ page }) => {
  for (const route of ["/", "/download/", "/privacy/"]) {
    await page.goto(route);
    const footer = page.getByRole("contentinfo");
    const nav = footer.getByRole("navigation", { name: "Footer" });
    const social = footer.getByRole("list", { name: "Follow us" });
    await expect(social.getByRole("link")).toHaveText(["Discord", "GitHub"]);
    await expect(social.locator('a svg[aria-hidden="true"]')).toHaveCount(2);
    await expect(footer.getByRole("heading", { name: "Follow us" })).toHaveCSS(
      "font-weight",
      "400",
    );
    await expect(
      footer.getByRole("link", { name: "Lapis Notes" }),
    ).toHaveAttribute("href", "/");
    await expect(nav.getByRole("heading")).toHaveText([
      "Get started",
      "Learn",
      "Resources",
      "Community",
    ]);
    await expect(nav.getByRole("link", { name: "llms.txt" })).toHaveAttribute(
      "href",
      "/llms.txt",
    );
    await expect(nav.getByRole("link", { name: "Web demo" })).toHaveAttribute(
      "href",
      demo,
    );
    await expect(
      nav.getByRole("link", { name: "Plugin registry" }),
    ).toHaveAttribute("href", "https://registry.lapis.md/");
    await expect(footer.getByRole("link", { name: "Forum" })).toHaveAttribute(
      "href",
      "https://forum.lapis.md/",
    );
    await expect(footer.getByRole("link", { name: "Discord" })).toHaveAttribute(
      "href",
      /discord\.com\/channels\//,
    );
  }
});
