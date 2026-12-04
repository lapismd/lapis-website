---
title: Native Tasks
description: Check task readiness and work with versioned task operations.
sidebar:
  order: 4
---

`app.nativeTasks` is optional. Server's hosted workspace and Desktop configurations with the native Tasks engine selected can supply the port. A present port does not imply that the engine is enabled for the vault. The Tasks plugin owns its configuration and lifecycle. An integration can read status without taking over that ownership.

```ts
import type { App } from "@lapis-notes/api";

export async function nativeTaskStatus(app: App) {
  const port = app.nativeTasks;
  if (!port) return null;

  const result = await port.call({ kind: "status" });
  if (result.kind !== "status") {
    throw new Error("Unexpected Tasks status reply");
  }
  return result.status;
}
```

## Command reference

`call(command)` takes a discriminated union keyed by `kind`. In TypeScript you can read the exact contract as `Parameters<NonNullable<App["nativeTasks"]>["call"]>[0]`.

| Command      | Arguments beyond `kind`                                                        | Result                                                                                  |
| ------------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `status`     | None                                                                           | `status`, with `enabled`, the current configuration and tracked materialization status. |
| `configure`  | `configuration`, including day parts, daily format and provider                | `status`. Used by the engine owner.                                                     |
| `disable`    | None                                                                           | `status`. Used by the engine owner.                                                     |
| `mutate`     | `path`, `expected_version`, `mutation`                                         | Updated text `snapshot` or failure.                                                     |
| `submit`     | `request` with `request_id`, `path`, `expected_version` and lifecycle `action` | Durable `operation` or failure.                                                         |
| `inspect`    | `request_id`                                                                   | `operation` with the recorded disposition, or `null` if absent.                         |
| `retry`      | The same `request_id`                                                          | Recorded `operation` or failure. Use only when the recorded disposition is retryable.   |
| `occurrence` | `path`, `expected_version`, `date`, `completion`                               | Daily document and projected `observation`, or failure.                                 |

Mutations cover checklist items, plan, start, deadline, inbox, repeat, tracking, pause, resume, cancel and reopen. Lifecycle submissions cover completion and skip. Use the opaque version from the host snapshot. After a conflict, refresh the note and confirm the change is still appropriate. If the reply is lost, inspect the existing request ID instead of submitting a second action. Vault changes detach the App session.

For user workflows and task file behavior see [Tasks](/help/plugins/tasks/).
