---
title: App model
description: The Application object plugins receive at load time.
---

Plugins receive an app facade that exposes supported capabilities without exposing the full internal runtime graph.

## Common services

- `vault`: read and write vault-scoped files.
- `commands`: inspect and execute registered commands; use `Plugin.addCommand()` for owned registration.
- `notifications`: report user-visible messages and progress.
- `configuration`: access app configuration; use `Plugin.loadData()` and `saveData()` for plugin-owned saved data.
- `workspace`: observe and control workspace leaves and views.
- `metadataCache`: query indexed note metadata and subscribe to its updates.

The app object is a contract. Treat undocumented fields as private even when they are visible in a debugger.

## Work with the current App

This helper can be called from a command, view, or test with its owning App:

```ts
import type { App } from "@lapis-notes/api";

export function activeNoteSummary(app: App) {
  const file = app.workspace.getActiveFile();
  if (!file || file.extension !== "md") return null;
  const cache = app.metadataCache.getFileCache(file);
  return { path: file.path, headings: cache?.headings ?? [] };
}
```

An open vault can change while an asynchronous operation is in progress. Keep the App scoped to the active plugin instance and release view references when the view closes. See the [host service directory](/developers/host-services/rust/) for capability checks.
