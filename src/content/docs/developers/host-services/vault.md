---
title: Vault and file editing
description: Use scoped note APIs across native and browser vaults.
sidebar:
  order: 2
---

Use the [Vault API](/developers/api/vault/) for app-managed reads, writes, and file events. A native host can coordinate file writes with open editors and the backing filesystem. Standalone web can satisfy the same public Vault calls with browser storage.

## Read a saved note

```ts
import type { App } from "@lapis-notes/api";

export async function readNote(app: App, path: string) {
  const file = app.vault.getFileByPath(path);
  return file ? app.vault.read(file) : null;
}
```

Paths are relative to the active vault. Use `null` to distinguish a lookup miss from an empty note. Handle read errors separately, since the file or session may disappear after lookup.

## Choose a write API

| API                                               | Use                                                                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `vault.create(path, text)`                        | Create a new file. Handle collisions and create any missing parent folder first.                                               |
| `vault.modify(file, text)`                        | Replace the file contents deliberately.                                                                                        |
| `vault.process(file, transform)`                  | Derive new text from the file contents in one read-modify-write call. Keep the transform synchronous and free of side effects. |
| `fileManager.processFrontMatter(file, transform)` | Change frontmatter while preserving the note body.                                                                             |
| `vault.getResourcePath(file)`                     | Resolve an asset URL for the current host.                                                                                     |

Check [Vault signatures](/developers/api-reference/class-docs/vault/) and [FileManager signatures](/developers/api-reference/class-docs/filemanager/). Native editing intents and recovery sessions support host coordination. Plugin commands should use the public editing APIs above. When editing a selection in a focused editor, use the [Editor API](/developers/api/editor/) so the edit participates in the editor's normal undo history.
