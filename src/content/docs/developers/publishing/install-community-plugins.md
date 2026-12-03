---
title: Package a community plugin
description: Prepare the files users need to install and run your plugin.
---

Keep the same plugin ID and settings keys across releases so users retain their configuration when they upgrade. Lapis stores installed plugins under `.lapis/plugins/<plugin-id>/` by default.

## Release formats

Include `manifest.json`, the compiled JavaScript entry point, and any stylesheet or assets your plugin needs. A signed `.lapis-plugin` archive also contains release metadata that identifies the files inside it. If you publish both an npm package and an archive, build them from the same version and source commit.

Tell users which app versions you tested and which services the plugin needs. Point them to the [community plugin installation guide](/help/plugins/community-plugins/) so they can check availability and install it in their app. Use a unique plugin ID because an external install cannot replace a plugin bundled with the app.

If you maintain an official Lapis plugin, follow the [official registry publishing guide](https://github.com/lapismd/plugin-registry/blob/3b7c9b32effddc01da7aa4d8af796c024cc0a2cc/docs/publishing-official-plugins.md). The registry reviews official releases before listing them.
