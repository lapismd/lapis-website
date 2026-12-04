import { test, expect } from "@playwright/test";
import { setTheme } from "./theme";

test("API source links use the reviewed public commit", async ({ page }) => {
  await page.goto("/developers/api-reference/class-docs/notificationmanager/");
  const links = page.locator(
    '.sl-markdown-content a[href*="github.com/lapismd/lapis-notes/blob/"]',
  );
  expect(await links.count()).toBeGreaterThan(0);
  for (const href of await links.evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLAnchorElement).href),
  ))
    expect(href).toMatch(
      /\/blob\/e157bf8cc5f9cdfa1b82bdfe728bc5cd06d4ebb7\/packages\/api\/src\//,
    );
});
import AxeBuilder from "@axe-core/playwright";

test("documentation headings have space above and below them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1099, height: 989 });
  for (const [route, id] of [
    ["/help/editing/basic-formatting/", "blockquotes"],
    ["/help/plugins/notebook/execution-and-stale-cells/", "auto-run-on-edit"],
    ["/developers/publishing/install-community-plugins/", "release-formats"],
  ]) {
    await page.goto(route);
    const heading = page.locator(`#${id}`);
    await expect(heading).toBeVisible();
    const gaps = await heading.evaluate((node) => {
      const block = node.closest(".sl-heading-wrapper") ?? node;
      const bounds = block.getBoundingClientRect();
      const previous = block.previousElementSibling!.getBoundingClientRect();
      const next = block.nextElementSibling!.getBoundingClientRect();
      return {
        above: bounds.top - previous.bottom,
        below: next.top - bounds.bottom,
      };
    });
    expect(gaps.above, route).toBeGreaterThanOrEqual(56);
    expect(gaps.below, route).toBeGreaterThanOrEqual(20);

    const titleGaps = await page.locator("main h1").evaluate((node) => {
      const title = node.getBoundingClientRect();
      const panel = node.closest(".content-panel")!.getBoundingClientRect();
      return {
        above: title.top - panel.top,
        below: panel.bottom - title.bottom,
      };
    });
    expect(titleGaps.above, route).toBeGreaterThanOrEqual(48);
    expect(titleGaps.below, route).toBeGreaterThanOrEqual(32);
  }
});

test("Markdown heading levels have distinct sizes on desktop and mobile", async ({
  page,
}) => {
  for (const width of [375, 1099]) {
    await page.setViewportSize({ width, height: 989 });
    await page.goto("/developers/api-reference/interfaces/vaultsession/");
    const sizes = await page
      .locator("main")
      .locator(
        "h1, #properties, #awaitappdatabase, #parameters, #options, #signal",
      )
      .evaluateAll((headings) =>
        headings.map((heading) =>
          parseFloat(getComputedStyle(heading).fontSize),
        ),
      );
    expect(sizes).toHaveLength(6);
    expect(sizes[0]).toBeLessThanOrEqual(38);
    expect(sizes[1]).toBeLessThanOrEqual(24);
    for (const [index, size] of sizes.slice(1).entries()) {
      expect(size).toBeLessThan(sizes[index]);
    }
  }
});

test("Help groups official plugins and links to Docker setup", async ({
  page,
}) => {
  await page.goto("/help/");
  const sidebar = page.locator(".sidebar-content");
  const firstParty = sidebar
    .locator("summary")
    .filter({ has: page.getByText("First-party plugins", { exact: true }) });
  const group = firstParty.locator("..");
  await expect(firstParty).toBeVisible();
  await expect(group).not.toHaveAttribute("open", "");
  await firstParty.click();
  for (const [name, href] of [
    ["Search", "/help/plugins/search/"],
    ["Graph view", "/help/plugins/graph-view/"],
    ["Beancount", "/help/plugins/beancount/"],
  ]) {
    const link = group.getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", href);
  }
  await group.getByRole("link", { name: "Beancount", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Beancount", level: 1 }),
  ).toBeVisible();
  await expect(group).toHaveAttribute("open", "");

  await page.goto("/download/");
  await page.getByRole("link", { name: "Docker deployment guide" }).click();
  await expect(
    page.getByRole("heading", { name: "Docker deployment", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Put it behind HTTPS" }),
  ).toBeVisible();
});

test("Developer docs link to Rust host services", async ({ page }) => {
  await page.goto("/developers/");
  const desktopContents = page.locator(".right-sidebar-panel");
  const mobileContents = page.locator("mobile-starlight-toc summary");
  await page.setViewportSize({ width: 1087, height: 989 });
  await expect(desktopContents).toBeHidden();
  await expect(mobileContents).toBeVisible();
  await page.setViewportSize({ width: 1088, height: 989 });
  await expect(desktopContents).toBeVisible();
  await expect(mobileContents).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    1088,
  );
  await page
    .locator(".sidebar-content summary")
    .filter({
      has: page.getByText("Host services", { exact: true }),
    })
    .click();
  await page
    .locator(".sidebar-content")
    .getByRole("link", { name: "Rust host services" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Rust host services", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Discover native operations" }),
  ).toBeVisible();
});

test("selected sidebar text remains readable in both themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 805, height: 988 });
  await page.goto("/help/");
  for (const theme of ["light", "dark"]) {
    await setTheme(page, theme);
    const selected = page
      .locator('.sidebar-content a[aria-current="page"]')
      .first();
    await expect(selected).toHaveText("Home");
    await expect(selected).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(selected).toHaveCSS(
      "background-color",
      theme === "light" ? "rgb(109, 71, 224)" : "rgb(122, 76, 222)",
    );
  }
});

for (const width of [375, 768, 1440]) {
  test(`navigation, themes and layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: "A home for your ideas.",
      }),
    ).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await setTheme(page, "light");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page
      .getByRole("link", { name: "Getting started", exact: true })
      .click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("h1")).toHaveText("Create a vault");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).not.toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width < 800) {
      const menu = page.getByRole("button", { name: "Menu" });
      await menu.press("Enter");
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      await menu.press("Enter");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    }
  });
}
test("docs graph fits all nodes and keeps readable labels after loading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1099, height: 989 });
  let releaseSitemap!: () => void;
  const sitemapReady = new Promise<void>((resolve) => {
    releaseSitemap = resolve;
  });
  await page.route("**/sitegraph/sitemap.json", async (route) => {
    await sitemapReady;
    await route.continue();
  });
  const panel = page.locator(".docs-graph-panel");
  try {
    await page.goto("/developers/");
    await expect(panel).toBeVisible();
  } finally {
    releaseSitemap();
  }

  const graph = panel.locator("graph-component");
  const readGraph = () =>
    graph.evaluate((element) => {
      type GraphNode = {
        id: string;
        x: number;
        y: number;
        fullRadius: number;
        label: {
          alpha: number;
          x: number;
          y: number;
          width: number;
          height: number;
        };
      };
      const { renderer, simulator } = element as HTMLElement & {
        renderer?: {
          app: { stage: { scale: { x: number }; x: number; y: number } };
          canvas: HTMLCanvasElement;
        };
        simulator?: {
          currentNode?: GraphNode;
          nodes: GraphNode[];
          currentlyHovered: string;
        };
      };
      if (!renderer?.canvas || !simulator?.currentNode) return null;
      const bounds = renderer.canvas.getBoundingClientRect();
      const { stage } = renderer.app;
      const current = simulator.currentNode;
      const zoom = stage.scale.x;
      const screenX = (x: number) => stage.x + x * zoom;
      const screenY = (y: number) => stage.y + y * zoom;
      const x = screenX(current.x);
      const y = screenY(current.y);
      const allNodesFit = simulator.nodes.every((node) => {
        const radius = node.fullRadius * zoom;
        return (
          screenX(node.x) - radius >= 0 &&
          screenX(node.x) + radius <= bounds.width &&
          screenY(node.y) - radius >= 0 &&
          screenY(node.y) + radius <= bounds.height
        );
      });
      const labels = simulator.nodes
        .filter(({ label }) => label.alpha > 0.95)
        .map(({ label }) => ({
          x: screenX(label.x),
          y: screenY(label.y),
          width: label.width * zoom,
          height: label.height * zoom,
        }));
      const labelsOverlap = labels.some((a, index) =>
        labels
          .slice(index + 1)
          .some(
            (b) =>
              Math.abs(a.x - b.x) * 2 < a.width + b.width &&
              Math.abs(a.y - b.y) * 2 < a.height + b.height,
          ),
      );
      return {
        fromCenter: Math.hypot(x - bounds.width / 2, y - bounds.height / 2),
        x: bounds.left + x,
        y: bounds.top + y,
        allNodesFit,
        labelsOverlap,
        labelCount: labels.length,
        currentLabelInFooter:
          current.label.alpha > 0.95 &&
          screenY(current.label.y) + (current.label.height * zoom) / 2 >
            bounds.height - 8,
        hoveredCurrent: simulator.currentlyHovered === current.id,
      };
    });
  await expect
    .poll(async () => (await readGraph())?.fromCenter)
    .toBeLessThan(5);
  await expect.poll(readGraph).toMatchObject({
    allNodesFit: true,
    labelsOverlap: false,
    currentLabelInFooter: false,
  });
  const center = (await readGraph())!;
  expect(center.labelCount).toBeGreaterThan(1);
  await page.mouse.move(center.x, center.y);
  await expect.poll(readGraph).toMatchObject({
    hoveredCurrent: true,
    currentLabelInFooter: false,
    labelsOverlap: false,
  });
});

test("default docs theme, search and graph interactions", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("/help/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const graph = page.locator(".docs-graph-panel graph-component");
  await expect(graph).toBeVisible();
  await expect(graph.locator("canvas,svg").first()).toBeVisible();
  const fullscreen = graph.getByRole("button", {
    name: /fullscreen|full screen/i,
  });
  await fullscreen.click();
  await expect(graph.locator(".slsg-is-fullscreen")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(graph.locator(".slsg-is-fullscreen")).toHaveCount(0);
  await page
    .getByRole("button", { name: /Search/ })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Search", exact: true })
    .fill("vault");
  await expect(page.locator(".pagefind-ui__result").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/developers/api-reference/");
  await expect(page.locator(".docs-graph-panel")).toBeHidden();
});
for (const route of [
  "/",
  "/help/",
  "/help/getting-started/download-and-install/",
  "/download/",
  "/developers/",
  "/developers/api-reference/class-docs/app/",
  "/help/plugins/core-plugins-overview/",
  "/help/plugins/bases/",
  "/help/plugins/docs/",
  "/privacy/",
  "/license/",
  "/terms/",
]) {
  test(`accessible page and resolved images: ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.locator("img").evaluateAll((images) =>
      Promise.all(
        images.map((image) => {
          (image as HTMLImageElement).loading = "eager";
          return (image as HTMLImageElement).decode();
        }),
      ),
    );
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    expect(
      await page
        .locator("img")
        .evaluateAll((images) =>
          images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
        ),
    ).toBe(true);
  });
}

for (const theme of ["light", "dark"]) {
  test(`reviewed display regressions in ${theme} theme`, async ({ page }) => {
    await page.goto("/developers/getting-started/first-plugin/");
    await setTheme(page, theme);
    const code = page
      .locator("p > code")
      .filter({ hasText: "Plugin.addCommand()" })
      .first();
    await expect(code).toBeVisible();
    const colours = await code.evaluate((element) => ({
      foreground: getComputedStyle(element).color,
      background: getComputedStyle(element).backgroundColor,
    }));
    expect(colours.foreground).not.toBe(colours.background);
    const result = await new AxeBuilder({ page })
      .include(".sl-markdown-content")
      .analyze();
    expect(result.violations).toEqual([]);
    await page.goto("/developers/api-reference/class-docs/editorsuggest/");
    await expect(page.locator("h1")).toHaveText("EditorSuggest<T>");
    await expect(
      page.locator('.sidebar-content a[aria-current="page"]'),
    ).toHaveText("EditorSuggest<T>");
    for (const route of ["/help/", "/developers/"]) {
      await page.goto(route);
      const header = page.locator("header.header");
      const masthead = (await header.boundingBox())!;
      const sidebar = (await page.locator(".sidebar-pane").boundingBox())!;
      const main = (await page.locator("main").boundingBox())!;
      expect(masthead.x).toBeCloseTo(sidebar.x, 0);
      expect(masthead.width).toBeCloseTo(sidebar.width, 0);
      expect(main.y).toBeCloseTo(masthead.y, 0);
      const canvas = await page
        .locator("body")
        .evaluate((node) => getComputedStyle(node).backgroundColor);
      await expect(page.locator(".sidebar-pane")).toHaveCSS(
        "background-color",
        canvas,
      );
      await expect(
        page.locator(".sl-heading-wrapper.level-h2").first(),
      ).toHaveCSS("border-bottom-width", "0px");
      await expect(
        header.getByRole("button", { name: /Search/ }),
      ).toBeVisible();
    }
    await page.screenshot({ path: `.local/review/developers-${theme}.png` });
    await page.goto("/");
    await setTheme(page, theme);
    const hero = page.locator(
      `.workspace-preview [role="tabpanel"]:not([hidden]) img[data-product-theme="${theme}"]`,
    );
    await expect(hero).toBeVisible();
    await hero.evaluate((image) => (image as HTMLImageElement).decode());
    expect(
      await hero.evaluate((image) => (image as HTMLImageElement).naturalWidth),
    ).toBe(2400);
    await page.screenshot({ path: `.local/review/landing-${theme}.png` });
  });
}

for (const width of [375, 768, 975]) {
  test(`mobile contents label stays on one line at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 988 });
    await page.goto("/help/help-and-support/attributions/");
    const toggle = page.locator("mobile-starlight-toc summary .toggle");
    await expect(toggle).toBeVisible();
    const metrics = await toggle.evaluate((element) => {
      const text = [...element.childNodes].find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      const range = document.createRange();
      range.selectNodeContents(text!);
      return {
        lines: range.getClientRects().length,
        after: getComputedStyle(element, "::after").content,
      };
    });
    expect(metrics.lines).toBe(1);
    expect(metrics.after).toBe("none");
    await toggle.click();
    await expect(page.locator("#starlight__mobile-toc")).toHaveAttribute(
      "open",
      "",
    );
    await page.keyboard.press("Escape");
    await expect(page.locator("#starlight__mobile-toc")).not.toHaveAttribute(
      "open",
      "",
    );
  });
}

test("documentation links underline only on hover", async ({ page }) => {
  await page.goto("/help/help-and-support/attributions/");
  const link = page.getByRole("link", {
    name: "github.com/microsoft/vscode-docs",
    exact: true,
  });
  await expect(link).toHaveCSS("text-decoration-line", "none");
  await link.hover();
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

for (const width of [375, 1440]) {
  test(`complete plugin inventory and new guides at ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 988 });
    await page.goto("/help/plugins/core-plugins-overview/");
    async function selectTheme(theme: string) {
      const menu = page.getByRole("button", { name: "Menu", exact: true });
      if (width < 800) await menu.click();
      await setTheme(page, theme);
      if (width < 800) await menu.click();
    }
    const content = page.locator(".sl-markdown-content");
    await expect(content).toContainText("27 known plugins");
    const activeRows = content.locator("table tbody tr");
    await expect(activeRows).toHaveCount(19);
    await expect(
      activeRows.getByRole("link", { name: "AI", exact: true }),
    ).toHaveCount(0);
    await page.screenshot({
      path: testInfo.outputPath("plugin-overview.png"),
      fullPage: true,
    });
    await content.getByRole("link", { name: "AI", exact: true }).click();
    await expect(page.locator("h1")).toHaveText("AI");
    await expect(content).toContainText("retired");
    await expect(content).toContainText("Keep existing data in place");
    await expect(
      content.getByRole("link", { name: "Desktop AI", exact: true }),
    ).toHaveAttribute(
      "href",
      "https://github.com/lapismd/lapis-desktop/tree/main/src/components/ai",
    );
    await expect(
      content.locator('a[href*="lapis-plugins/tree/main/packages/ai"]'),
    ).toHaveCount(0);
    await expect(content.locator('img[src*="/media/ai-"]')).toHaveCount(0);
    await page.goto("/help/plugins/core-plugins-overview/");
    await content.getByRole("link", { name: "Docs", exact: true }).click();
    await expect(page.locator("h1")).toHaveText("Docs");
    await expect(page.locator(".sl-markdown-content")).toContainText(
      "Open docs",
    );
    for (const theme of ["light", "dark"]) {
      await selectTheme(theme);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await page.goto("/help/plugins/nostr-sync/");
    await expect(page.locator(".sl-markdown-content")).toContainText(
      "disabled by default",
    );
    await expect(
      page.locator('.sl-markdown-content a[href*="lapis-plugin-nostr-sync"]'),
    ).toHaveCount(0);
    await page.goto("/help/plugins/bases/");
    for (const theme of ["light", "dark"]) {
      await selectTheme(theme);
      const images = page.locator(
        `.product-media img[data-product-theme="${theme}"]`,
      );
      await expect(images).toHaveCount(2);
      for (const img of await images.all()) {
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            img.evaluate(
              (node: HTMLImageElement) =>
                node.complete &&
                node.naturalWidth === 2400 &&
                node.naturalHeight === 1600,
            ),
          )
          .toBe(true);
      }
    }
    await page.screenshot({
      path: testInfo.outputPath("bases-dark.png"),
      fullPage: true,
    });
  });
}

test("Create a vault crops the empty area below the launcher", async ({
  page,
}) => {
  await page.goto("/help/getting-started/create-a-vault/");
  for (const theme of ["light", "dark"]) {
    await setTheme(page, theme);
    const image = page.getByRole("img", {
      name: /Desktop preview vault launcher/,
    });
    await expect(image).toHaveAttribute("data-product-theme", theme);
    await expect(image).toHaveCSS("object-fit", "cover");
    await expect(image).toHaveCSS("object-position", "50% 0%");
    const rect = (await image.boundingBox())!;
    const frame = (await page
      .locator(".product-media--launcher")
      .boundingBox())!;
    expect(frame.width / frame.height).toBeCloseTo(2.4, 1);
    expect(rect.width).toBeGreaterThan(frame.width);
    expect(rect.height).toBeGreaterThan(frame.height);
  }
});

test("plugin publishing and API pages address developers directly", async ({
  page,
}) => {
  await page.goto("/developers/publishing/install-community-plugins/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Package a community plugin",
  );
  const article = page.locator(".sl-markdown-content");
  await expect(
    article.getByRole("link", { name: "official registry publishing guide" }),
  ).toHaveAttribute(
    "href",
    /github\.com\/lapismd\/plugin-registry\/blob\/[a-f0-9]{40}\/docs\/publishing-official-plugins\.md$/,
  );
  await expect(article).not.toContainText("Forgejo");
  await page.goto("/developers/api-reference/");
  await expect(
    page.getByRole("link", {
      name: "Browse the source for this API reference",
    }),
  ).toHaveAttribute(
    "href",
    /github\.com\/lapismd\/lapis-notes\/tree\/[a-f0-9]{40}$/,
  );
  await expect(article).not.toContainText("unverified line locations");
});
