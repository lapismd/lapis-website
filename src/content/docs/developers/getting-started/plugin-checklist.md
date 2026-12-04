---
title: Plugin implementation checklist
description: Select the right API and define the files and tests for a plugin change.
---

Use this checklist when writing a plugin or handing an implementation task to a collaborator. Start from a feature with a clear user action and expected result. For example, “Add one command that marks the active Markdown note as reviewed and reports when there is no active note.”

## Choose the entry points

| Requirement                        | API and example                                                                                                                                     |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Run an action from the palette     | [Commands](/developers/api/commands/) and the [complete starter](/developers/getting-started/first-plugin/).                                        |
| Modify the active editor selection | [Editor commands](/developers/api/editor/).                                                                                                         |
| Change saved note properties       | [Vault frontmatter example](/developers/api/vault/#update-frontmatter-without-rewriting-the-body).                                                  |
| Show a tab or settings panel       | [Workspace views](/developers/api/workspace-views/) or [Settings](/developers/api/settings/).                                                       |
| Add support for a file type        | [Language and editor extensions](/developers/language-extensions/overview/) and [Search providers](/developers/host-services/metadata-and-search/). |
| Use a native feature               | [Host services overview](/developers/host-services/rust/) for availability and the service contract.                                                |

## Build an installable plugin

1. Pick the Lapis app builds and host modes you will test. Use the API version compatible with those builds and check the exported types for each method and import.
2. Create `manifest.json` and the declared runtime entry. Keep the plugin, command and view IDs stable across updates.
3. Use the owning App from `this.app`. Register commands, views and events during activation. Release subscriptions and view resources on unload.
4. Use vault-relative paths. Put configuration in plugin data and credentials in an admitted secret store. Check optional capabilities when the user invokes a native action.
5. Type-check the source and verify that the bundle's external imports match `sharedDependencies`. Include the compiled entry and any assets with the manifest.

## Verify the feature

In a disposable vault, test the normal user interaction, missing inputs, disable and re-enable, and a vault switch where relevant. For a host-dependent action, check both the supported host and the unavailable capability path. For a write, check the content before and after and cover a rejected or uncertain result if the host exposes one. Record the app build, host and exact steps you tested so a reviewer can repeat them. See [Release checklist](/developers/publishing/release-checklist/) when preparing a distributable build.
