---
title: Release checklist
description: Prepare a community plugin for users.
---

Before publishing a plugin, verify that it behaves well in fresh vaults and recovery scenarios.

## Checklist

- Manifest id is stable and lowercase.
- Version is updated.
- Required runtime capabilities are declared.
- Commands have clear names.
- Settings validate saved data and provide defaults.
- Event subscriptions, timers, CSS, and views unload cleanly.
- Browser/PWA and desktop support are documented.
- Safe mode and untrusted workspace behavior are handled.
- README explains install steps and known limitations.
- Registry listing has an icon, an accent colour and a light and dark logo.

Include `manifest.json`, the compiled entry declared in it, optional `styles.css`, and the required assets. Compare your payload against the [packaging example](/developers/publishing/install-community-plugins/#check-the-runtime-payload).

## Plugin icon

Give the plugin a recognisable listing icon so it reads like the other plugins.

- Provide two square, transparent PNG files, `registry-assets/icon-light.png` and `registry-assets/icon-dark.png`. Use 256×256 pixels. The registry accepts square images from 64 to 1024 pixels and up to 512 KiB.
- Draw it flat, with slate-gray outlines and a pale blue-gray fill. Use exactly one bright blue accent, and no gradients, shadows, text or borders. The dark variant keeps the drawing and swaps in a dark fill, a light outline and a brighter blue.
- Set `appearance.icon` in `registry.json` to a name from the registry's allowed icon list. If your glyph isn't listed, ask for it to be added before you submit.
- Add alt text of up to 120 characters that describes the image.
- Changing a logo later needs a new patch release.
