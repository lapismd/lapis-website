---
title: AI
description: Bundled Desktop AI and the retired shared plugin.
---

Use the AI tools included with [Lapis Desktop](https://github.com/lapismd/lapis-desktop) if your build offers them.

## Use the AI supplied by your host

Use the AI controls available in your Desktop build and configure a supported agent client through the host. Inspect tool activity and review requested actions before granting approval. Available clients and tools depend on the host and its configuration.

A standalone browser cannot start native agent processes. AI in a browser requires a supporting host; installing a plugin cannot add native process access. Network providers may send selected context to their service, so review the provider configuration before sharing private notes.

## Retired external plugin

The external `@lapis-notes/ai` package is retired. Check [plugin availability](/help/plugins/core-plugins-overview/) for the AI tools available in your build.

Keep existing data in place, including your AI settings, conversations, and memory. Use the AI controls in your app’s settings to turn the feature on or off.

## Owning source

[Desktop AI](https://github.com/lapismd/lapis-desktop/tree/main/src/components/ai) and [Notes native chat](https://github.com/lapismd/lapis-notes/tree/main/packages/app-profile/src/native-chat) contain the source for the AI features in Lapis.
