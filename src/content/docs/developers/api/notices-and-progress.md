---
title: Notices & progress
description: Report user-visible messages and background work.
---

Use notices for short user-visible messages and progress for long-running work.

## Notices

Notices should be actionable. Good examples:

- A plugin setting could not be saved.
- A generated file was created.
- A command cannot run because the active view is not supported.

Avoid notice spam. Logs and repeated diagnostics belong in developer tools or a plugin diagnostics view.

## Progress

Use progress when work may take noticeable time: vault-wide scans, imports, indexing, remote model downloads, or semantic refreshes.

Progress can be determinate, incremental, or indeterminate. If the operation supports cancellation, pass an abort signal and check it between async steps.

## Report progress and respect cancellation

```ts
import type { App } from "@lapis-notes/api";

export async function countNoteCharacters(app: App) {
  const files = app.vault.getMarkdownFiles();
  return app.notifications.withProgress(
    {
      title: "Read Markdown notes",
      cancellable: true,
    },
    async (progress, token) => {
      progress.update({ current: 0, total: files.length });
      let chars = 0;
      for (const [index, file] of files.entries()) {
        token.throwIfCancellationRequested();
        chars += (await app.vault.cachedRead(file)).length;
        token.throwIfCancellationRequested();
        progress.update({ current: index + 1 });
      }
      return chars;
    },
  );
}
```

Use `notify(messageOrOptions)` for a result the user needs to see. `withProgress(options, task)` owns completion and failure reporting for the task. `createProgress(options)` returns a manual handle for work with a separate lifecycle. Complete or fail that handle explicitly. Cancellation is cooperative, so check it between steps and pass its signal to operations that accept one.
