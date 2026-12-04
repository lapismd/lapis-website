---
title: Sync capabilities
description: Use file identities, scoped change feeds and generated state in a sync integration.
sidebar:
  order: 9
---

`this.syncHost` supplies the host-scoped capabilities for an active sync integration. The getter can throw on a runtime without that capability. Use the specific namespace your integration needs. A host may support scoped file identities while leaving guarded local apply or a native remote provider unavailable.

## Read a change page

```ts
import type { HostChangeCursor, Plugin } from "@lapis-notes/api";

export async function readSyncChanges(
  plugin: Plugin,
  cursor?: HostChangeCursor,
) {
  const batch = await plugin.syncHost.files.listChangedSince(cursor, {
    limit: 100,
  });
  if (batch.status === "reset-required") {
    return { reset: true } as const;
  }
  return {
    reset: false,
    changes: batch.changes.filter((change) => !change.selfOriginated),
    nextCursor: batch.nextCursor,
    hasMore: batch.hasMore,
  } as const;
}
```

Persist the cursor after consuming the page, even if the filter leaves no changes. Rebuild your local checkpoint when a database generation changes. Carry file ID and content generation with a write to avoid applying a change to a newer file at the same path.

## Capability reference

| Namespace                                                                | API                                                                                                                                                                                         |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `files`                                                                  | Look up identities by path or ID. Read the paged change feed. Bind remote IDs with `getExternalBinding` and `bindExternalIdentity`.                                                         |
| `origins`                                                                | `create()` returns an operation origin to attach to the integration's own writes and removals.                                                                                              |
| `vault`                                                                  | `flushOpenEditor`, `openRead`, `atomicWrite` and `remove` coordinate reads and guarded writes.                                                                                              |
| `generatedState`                                                         | `get`, `scan`, `getRevision`, `getSchemaVersion`, `transact` and `clear` manage derived records scoped to the plugin. Use the expected revision and schema version for conditional updates. |
| `local`                                                                  | Optional guarded local Sync contract. Use the supplied capability and handle rejected or stale apply requests.                                                                              |
| `network`, `crypto`, `syncIdentity`, `pairing`, `membership`, `recovery` | Use these capabilities according to their grants and enrollment state. Keep identity material and provider credentials scoped to the host.                                                  |

See the exported `SyncHostCapabilities` and `NativeSyncLease` types for options and return values. `app.nativeSync?.select("lapis-server")` selects an explicit provider when supplied. The lease exposes snapshot, subscribe, call, apply and detach. Release the subscription and detach the lease when your integration stops. If an apply result is uncertain, reconcile with the provider before retrying and keep the chosen provider fixed.
