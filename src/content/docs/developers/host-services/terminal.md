---
title: Terminal
description: Understand the boundary between workspace plugins and terminal host adapters.
sidebar:
  order: 12
---

The Terminal plugin uses a session client provided by the host. A vault plugin does not receive a general-purpose terminal or shell property on `App`. Use this integration when you own the host adapter that admits a session. Desktop uses its native adapter, and the hosted Server workspace can provide its own client. Browser-only availability depends on the host configuration.

## Observe an admitted session

A host integrator can use the type exported by `@lapis-notes/lapis-plugin-terminal`. Given the host client and a session ID supplied by that client, listen for output belonging to the selected session:

```ts
import type { TerminalSessionClient } from "@lapis-notes/lapis-plugin-terminal";

export function observeOutput(
  client: TerminalSessionClient,
  sessionId: string,
  showBytes: (data: Uint8Array) => void,
) {
  return client.onOutput((id, bytes) => {
    if (id === sessionId) showBytes(bytes);
  });
}
```

## Client contract

| Member                                                    | Purpose                                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `available`, `reason`                                     | Determine whether the selected host can supply a terminal.                                       |
| `create(options?)`                                        | Request an admitted session and receive its ID. The host controls workspace and shell selection. |
| `write(sessionId, data)`, `resize(sessionId, cols, rows)` | Forward input and geometry to that session.                                                      |
| `onOutput(listener)`, `onExit(listener)`                  | Subscribe to per-session output and exit events. Each returns an unsubscribe function.           |
| `stop(sessionId)`                                         | Ask the owner to stop the session. This is separate from removing a UI observer.                 |

Handle client rejections and release both event subscriptions when the view closes. Use a fake client for rendering tests, then validate the real integration in the host you support. See [Terminal user help](/help/plugins/terminal/) for host configuration.
