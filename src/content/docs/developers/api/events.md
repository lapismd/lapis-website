---
title: Events
description: Subscribe to workspace and editor events.
---

Events let plugins react to app and vault changes without polling.

## Use events for

- Vault file changes
- Metadata updates
- Workspace lifecycle
- Plugin lifecycle
- Approved editor or view changes

Dispose every event subscription during `onunload()`. A plugin that keeps stale listeners alive can continue mutating state after users believe it is disabled.

## Timers are also resources

Intervals and timeouts should be treated like event subscriptions. Register them from `onload()`, keep a cleanup handle, and clear them during `onunload()`.

Use events when something external changes. Use timers only when the work is truly periodic.

## Follow the active file

```ts
import { Plugin } from "@lapis-notes/api";

export default class ActiveFilePlugin extends Plugin {
  async onload() {
    const workspace = this.app.workspace;
    const onFileOpen = workspace.on("file-open", (file) => {
      this.app.contextKeys.set("example.hasActiveFile", file !== null);
    });
    this.register(() => {
      workspace.offref(onFileOpen);
      this.app.contextKeys.set("example.hasActiveFile", false);
    });
  }
}
```

`on()` returns an event reference. Pass it to the same dispatcher's `offref()` during cleanup. Register cleanup when you subscribe, so reloads and disable/enable cycles do not accumulate listeners. Cancel or fence asynchronous work that began in an event handler before applying its result to a closed view.
