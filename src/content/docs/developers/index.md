---
title: Lapis Notes Developer Docs
description: Plugin and API documentation for Lapis Notes
---

Build plugins that add commands, settings, views, and editor features to Lapis. Use these guides to get started and the TypeScript reference to look up an API.

## Start here

1. [Build and install the first plugin](/developers/getting-started/first-plugin/) in a disposable vault.
2. Use the [manifest reference](/developers/getting-started/manifest/) and [runtime overview](/developers/introduction/runtime-overview/) to choose the entry and host modules.
3. Follow the [plugin lifecycle](/developers/getting-started/plugin-lifecycle/) for registrations, subscriptions and teardown.
4. Use the [plugin implementation checklist](/developers/getting-started/plugin-checklist/) to turn a feature request into a tested plugin.

## Documentation for AI tools

Point your coding agent to the [llms.txt index](/llms.txt) for links to the plugin starter, implementation checklist and API guides. Use the [full documentation in plain text](/llms-full.txt) to read the Help and Developer pages together.

## Host services

Open the [host service directory](/developers/host-services/rust/) to choose an API, check availability and follow a TypeScript example. It covers portable vault and search APIs, native Tasks and History, operation discovery, native service calls, credentials, sync, background jobs, AI tools and terminal integration.

## Core API topics

- [App model](/developers/api/app-model/)
- [Commands](/developers/api/commands/)
- [Vault](/developers/api/vault/)
- [Workspace views](/developers/api/workspace-views/)
- [Editor](/developers/api/editor/)
- [Events](/developers/api/events/)
- [Metadata cache](/developers/api/metadata-cache/)
- [Notices & progress](/developers/api/notices-and-progress/)
- [Settings](/developers/api/settings/)
- [Configuration option sources](/developers/api/configuration-option-sources/)

## TypeScript API reference

The [generated TypeScript reference](/developers/api-reference/) covers the
reviewed `@lapis-notes/api@0.2.4` snapshot. The authored starter and service examples
use the published [`@lapis-notes/api@0.6.22` declarations](https://www.npmjs.com/package/@lapis-notes/api/v/0.6.22).
Use the declarations shipped with the package version you build against for
current signatures and exported module paths.

## Language & editor extensions

If you extend syntax, file types, linting, or editor behavior, start here:

- [Overview](/developers/language-extensions/overview/)
- [VS Code to Lapis mapping](/developers/language-extensions/vscode-to-lapis/)
- [Lapis manifest contributions](/developers/language-extensions/lapis-manifest/)
- [Editor views and associations](/developers/language-extensions/editor-views-and-associations/)
- [Syntax and highlighting](/developers/language-extensions/syntax-and-highlighting/)
- [Language services](/developers/language-extensions/language-services/)
- [CodeMirror extensions](/developers/language-extensions/codemirror-extensions/)
