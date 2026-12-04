---
title: Runtime overview
description: How Lapis discovers, runs, and unloads plugins.
---

Lapis checks a plugin’s manifest and runtime requirements before loading it. Use the plugin lifecycle to register commands, views, and subscriptions so Lapis can remove them when the plugin unloads.

## Desktop and web

The current Desktop preview is Tauri. A browser session and a Desktop session can expose different services even when they load the same plugin package. A declared native requirement does not grant or automatically enable a native service.

Check the app’s capabilities before calling a native service, and explain which feature is unavailable if the service is missing. Use the public plugin API for code that needs to work across Desktop and web. If a native operation returns an unknown outcome, check whether it took effect before retrying.

See [Host services overview](/developers/host-services/rust/) for service discovery and the differences between Desktop, hosted web, and standalone web.

## App ownership

Use the `App` supplied to your plugin, view, or component context. Use that instance throughout your plugin, including in callbacks and views.
