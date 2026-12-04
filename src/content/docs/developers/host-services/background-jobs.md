---
title: Background jobs
description: Declare an admitted headless job and inspect its native status.
sidebar:
  order: 10
---

Background jobs run through a native scheduler when the host supplies `app.backgroundJobs` and admits the installed job. Declare the job under `lapis.contributes.backgroundJobs`. A descriptor names its `id`, `title`, `description`, bundled `entry`, default `schedule` and requested `permissions`. Use the exported `BackgroundJobDescriptor` to check a declaration. Schedules can be intervals in seconds or a daily time with an explicit time zone.

Export a named `run` function from the signed headless entry. It uses the `BackgroundJobContext` supplied by the runner. It can load and save job state and use approved metadata, frontmatter, notifications and bounded network operations. Keep the headless bundle self-contained. For example, a periodic job can issue one notification per scheduled occurrence if the host grants notifications.

```ts
import type { BackgroundJobHandler } from "@lapis-notes/api";

export const run: BackgroundJobHandler = (context) => {
  if (context.signal.aborted) return;
  context.notifications.notify({
    id: `reminder-${context.occurrence}`,
    message: "Review your notes for today.",
  });
};
```

Use the matching manifest contribution for this example. Bundle
`jobs/reminder.js` as a self-contained ESM entry.

```json
{
  "lapis": {
    "manifestVersion": 1,
    "contributes": {
      "backgroundJobs": [
        {
          "id": "review-notes",
          "title": "Review notes",
          "description": "Show a daily reminder to review notes.",
          "entry": "jobs/reminder.js",
          "schedule": {
            "kind": "daily",
            "hour": 17,
            "minute": 0,
            "timezone": "Europe/London"
          },
          "permissions": {
            "metadataRead": false,
            "frontmatterRead": false,
            "frontmatterFields": [],
            "notifications": true
          }
        }
      ]
    }
  }
}
```

## Read status in the workspace

```ts
import type { Plugin } from "@lapis-notes/api";

export async function installedJobs(plugin: Plugin) {
  const session = plugin.app.backgroundJobs;
  if (!session) return [];
  const snapshot = await session.call({ kind: "list" });
  return snapshot.jobs.filter((job) => job.pluginId === plugin.manifest.id);
}
```

## API reference

`call(command)` takes a `BackgroundJobCommand` and returns a `BackgroundJobSnapshot`. Use `list` for current status, `configure` for an approved schedule and permissions, `pause` to suspend scheduling, and `runNow` for a deliberate run. `resolve` addresses a recorded run. `fence`, `transfer` and `importTransfer` belong to runner and vault management. Recheck the returned snapshot when a job is unavailable, interrupted or transferred.

Configure network credentials using the host's job credential binding. `storeCredential` takes plugin, job and credential IDs and passes the value to native custody. Passing null removes the value. Job code uses the binding ID in an allowed request. It does not receive the stored value.

The native runner owns schedules and accepted work. Do not create a parallel renderer timer to replay jobs. Closing a view or detaching an observer does not cancel an accepted native run. Test trust and safe mode, missing permissions, and interrupted runs in your target app.
