---
title: Metadata cache
description: Query indexed note metadata.
---

The metadata cache gives plugins a structured view of notes without reparsing every file on every interaction.

## Cached data

Depending on file type and parser support, metadata can include:

- Headings and sections
- Links and embeds
- Tags and tag hierarchy
- Frontmatter properties
- Canvas text references
- File path and extension information

## Use cache events

Subscribe to metadata change and delete events when your plugin maintains an index or view. Debounce updates by source path so rapid edits collapse into one refresh.

Plugins should tolerate missing metadata during startup. A file can exist before its metadata snapshot is ready.

## Read headings and handle a delayed index

```ts
import type { App } from "@lapis-notes/api";

export function readHeadings(app: App, path: string) {
  const file = app.vault.getFileByPath(path);
  if (!file) return null;

  const metadata = app.metadataCache.getFileCache(file);
  return (
    metadata?.headings?.map(({ heading, level }) => ({ heading, level })) ?? []
  );
}
```

A missing file returns `null` in this helper. An existing file without visible headings returns an empty list. To distinguish pending metadata from an indexed note without headings, check the cache response before reading `headings`. See [Metadata and search](/developers/host-services/metadata-and-search/) to register a search provider for your own file format.
