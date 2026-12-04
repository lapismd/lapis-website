---
title: Plugin secrets
description: Store credentials using the admitted plugin-scoped secret service.
sidebar:
  order: 8
---

Request `plugin:secrets` in `optionalCapabilities` if only one feature needs a credential. A required declaration can block plugin activation on a host without credential storage. The active workspace must be trusted and the host must admit the plugin. Keep credential values out of settings JSON, notices, logs and vault files.

```ts
import type { Plugin } from "@lapis-notes/api";

export async function saveProviderToken(plugin: Plugin, token: string) {
  if (!plugin.grantedCapabilities.includes("plugin:secrets")) return false;
  await plugin.secrets.set("provider-token", token);
  return true;
}
```

## API contract

| Method             | Behavior                                                      |
| ------------------ | ------------------------------------------------------------- |
| `get(name)`        | Returns the stored string or `null` if the key is absent.     |
| `set(name, value)` | Creates or replaces a credential under the plugin's identity. |
| `delete(name)`     | Removes the stored credential.                                |

The getter or a call can fail after unload or a trust change. Keep calls inside the owning activation, and offer a setup or reauthorization path. The legacy `app.secretStorage` is an in-memory store. Persistent credentials belong in `Plugin.secrets` on a supporting host. For headless jobs, see [credential bindings](/developers/host-services/background-jobs/).
