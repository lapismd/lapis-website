---
title: Trust & safe mode
description: Workspace trust and restricted plugin execution.
---

Plugins must behave well when a workspace is untrusted or safe mode is active.

## Workspace trust

Untrusted workspaces block powerful plugin features such as trusted desktop runtime entries and brokered hosted capabilities. Your plugin should surface a clear message when a required capability is unavailable.

## Safe mode

Safe mode exists for recovery. Plugins should not try to bypass it. If safe mode blocks your plugin, explain which feature is unavailable and how the user can re-enable it intentionally.

## Make an optional capability explicit

For example, a plugin with a local feature and an optional provider connection can declare:

```json
{
  "optionalCapabilities": ["plugin:secrets"]
}
```

This is a top-level field in `manifest.json`. Keep the local feature usable when the grant is absent. Check `plugin.grantedCapabilities` at the action boundary, then handle errors if the grant or vault changes during the call. See [Plugin secrets](/developers/host-services/secrets/) for a complete credential example.
