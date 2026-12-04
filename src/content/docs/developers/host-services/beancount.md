---
title: Beancount native service
description: Check bank integration readiness and use the Beancount service request and response contract.
sidebar:
  order: 7
---

Version 1 of the `beancount` native service is scoped to the installed Beancount plugin and the owning vault's selected ledger project. This example is for maintaining or integrating the admitted Beancount plugin. Other plugin IDs cannot use its grant.

The service requires the independently granted service and credential capabilities in a trusted vault. Server enables it explicitly with `LAPIS_SERVER_SERVICE_PLUGINS=beancount` and `LAPIS_SERVER_CREDENTIAL_PLUGINS=beancount`, a persistent data root, and shared credential custody. The Desktop host likewise requires an admitted installation and native service configuration. Check the [Server operator guide](https://github.com/lapismd/lapis-server/blob/c38457cfc94e0a349a80db682331814acffc26ae/docs/plugin-services.md) for server setup.

## Check whether a provider credential is configured

```ts
import type { Plugin } from "@lapis-notes/api";

export async function bankCredentialStatus(
  plugin: Plugin,
  project: { id: string; entry: string },
  source: string,
) {
  if (
    plugin.manifest.id !== "beancount" ||
    !plugin.grantedCapabilities.includes("plugin:services")
  ) {
    return null;
  }

  const reply = await plugin.services.call({
    service: "beancount",
    version: 1,
    operation: "credential.status",
    input: { project, source },
  });
  if (
    !reply ||
    typeof reply !== "object" ||
    Array.isArray(reply) ||
    typeof reply.configured !== "boolean"
  ) {
    throw new Error("Invalid credential status reply");
  }

  return reply.configured;
}
```

Use the active project ID and vault-relative ledger entry, and pass the source ID configured for that project. The service returns whether the credential exists, without returning the credential value.

## Version 1 operations

Each input includes `project: { id, entry }`.

| Operation              | Additional input                                                             | Result                                                             |
| ---------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `credential.status`    | `source`                                                                     | `{ configured }`                                                   |
| `credential.set`       | `source`, `value` (string or null to remove)                                 | `{ configured }`                                                   |
| `connection.configure` | `connection` containing ID, accounts and configuration                       | `{ configured: true }`                                             |
| `accounts.discover`    | `source`                                                                     | Account array, including string `id` and `name` on each record.    |
| `account.sync`         | `source`, `account`                                                          | `{ operationId }`                                                  |
| `snapshot.page`        | `collection` (connections, transactions or operations), `cursor` and `limit` | `{ version, total, items, next }`; each item has `id` and `value`. |

The connection accepts account entries with IDs, source account IDs and a nullable default currency. Its configuration can set a sync start date, lookback period and whether to include pending transactions. For precise field names and a complete pagination example, see the [Beancount client implementation](https://github.com/lapismd/lapis-plugin-beancount/blob/6ee15de3db0f2c6c393de82a27fb6c46327b2a64/src/lib/bank-service.ts).

Start a snapshot with a null cursor. Read the next page using the returned cursor and publish the view only when all pages agree on the version and total. If an account sync response is lost, inspect the operations collection before submitting another sync. Keep provider credentials and raw credential requests out of logs.
