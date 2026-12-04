---
title: Commands
description: Register commands and keybindings.
---

Commands make plugin actions available from the command palette and other app surfaces.

## Command shape

```ts
import { Plugin } from "@lapis-notes/api";

export default class ActiveNoteCommand extends Plugin {
  async onload() {
    this.addCommand({
      id: "show-active-note",
      name: "Show active note path",
      callback: () => {
        const file = this.app.workspace.getActiveFile();
        this.app.notifications.notify(file ? file.path : "Open a note first.");
      },
    });
  }
}
```

Use names that describe the user action. `Plugin.addCommand()` prefixes the id with your plugin id and registers cleanup.

Commands should fail visibly and briefly. Use notices for user-facing problems and diagnostics for developer-facing details.

## Command label icons

Command names can include VS Code-style icon tokens in the `name` or manifest `title` field:

```js
this.addCommand({
  id: "run",
  name: "$(play) Run example",
  callback: () => {
    /* ... */
  },
});
```

Supported token forms:

- `$(play)` — VS Code codicon when available, otherwise a registered Iconify icon with the same id
- `$(sync~spin)` — codicon or registry icon with spin animation
- `$(lucide:file-text)` — qualified Iconify pack icon
- `$(vscode-icons:file-type-json)` — another qualified pack example

Unknown tokens remain visible as literal `$(…)` text. Manifest commands use the same parser for `title` values declared under `lapis.contributes.commands`.
