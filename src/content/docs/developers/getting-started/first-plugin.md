---
title: Build your first plugin
description: Build, install and test a complete TypeScript plugin in a disposable Desktop vault.
---

Build a small plugin that adds a **Count Markdown notes** command to the command palette. The example uses the App supplied to the plugin and works with the vault the user has open.

## 1. Create the project

Use Node.js 22 or newer for the build tools. Run these commands in a new project directory:

```sh
npm init -y
npm install --save-dev --save-exact @lapis-notes/api@0.6.22 typescript@5.8.3 esbuild
```

Save the following as `manifest.json`. Replace the author and description before distributing your own plugin. Set `minAppVersion` to the lowest Lapis app version you have tested before publishing.

```json
{
  "id": "count-markdown-notes",
  "name": "Count Markdown Notes",
  "version": "0.1.0",
  "minAppVersion": "0.0.1",
  "author": "Example developer",
  "description": "Count Markdown files in the current vault.",
  "lapis": {
    "manifestVersion": 1,
    "runtime": {
      "entries": {
        "workspace": {
          "path": "main.mjs",
          "format": "esm",
          "sharedDependencies": ["@lapis-notes/api"]
        }
      }
    }
  }
}
```

## 2. Implement the command

Save this as `main.ts`:

```ts
import { Plugin } from "@lapis-notes/api";

export default class CountMarkdownNotesPlugin extends Plugin {
  async onload() {
    this.addCommand({
      id: "count",
      name: "Count Markdown notes",
      callback: () => {
        const count = this.app.vault.getMarkdownFiles().length;
        this.app.notifications.notify({ message: `${count} Markdown notes` });
      },
    });
  }
}
```

The plugin helper prefixes the command ID with your plugin ID and removes the command on unload. Use the current App from `this.app` even if your tests have only one vault.

## 3. Type-check and build

```sh
npx tsc --noEmit --strict --skipLibCheck --target es2022 \
  --module esnext --moduleResolution bundler main.ts
npx esbuild main.ts --bundle --format=esm --external:@lapis-notes/api \
  --outfile=main.mjs
```

The build leaves `@lapis-notes/api` external so the workspace supplies the runtime module. Keep each external import in the entry's `sharedDependencies` list. A type-only import disappears at build time.

## 4. Install and test in Desktop

1. Create or open a disposable local vault in Lapis Desktop.
2. Copy `manifest.json` and `main.mjs` into `.lapis/plugins/count-markdown-notes/` inside that vault.
3. Open plugin settings and enable **Count Markdown Notes**. Reopen the vault if the host has not discovered the new folder yet.
4. Run **Count Markdown notes** from the command palette. Add a Markdown note and run it again to verify the new count.
5. Disable the plugin and confirm the command disappears. Enable it again and verify it appears once.

If the plugin fails to activate, check the plugin diagnostics for the selected entry, missing imports, and trust or safe-mode restrictions. See the [development workflow](/developers/getting-started/development-workflow/) for debugging and [plugin lifecycle](/developers/getting-started/plugin-lifecycle/) for cleanup patterns.

## Extend it

Add a [saved setting](/developers/api/settings/), a [workspace view](/developers/api/workspace-views/) or a [metadata query](/developers/api/metadata-cache/). If your feature needs native behavior, choose the public interface in the [host service directory](/developers/host-services/rust/) and handle hosts where that capability is absent.
