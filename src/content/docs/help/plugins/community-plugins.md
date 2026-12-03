---
title: Community plugins
description: Install compatible extensions explicitly.
---

Open the community plugin browser in your app to check a plugin’s version and requirements. You can browse published plugins in the [Lapis plugin registry](https://registry.lapis.md/). Installation options depend on your app version.

## Installation and recovery

Lapis stores installed plugins in `.lapis/plugins/<plugin-id>/` by default. If you install from a file, use a signed `.lapis-plugin` archive from a publisher you trust. Restart Lapis when the app asks you to finish an installation or update.

Review the publisher and the access a plugin requests before installing it. Desktop authorizes access to native features separately.

Use [Safe Mode](/help/plugins/safe-mode/) to recover from failures. Keep vault backups before testing unfamiliar plugins.

## Related pages

- [Package a community plugin](/developers/publishing/install-community-plugins/)
- [Plugin availability](/help/plugins/core-plugins-overview/)
