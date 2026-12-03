---
title: Rust host services
description: Discover which native services a Lapis host provides and use them through public plugin interfaces.
---

A Lapis plugin runs in the workspace and uses the API supplied by its host. Lapis Desktop connects to Rust through Tauri. Lapis Server exposes services through authenticated requests, including for its browser workspace. A standalone browser uses browser storage and the services its own host supplies.

## What a host can provide

| Service                      | What you can do                                                                                                              | How to integrate                                                                                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vault, metadata, and search  | Read and write vault content, query note metadata, and contribute search results. A hosted workspace can use a native index. | Use the owning `App` and its [Vault](/developers/api/vault/) and [Metadata cache](/developers/api/metadata-cache/) APIs.                                                                       |
| Tasks and repository history | Query task projections and inspect repository or history data when the matching service is enabled.                          | Check the optional `app.nativeTasks` and `app.nativeHistoryIndex` ports. See [Tasks](/help/plugins/tasks/) and [History](/help/plugins/history/) guides for the feature available to the user. |
| Native operations            | Discover versioned operations and invoke those available to your plugin on this session.                                     | Use the optional `app.operations` port and the types and availability helper in `@lapis-notes/api/operations`.                                                                                 |
| Terminal and agent features  | Attach to a configured terminal session or use host-managed AI features where the app supplies them.                         | Follow the host-specific [Terminal](/help/plugins/terminal/) and [AI](/help/plugins/ai/) guidance. Provider and shell configuration belong to the host.                                        |
| Sync and secrets             | Work with plugin-scoped data, credentials, or a provider lease when the plugin has the corresponding grant.                  | Use the plugin-scoped `this.syncHost` interface and store credentials through the host’s secret service. Keep provider choice explicit.                                                        |

## Discover native operations

Run discovery against the `App` supplied to your plugin. A manifest can declare operation IDs and versions under `lapis.contributes.operations`. The host decides which operations and permissions it actually admits. Check the [manifest guide](/developers/getting-started/manifest/) when a feature needs a brokered capability.

```ts
import { resolveOperationContributions } from "@lapis-notes/api/operations";

const availability = await resolveOperationContributions(
  this.app.operations,
  this.manifest.id,
  this.manifest.lapis?.contributes?.operations ?? [],
);
```

Call this from a plugin method using the owning App and the plugin’s declarations. Show the native action when the result is `available`. Offer a portable alternative or explain what the user needs when discovery reports `unsupported`, `unavailable`, or `incompatible`.

Invoke only an admitted operation, using the request shape in its public contract. Keep the owning App and vault scope. Dispose of your view’s listeners when it closes. Accepted native work can outlive the view, so check the outcome before retrying a write after a timeout or reconnect.

## Test against each target host

Test the feature in the Desktop or Server build you plan to support. Verify behavior when the capability is missing, when the app switches vaults, and when a connection closes. An exported type or a Storybook fixture confirms an interface shape. A running host confirms availability.

See the [runtime overview](/developers/introduction/runtime-overview/) and [Lapis Server source](https://github.com/lapismd/lapis-server) for implementation details.
