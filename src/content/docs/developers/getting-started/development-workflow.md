---
title: Development workflow
description: Build, test, and debug a local plugin.
---

Develop plugins in a test vault before using them in a real vault.

## Local loop

1. Create a plugin folder under `.lapis/plugins/<plugin-id>/`.
2. Add `manifest.json`, the compiled workspace entry declared in it, and optional `styles.css`.
3. Enable the plugin in settings.
4. Use developer tools and plugin diagnostics to inspect activation failures.
5. Follow the host’s restart requirement after replacing loaded code; do not assume disable/enable reloads the module.

## Debugging

Use console output for development, but remove noisy logs before publishing. User-facing failures should go through notices or plugin diagnostics.

If a plugin breaks startup, open the vault in safe mode, disable the plugin, and inspect the last failure message.

## Diagnose activation in order

1. Check that the folder name matches `manifest.json` and that the workspace entry file exists.
2. From the plugin diagnostics, check the selected runtime and the first missing import or capability. Each external import must match a host-supplied entry in `sharedDependencies`.
3. Run the [starter's type check and build](/developers/getting-started/first-plugin/#3-type-check-and-build) after changing the entry file.
4. Test with a fresh vault, then disable and re-enable the plugin to check cleanup. Test a second vault too if the feature uses workspace state.

If an optional service is unavailable, leave unrelated commands working. Surface the specific capability or configuration the feature requires. Use [Host services overview](/developers/host-services/rust/) to choose the availability check for each API.
