---
title: Operation catalog
description: Discover an admitted operation, check its schema and invoke the matching version.
sidebar:
  order: 6
---

`app.operations` is an optional vault-scoped catalog and invocation port. A manifest declaration under `lapis.contributes.operations` advertises an operation ID and its version. The host supplies a descriptor and admits the call. Declaring an operation does not implement it or grant a permission.

## Manifest declaration

Replace the ID below with one your host implements for your plugin. Match the
version declared by that provider.

```json
{
  "lapis": {
    "manifestVersion": 1,
    "contributes": {
      "operations": [{ "id": "example.inspect", "version": 1 }]
    }
  }
}
```

## Discover and invoke

This helper accepts the input for a read-only operation your host already provides. Use the descriptor's `input_schema` to build and validate that input before calling the helper.

```ts
import type { Plugin } from "@lapis-notes/api";
import {
  OPERATION_PROTOCOL_MAJOR,
  resolveOperationContributions,
} from "@lapis-notes/api/operations";

export async function runReadOperation(
  plugin: Plugin,
  id: string,
  input: Record<string, unknown>,
) {
  const host = plugin.app.operations;
  if (!host) return null;
  const supported = await resolveOperationContributions(
    host,
    plugin.manifest.id,
    plugin.manifest.lapis?.contributes?.operations ?? [],
  );
  const operation = supported.find((entry) => entry.id === id);
  const descriptor = operation?.descriptor;
  if (!descriptor || descriptor.effect !== "read_only") return null;

  const requestId = crypto.randomUUID();
  const reply = await host.invoke(plugin.manifest.id, descriptor.id, {
    protocol_version: OPERATION_PROTOCOL_MAJOR,
    request_id: requestId,
    version: descriptor.version,
    input,
  });
  if (
    reply.request_id !== requestId ||
    reply.protocol_version !== OPERATION_PROTOCOL_MAJOR
  ) {
    throw new Error("Mismatched operation reply");
  }
  return reply.outcome;
}
```

## API contract

- `catalog()` returns the protocol version and admitted operation descriptors. Each descriptor includes the owning plugin ID, operation version, input and output schemas, permission, effect and help metadata.
- `resolveOperationContributions(host, pluginId, declarations)` returns `available`, `unsupported` (port missing), `unavailable` (operation absent) or `incompatible` (version mismatch). A failed catalog request rejects separately.
- `invoke(pluginId, operationId, request)` returns an `ok` outcome containing an unknown value to validate, or an `error` outcome with a code, message and effect status. Transport errors can reject before any reply arrives.
- Error effects are `not_started`, `committed` and `unknown`. Reconcile a write with application state or an operation-specific receipt before retrying. The request ID correlates replies and does not by itself guarantee deduplication.

Import the complete descriptor and protocol types from `@lapis-notes/api/operations`. Verify the host supports this module if your plugin uses that import at runtime.
