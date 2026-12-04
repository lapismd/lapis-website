---
title: Metadata and search
description: Read indexed note metadata and make a custom file type searchable.
sidebar:
  order: 3
---

Use `app.metadataCache` to read the current vault's indexed metadata. [Metadata cache](/developers/api/metadata-cache/) shows how to look up a note and react to index updates. The host can supply a native index or a browser-backed index behind this interface. Treat missing metadata as a normal startup state.

## Index a custom file type

Register a document provider during `onload()`. This example supplies searchable text and a metadata field for a plain-text `.recipe` format. Search can use the content for snippets and indexing. The provider does not need to create generated Markdown copies.

```ts
import { Plugin } from "@lapis-notes/api";

export default class RecipeSearchPlugin extends Plugin {
  async onload() {
    this.registerSearchDocumentProvider("recipes", {
      version: "1",
      matches: (file) => file.extension === "recipe",
      extract: ({ content }) => ({
        content,
        metadata: { kind: "recipe" },
      }),
    });
  }
}
```

## Provider reference

- `registerSearchDocumentProvider(id, provider)` takes `matches(file)` and `extract({ app, file, content, metadata })`. The extractor can return content, structured metadata and tags, or `null` when it cannot extract a document. Increase the provider version when you change the projection. Use priority to decide between overlapping providers.
- `registerSearchResultProvider(id, provider)` adds results from a provider-owned index. Results carry provider-owned navigation. Respect the request's scope, pagination and cancellation contract. The exact provider type is `Parameters<Plugin["registerSearchResultProvider"]>[1]`.
- Both plugin helpers namespace the ID and register cleanup. Check your target Search integration with indexing delayed, an empty vault, and a provider that declines a file.

Use [History index](/developers/host-services/history/) to search saved revisions. Use [Language services](/developers/language-extensions/language-services/) to return diagnostics and suggestions for an open editor.

## Observe the native index

A host can expose `app.backgroundIndexing` when it owns indexing outside the
renderer. Read its status when showing an index indicator. The Search integration
owns `selectSearch` and `disableSearch`. Use `refresh(rebuild, presentation?)`
only for an explicit request to refresh or rebuild the active vault's index.

```ts
import type { App } from "@lapis-notes/api";

export async function indexStatus(app: App) {
  const observer = app.backgroundIndexing;
  if (!observer || observer.detached) return null;
  return observer.getStatus();
}
```

Perform indexed bulk reads through `app.appDatabase.queryIndexedMetadataPage(query)`
when a cache lookup per file would be expensive. Start with a limited page and
follow the returned cursor. In a plugin that derives records from note content,
use `registerIndexProjection()` and the returned handle rather than opening
the host database directly. Read `AppDatabaseIndexedMetadataPageQuery` and
`IndexProjectionRegistration` from the published package for the exact
contracts.
