import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { setTheme } from "./theme";

test("Markdown Help previews the full checklist and callout catalogs", async ({
  page,
}) => {
  await page.goto("/help/editing/tables-and-checklists/");
  const checklist = page.locator('[data-example="task-states"]');
  await checklist.scrollIntoViewIfNeeded();
  const tasks = checklist.locator(".task-list-item");
  const markers = [
    " ",
    "x",
    "/",
    "?",
    "-",
    "!",
    ">",
    "<",
    "l",
    "*",
    "i",
    "S",
    "I",
    "f",
    "k",
    "u",
    "d",
    "w",
    "p",
    "c",
    "b",
    '"',
  ];
  await expect(tasks).toHaveCount(markers.length);
  await expect(tasks.locator(".task-list-item-checkbox")).toHaveCount(
    markers.length,
  );
  await expect(tasks.locator('input[data-task=" "]')).toHaveCSS(
    "border-top-width",
    "1px",
  );
  expect(
    await tasks
      .locator('input[data-task="x"]')
      .evaluate((box) => getComputedStyle(box, "::after").backgroundColor),
  ).not.toBe("rgba(0, 0, 0, 0)");
  expect(
    await tasks.evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-task")),
    ),
  ).toEqual(markers);

  await page.goto("/help/editing/callouts/");
  const gallery = page.locator('[data-example="callout-types"]');
  await gallery.scrollIntoViewIfNeeded();
  const catalog = gallery.locator(".mira-callout");
  await expect(catalog).toHaveCount(13);
  expect(
    await catalog.evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-callout")),
    ),
  ).toEqual([
    "note",
    "abstract",
    "info",
    "todo",
    "tip",
    "success",
    "question",
    "warning",
    "failure",
    "danger",
    "bug",
    "example",
    "quote",
  ]);
  await expect(
    page.locator('[data-example="list-callouts"] .lc-list-callout'),
  ).toHaveCount(7);
  const folding = page.locator('[data-example="folding-callouts"]');
  await folding.scrollIntoViewIfNeeded();
  await expect(
    folding.getByRole("button", { name: "Expanded by default" }),
  ).toHaveAttribute("aria-expanded", "true");
  const disclosure = folding.getByRole("button", {
    name: "Collapsed by default",
  });
  await expect(disclosure).toHaveAttribute("aria-expanded", "false");
  await disclosure.press("Enter");
  await expect(disclosure).toHaveAttribute("aria-expanded", "true");

  const titles = page.locator('[data-example="callout-titles"]');
  await titles.scrollIntoViewIfNeeded();
  await expect(
    titles.getByRole("note", { name: "Review the map before leaving" }),
  ).toBeVisible();
  await expect(
    titles
      .getByRole("note", { name: "Fieldwork starts at 08:00" })
      .locator(".callout-content"),
  ).not.toBeVisible();
  const nested = page.locator('[data-example="nested-callouts"]');
  await nested.scrollIntoViewIfNeeded();
  await expect(
    nested.locator(
      '[data-callout="question"] [data-callout="todo"] [data-callout="example"]',
    ),
  ).toContainText("route: north");
  const custom = page.locator('[data-example="custom-callout"]');
  await custom.scrollIntoViewIfNeeded();
  await expect(
    custom.getByRole("note", { name: "Use the north path" }),
  ).toHaveAttribute("data-callout", "decision");
  const embedded = page.locator('[data-example="callout-embed"]');
  await embedded.scrollIntoViewIfNeeded();
  await expect(embedded.locator(".callout-content .mira-embed")).toContainText(
    "Agree on the scope",
  );

  for (const theme of ["light", "dark"]) {
    await setTheme(page, theme);
    const audit = await new AxeBuilder({ page })
      .include('[data-example="callout-types"]')
      .analyze();
    expect(audit.violations).toEqual([]);
  }
});

test("Markdown Help renders rich examples and copyable source on phones in both themes", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/help/editing/basic-formatting/");
  const dividers = page.locator('[data-example="doodle-dividers"]');
  await dividers.scrollIntoViewIfNeeded();
  await expect(dividers.locator(".mira-doodle-divider")).toHaveCount(8);
  await dividers.getByText("Markdown source", { exact: true }).click();
  await expect(dividers.locator("pre")).toContainText("mira-divider:v1:");
  await dividers.getByRole("button", { name: /copy/i }).click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("<!-- mira-divider:v1:1234abc2 -->\n---");

  await page.goto("/help/editing/code-blocks/");
  await expect(page.locator('[data-example="math"] .katex')).toHaveCount(2);
  const diagram = page.locator('[data-example="mermaid"]');
  await diagram.scrollIntoViewIfNeeded();
  await expect(
    diagram.locator("svg").filter({ hasText: "Review" }),
  ).toBeVisible();

  const styles: string[] = [];
  for (const theme of ["light", "dark"]) {
    await page.setViewportSize({ width: 1100, height: 900 });
    await setTheme(page, theme);
    await page.setViewportSize({ width: 375, height: 900 });
    styles.push(
      await page
        .locator(".markdown-example")
        .first()
        .evaluate((example) => getComputedStyle(example).backgroundColor),
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  }
  expect(styles[0]).not.toBe(styles[1]);
});

test("Markdown Help shows table spans, note properties, and vault embeds", async ({
  page,
}) => {
  await page.goto("/help/editing/tables-and-checklists/");
  const spans = page.locator('[data-example="spanning-table"]');
  await expect(spans.locator("td[colspan='2']")).toHaveText("Shared briefing");
  await expect(spans.locator("td[rowspan='2']")).toHaveText("Field survey");

  await page.goto("/help/editing/advanced-formatting/");
  const grid = page.locator('[data-example="grid-table"]');
  await expect(grid.locator("td strong")).toHaveText("north path");
  await expect(grid.locator("td[colspan='2']")).toHaveText("Share notes");

  await page.goto("/help/editing/frontmatter-and-properties/");
  const properties = page.locator(
    '[data-example="properties"] .markdown-reading-view',
  );
  await expect(
    properties.getByText("Properties", { exact: true }),
  ).toBeVisible();
  await expect(properties.getByText("roadmap", { exact: true })).toBeVisible();

  await page.goto("/help/editing/links-embeds-and-tags/");
  const embeds = page.locator('[data-example="embeds"]');
  await embeds.scrollIntoViewIfNeeded();
  await expect(
    embeds.getByText("Agree on the scope, then share a draft with the team.", {
      exact: true,
    }),
  ).toHaveCount(2);
  await expect(embeds.locator('img[src="/favicon.svg"]')).toHaveCount(2);
});

test("Markdown Help keeps ordered numbers and unordered bullets visible", async ({
  page,
}) => {
  await page.goto("/help/editing/basic-formatting/");
  for (const theme of ["light", "dark"]) {
    await setTheme(page, theme);
    for (const [selector, marker] of [
      ['[data-example="ordered"] ol > li', "decimal"],
      ['[data-example="unordered"] ul > li', "disc"],
      ['[data-example="unordered"] ul ul > li', "circle"],
    ]) {
      const item = page.locator(selector).first();
      await expect(item).toHaveCSS("display", "list-item");
      await expect(item).toHaveCSS("list-style-type", marker);
    }
  }
});
