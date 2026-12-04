---
title: Plugin CSS contract
description: How plugin styles integrate with the shared theme.
---

First-party plugin CSS uses stable plugin-prefixed selectors and shared theme variables.

## Selector rules

Use your plugin id as the selector prefix:

- `search-...`
- `graph-...`
- `canvas-...`
- `bases-...`
- `tasks-...`
- `notebook-...`

Use semantic variables such as `--background-primary`, `--background-primary-alt`, `--background-modifier-border`, `--text-normal`, `--text-muted`, `--interactive-accent`, and `--text-on-accent`.

## Avoid

- Hard-coded app palette values in plugin chrome.
- Workspace-global selectors for plugin-owned surfaces.
- Component-local CSS for repeated plugin semantics that should be part of the plugin stylesheet.

Community plugins should follow the same spirit: local selectors, scoped styles, and no assumptions about undocumented workspace DOM.

## Scope your view styles

Keep the wrapper class specific to your plugin, then load `styles.css` with the plugin payload. For example, a view can add `example-summary` to its content element when opened:

```css
.example-summary {
  color: var(--text-normal);
  background: var(--background-primary);
  padding: 1rem;
}

.example-summary .summary-detail {
  color: var(--text-muted);
}
```

Check the view in both themes and in a narrow sidebar. When modifying the [workspace view example](/developers/api/workspace-views/), apply the wrapper in `onOpen()` and remove it in `onClose()`.
