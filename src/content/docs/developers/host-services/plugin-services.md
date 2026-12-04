---
title: Plugin service calls
description: Call an allowlisted host service from an active plugin.
sidebar:
  order: 7
---

`this.services` exposes a native service lease when the app grants `plugin:services` to your plugin. The service has to be registered by the target host. Use [Operation catalog](/developers/host-services/operations/) for discoverable operations and this API when you already have the provider's service, version and operation contract.

## Request access

Add `"plugin:services"` to `optionalCapabilities` if your plugin works without the service. For a hard dependency use `requiredCapabilities` and name the host's service IDs in `requiredNativeServices`. The host can block activation if a required service is missing. Use exact IDs from the host that provides them.

```ts
import type { Plugin, PluginServiceCall } from "@lapis-notes/api";

export async function callNativeService(
  plugin: Plugin,
  request: PluginServiceCall,
  signal: AbortSignal,
) {
  if (!plugin.grantedCapabilities.includes("plugin:services")) {
    return { available: false } as const;
  }
  const value = await plugin.services.call(request, { signal });
  return { available: true, value } as const;
}
```

## API contract

`call({ service, version, operation, input }, { signal? })` returns a promise of `PluginServiceValue`. Inputs and outputs are JSON-shaped values. The provider defines shapes for individual operations. Validate replies according to its contract. Calls can reject when the host revokes the grant, the service or version is missing, or the request fails validation.

The plugin manager owns the lease for the active plugin. A vault switch or unload ends the scope. Cancellation can stop waiting for a reply while the native service still owns the work. Reconcile any uncertain write before retrying.

For a concrete service with operation names, permissions, request fields and
reply shapes, see the [Beancount native service](/developers/host-services/beancount/).
