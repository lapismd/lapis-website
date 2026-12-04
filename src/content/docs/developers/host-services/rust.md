---
title: Host services overview
description: Choose the plugin API for a native or portable feature and check which host can supply it.
sidebar:
  order: 1
---

Start with the `App` your plugin already owns. Desktop can connect to native code through Tauri. Lapis Server can supply native ports to the browser workspace it serves. Standalone web uses its own browser-backed capabilities. The same plugin can run in these environments if it checks features at runtime and keeps vault and workspace work scoped to its own `App`.

## Choose an API

| What your plugin needs                                   | Start here                                                            | Availability check                                                                                   |
| -------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Read or update notes                                     | [Vault and file editing](/developers/host-services/vault/)            | Use the vault attached to the current App.                                                           |
| Read metadata or contribute search documents             | [Metadata and search](/developers/host-services/metadata-and-search/) | Use the portable cache and registries. Test native indexing separately if your feature relies on it. |
| Use the Tasks engine                                     | [Native Tasks](/developers/host-services/tasks/)                      | Check `app.nativeTasks`.                                                                             |
| Search saved repository revisions                        | [History index](/developers/host-services/history/)                   | Check `app.nativeHistoryIndex`.                                                                      |
| Discover a versioned host operation                      | [Operation catalog](/developers/host-services/operations/)            | Check `app.operations`, then match plugin ID, operation ID and version.                              |
| Call an admitted native service                          | [Plugin service calls](/developers/host-services/plugin-services/)    | Check the `plugin:services` grant and the provider contract.                                         |
| Integrate a ledger with bank data                        | [Beancount native service](/developers/host-services/beancount/)      | Requires the admitted Beancount plugin and independent service and credential grants.                |
| Store a plugin credential                                | [Plugin secrets](/developers/host-services/secrets/)                  | Check the `plugin:secrets` grant.                                                                    |
| Work with file identities, sync state or provider leases | [Sync capabilities](/developers/host-services/sync/)                  | Check the specific capability or provider you need.                                                  |
| Run admitted work away from the workspace                | [Background jobs](/developers/host-services/background-jobs/)         | Check `app.backgroundJobs` and the installed job declaration.                                        |
| Expose a plugin function to AI                           | [AI tools](/developers/host-services/ai-tools/)                       | Register a tool and verify that the target AI surface admits and presents it.                        |
| Integrate a terminal UI in a host                        | [Terminal](/developers/host-services/terminal/)                       | Use the Terminal package's host integration contract.                                                |

The examples in these guides are checked against the published `@lapis-notes/api@0.6.22`. The package version is separate from the Lapis app version. Verify host-specific features in the app build you plan to support. A declaration, type export or positive capability check can still be followed by a call failure after a vault switch or a grant change.

## Handle availability in the UI

Create commands and registrations during plugin activation. Check availability again when a command runs. Disable or hide actions that need missing capabilities, explain why on direct invocation, and test that your plugin still behaves correctly in a disposable vault. For writes, distinguish a confirmed rejection from an unknown outcome before offering a retry.
