---
title: History index
description: Search saved repository revisions and fetch surrounding lines.
sidebar:
  order: 5
---

The optional `app.nativeHistoryIndex` searches saved repository revisions. It is supplied by the hosted Server workspace when native history is enabled. Check the current App before offering history search in another host or vault. Use [Metadata and search](/developers/host-services/metadata-and-search/) for current note content.

```ts
import type { App } from "@lapis-notes/api";

export async function findHistory(
  app: App,
  phrase: string,
  cursor: string | null,
) {
  const port = app.nativeHistoryIndex;
  if (!port) return null;

  const page = await port.call({
    kind: "query",
    search: {
      expression: { type: "term", field: null, value: phrase },
      case_sensitive: false,
      cursor,
      limit: 25,
    },
  });
  if (!("hits" in page)) throw new Error("Unexpected history query reply");
  return page;
}
```

## Command reference

| Command   | Arguments beyond `kind`                                      | Response                                                                                           |
| --------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `start`   | None                                                         | Starts or resumes indexing. Returns generation, indexed and omitted counts, and completion status. |
| `status`  | None                                                         | Returns current index progress.                                                                    |
| `query`   | `search` with expression, case sensitivity, cursor and limit | Returns hits, progress, `next` and `reset`. Expressions support terms, `and`, `or` and `not`.      |
| `context` | `commit`, `path`, `start`, `end`                             | Returns text, effective bounds and flags for preceding and following text.                         |

Keep cursors with the query and vault that issued them. Restart from a null cursor if `reset` is true. A hit may record an unavailable or deleted file, or a null line number. Use the hit's saved revision and path when requesting context, and account for a partial index when showing results. The full command and reply types are available through the signature of `NonNullable<App["nativeHistoryIndex"]>["call"]`.

See [History](/help/plugins/history/) for user-facing history and restore behavior.
