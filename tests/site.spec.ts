import { test, expect } from "@playwright/test";
import { setTheme } from "./theme";

test("developer docs link to generated plain-text documentation", async ({
  page,
  request,
}) => {
  await page.goto("/developers/");
  await expect(
    page.getByRole("link", { name: "llms.txt index" }),
  ).toHaveAttribute("href", "/llms.txt");

  const response = await request.get("/llms.txt");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/plain");
  const index = await response.text();
  expect(index).toMatch(/^# Lapis Notes/m);
  for (const route of [
    "/developers/getting-started/first-plugin/",
    "/developers/getting-started/plugin-checklist/",
    "/developers/host-services/rust/",
    "/developers/api-reference/",
  ]) {
    expect(index).toContain(`https://lapis.md${route}`);
  }

  for (const name of ["llms-small.txt", "llms-full.txt"]) {
    expect(index).toContain(`https://lapis.md/${name}`);
    const bundle = await request.get(`/${name}`);
    expect(bundle.ok()).toBe(true);
    const text = await bundle.text();
    expect(text).toContain("# Build your first plugin");
    expect(text).toContain("CountMarkdownNotesPlugin");
  }
});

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

    const titleGaps = await page.locator("main h1#_top").evaluate((node) => {
      const title = node.getBoundingClientRect();
      const panel = node.closest(".content-panel")!.getBoundingClientRect();
      return {
        above: title.top - panel.top,
        below: panel.bottom - title.bottom,
      };
    });
    expect(titleGaps.above, route).toBeGreaterThanOrEqual(30);
    expect(titleGaps.above, route).toBeLessThanOrEqual(36);
    const railTopPadding = await page
      .locator(".right-sidebar-panel")
      .evaluate((node) => parseFloat(getComputedStyle(node).paddingTop));
    expect(railTopPadding, route).toBeCloseTo(titleGaps.above, 0);
    expect(titleGaps.below, route).toBeGreaterThanOrEqual(32);
  }
});

test("documentation pagination stays compact and readable", async ({
  page,
}) => {
  for (const width of [1208, 375]) {
    await page.setViewportSize({ width, height: 989 });
    for (const route of [
      "/help/import/import-from-obsidian/",
      "/developers/host-services/rust/",
    ]) {
      await page.goto(route);
      const links = page.locator(".pagination-links a");
      await expect(links).toHaveCount(2);
      for (const link of await links.all()) {
        await expect(link).toHaveCSS("padding-top", "8px");
        await expect(link).toHaveCSS("font-size", "12px");
        await expect(link.locator(".link-title")).toHaveCSS(
          "font-size",
          "15px",
        );
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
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

test("Developer docs expose individual host services", async ({ page }) => {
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
    .getByRole("link", { name: "Host services overview" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Host services overview", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Choose an API" }),
  ).toBeVisible();
  const navigation = page.locator(".sidebar-content");
  for (const guide of [
    "Vault and file editing",
    "Metadata and search",
    "Native Tasks",
    "History index",
    "Operation catalog",
    "Plugin service calls",
    "Beancount native service",
    "Plugin secrets",
    "Sync capabilities",
    "Background jobs",
    "AI tools",
    "Terminal",
  ]) {
    await expect(
      navigation.getByRole("link", { name: guide, exact: true }),
    ).toBeVisible();
  }
  await navigation
    .getByRole("link", { name: "Operation catalog", exact: true })
    .click();
  await expect(
    page.locator(".sl-markdown-content pre").filter({
      hasText: "resolveOperationContributions",
    }),
  ).toBeVisible();
  await page.goto("/developers/getting-started/first-plugin/");
  await expect(
    page.locator(".sl-markdown-content pre").filter({
      hasText: "CountMarkdownNotesPlugin",
    }),
  ).toBeVisible();
});

test("Help and Developer mastheads use the main site wordmark", async ({
  page,
}) => {
  for (const [route, theme] of [
    ["/help/", "light"],
    ["/developers/", "dark"],
  ] as const) {
    await page.setViewportSize({ width: 1088, height: 989 });
    await page.goto(route);
    await setTheme(page, theme);
    const header = page.getByRole("banner");
    const brand = header.getByRole("link", {
      name: "Lapis Notes",
      exact: true,
    });
    const product = brand.getByText("Lapis", { exact: true });
    const accent = brand.getByText("Notes", { exact: true });
    const purple =
      theme === "dark" ? "rgb(167, 139, 250)" : "rgb(120, 82, 238)";
    const activeInk =
      theme === "dark" ? "rgb(255, 255, 255)" : "rgb(34, 34, 34)";
    await expect(brand).toHaveAttribute("href", "/");
    await expect(brand.locator("img")).toHaveCSS("width", "24px");
    await expect(accent).toHaveCSS("color", purple);
    const desktopLabel = (await accent.boundingBox())!;
    const themeSwitch = (await header
      .getByRole("switch", { name: "Dark mode" })
      .boundingBox())!;
    expect(desktopLabel.x + desktopLabel.width).toBeLessThan(themeSwitch.x);
    await brand.hover();
    await expect(product).toHaveCSS("color", purple);
    await expect(accent).toHaveCSS("color", activeInk);
    await page.mouse.move(0, 0);
    await header.getByRole("button", { name: /Search/ }).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(brand).toBeFocused();
    await expect(accent).toHaveCSS("color", activeInk);

    await page.setViewportSize({ width: 320, height: 850 });
    await expect(brand).toBeVisible();
    const label = (await accent.boundingBox())!;
    const search = (await header
      .getByRole("button", { name: /Search/ })
      .boundingBox())!;
    expect(label.x + label.width).toBeLessThan(search.x);
  }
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
for (const [route, width] of [
  ["/help/import/import-from-obsidian/", 1208],
  ["/developers/", 1099],
] as const) {
  test(`docs graph centers its full cluster on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 989 });
    const reducedMotion = route.startsWith("/help/");
    if (reducedMotion) await page.emulateMedia({ reducedMotion: "reduce" });
    let releaseSitemap!: () => void;
    const sitemapReady = new Promise<void>((resolve) => {
      releaseSitemap = resolve;
    });
    await page.route("**/sitegraph/sitemap.json", async (route) => {
      await sitemapReady;
      await route.continue();
    });
    const panel = page.locator(".docs-graph-panel");
    const graph = panel.locator("graph-component");
    const canvas = graph.locator("canvas");
    try {
      await page.goto(route);
      await expect(panel).toBeVisible();
      await expect(canvas).toHaveCSS("opacity", "0");
      await graph.evaluate((element) => {
        const graph = element as HTMLElement & {
          renderer: { app: { stage: { scale: { x: number } } } };
          simulator: { nodes: { x: number; y: number }[] };
        };
        const canvas = graph.querySelector("canvas")!;
        const measureSpread = () => {
          const xs = graph.simulator.nodes.map(({ x }) => x);
          const ys = graph.simulator.nodes.map(({ y }) => y);
          return (
            Math.hypot(
              Math.max(...xs) - Math.min(...xs),
              Math.max(...ys) - Math.min(...ys),
            ) * graph.renderer.app.stage.scale.x
          );
        };
        // Sample the first visible frame before Playwright's polling picks it up.
        let initialSpread: number | undefined;
        const observer = new MutationObserver(() => {
          if (!canvas.hasAttribute("data-graph-ready")) return;
          const entering = canvas.hasAttribute("data-graph-entering");
          if (initialSpread === undefined) {
            initialSpread = measureSpread();
            canvas.dataset.testEntered = String(entering);
          }
          if (entering) return;
          canvas.dataset.testSpreadRatio = String(
            measureSpread() / initialSpread,
          );
          observer.disconnect();
        });
        observer.observe(canvas, {
          attributeFilter: ["data-graph-ready", "data-graph-entering"],
        });
      });
    } finally {
      releaseSitemap();
    }

    await expect(canvas).toHaveAttribute(
      "data-test-entered",
      String(!reducedMotion),
    );
    await expect(canvas).toHaveAttribute("data-test-spread-ratio", /.+/);
    const spreadRatio = Number(
      await canvas.getAttribute("data-test-spread-ratio"),
    );
    if (reducedMotion) expect(spreadRatio).toBe(1);
    else expect(spreadRatio).toBeGreaterThan(1.15);
    await expect(canvas).toHaveCSS("opacity", "1");
    await expect(graph.locator("canvas")).toHaveCSS(
      "transition-duration",
      reducedMotion ? "0s" : "0.18s",
    );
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
            simulation: { alpha(): number };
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
        const circles = simulator.nodes.map((node) => {
          const radius = node.fullRadius * zoom;
          return {
            left: screenX(node.x) - radius,
            right: screenX(node.x) + radius,
            top: screenY(node.y) - radius,
            bottom: screenY(node.y) + radius,
          };
        });
        const left = Math.min(...circles.map((circle) => circle.left));
        const right = Math.max(...circles.map((circle) => circle.right));
        const top = Math.min(...circles.map((circle) => circle.top));
        const bottom = Math.max(...circles.map((circle) => circle.bottom));
        const allNodesFit =
          left >= 0 &&
          right <= bounds.width &&
          top >= 0 &&
          bottom <= bounds.height;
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
          fromCenter: Math.hypot(
            (left + right - bounds.width) / 2,
            (top + bottom - bounds.height) / 2,
          ),
          x: bounds.left + x,
          y: bounds.top + y,
          allNodesFit,
          labelsOverlap,
          labelCount: labels.length,
          simulationAlpha: simulator.simulation.alpha(),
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
    await expect
      .poll(async () => (await readGraph())?.simulationAlpha, {
        timeout: 10000,
      })
      .toBeLessThan(0.025);
    const currentNode = (await readGraph())!;
    await page.mouse.move(currentNode.x, currentNode.y);
    await expect.poll(readGraph).toMatchObject({
      hoveredCurrent: true,
      currentLabelInFooter: false,
      labelsOverlap: false,
    });
  });
}

test("default docs theme, search and graph interactions", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("/help/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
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
      .filter({ hasText: "sharedDependencies" })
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
      const scrollbar =
        theme === "dark"
          ? "rgb(99, 99, 99) rgba(0, 0, 0, 0)"
          : "rgb(145, 145, 145) rgba(0, 0, 0, 0)";
      for (const region of ["html", ".sidebar-pane", ".right-sidebar"]) {
        await expect(page.locator(region)).toHaveCSS(
          "scrollbar-color",
          scrollbar,
        );
      }
      await expect(
        page.locator(".sl-heading-wrapper.level-h2").first(),
      ).toHaveCSS("border-bottom-width", "0px");
      await expect(
        header.getByRole("button", { name: /Search/ }),
      ).toBeVisible();
      const utilities = page.getByRole("group", { name: "Site links" });
      for (const name of ["License", "Terms", "Privacy", "GitHub"]) {
        const utility = utilities.getByRole("link", { name, exact: true });
        await expect(utility).toBeVisible();
        await expect(utility).toHaveCSS("text-decoration-line", "none");
      }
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

for (const path of [
  "/help/editing/basic-formatting/#blockquotes",
  "/developers/api/notices-and-progress/",
]) {
  test(`compact contents aligns with the logo without a divider on ${path}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 977, height: 989 });
    await page.goto(path);
    const summary = page.locator(".docs-mobile-toc summary");
    const toggle = summary.getByText("On this page", { exact: true });
    const logo = page.locator("header .site-brand");
    await expect(toggle).toBeVisible();
    await expect(logo).toBeVisible();
    const button = (await toggle.boundingBox())!;
    const brand = (await logo.boundingBox())!;
    expect
      .soft(
        Math.abs(button.y + button.height / 2 - (brand.y + brand.height / 2)),
      )
      .toBeLessThan(3);
    await expect(summary).toHaveCSS("border-bottom-width", "0px", {
      timeout: 1000,
    });
    if (path.includes("#blockquotes")) {
      await expect
        .poll(async () => {
          const heading = (await page.locator("#blockquotes").boundingBox())!;
          const bar = (await summary.boundingBox())!;
          return heading.y - (bar.y + bar.height);
        })
        .toBeGreaterThanOrEqual(0);
    }
    await toggle.click();
    await expect(page.locator("#starlight__mobile-toc")).toHaveAttribute(
      "open",
      "",
    );
  });
}

test("developer code examples wrap within a phone viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/developers/getting-started/first-plugin/");
  const code = page.locator(".expressive-code pre[data-language=ts]");
  await expect(code).toBeVisible();
  expect(
    await code.evaluate(
      (element) => element.scrollWidth <= element.clientWidth + 1,
    ),
  ).toBe(true);
});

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
    await expect(content).toContainText("24 plugin guides");
    const activeRows = content.locator("table tbody tr");
    await expect(activeRows).toHaveCount(20);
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
    for (const slug of [
      "nostr-sync",
      "cv-roles",
      "community-status",
      "legacy-sync",
    ]) {
      await expect(
        page.locator(`a[href="/help/plugins/${slug}/"]`),
      ).toHaveCount(0);
    }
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

test("First-party guides display light and dark screenshots", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1099, height: 989 });
  for (const [route, id] of [
    ["csv", "lapis-csv"],
    ["ai", "ai"],
    ["docs", "docs"],
  ]) {
    await page.goto(`/help/plugins/${route}/`);
    const figure = page.locator(`[data-plugin-screenshot="${id}"]`);
    await expect(figure).toBeVisible();
    for (const theme of ["light", "dark"]) {
      await setTheme(page, theme);
      const image = figure.locator("img:visible");
      await expect(image).toHaveAttribute("data-product-theme", theme);
      await expect(image).toHaveAttribute("alt", /\S/);
      expect(
        await image.evaluate(async (element: HTMLImageElement) => {
          await element.decode();
          return [element.naturalWidth, element.naturalHeight];
        }),
      ).toEqual([2400, 1600]);
    }
  }
});
