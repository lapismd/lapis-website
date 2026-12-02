---
title: First-party plugins
description: Find official Lapis plugins and check which ones your app supports.
---

First-party plugins are independently versioned. Your Desktop or web build determines which are bundled, installed and enabled. Review the installed plugin list in Settings before following a guide.

This guide covers **26 known plugins** as of 13 November 2026, including previews and retired packages. Find current releases in the [Lapis plugin registry](https://registry.lapis.md/).

## Shared default profile

The default Notes setup enables [Source Editor](/help/plugins/source-editor/), [Markdown](/help/plugins/markdown/), [File Explorer](/help/plugins/file-explorer/) and [Search](/help/plugins/search/) by default. You can disable them individually in Settings. File Explorer comes with Notes.

## Published catalog

The versions below were listed in the registry on 13 November 2026. Check the current registry and your app’s compatibility before [installing a plugin](/help/plugins/community-plugins/).

| Plugin                                        | Use                                    | Catalog version |
| --------------------------------------------- | -------------------------------------- | --------------- |
| [Bases](/help/plugins/bases/)                 | Structured note-property views         | 0.3.0           |
| [Bookmarks](/help/plugins/bookmarks/)         | File, folder and search shortcuts      | 0.1.6           |
| [Canvas](/help/plugins/canvas/)               | Spatial note canvases                  | 0.2.2           |
| [CSV](/help/plugins/csv/)                     | Editable CSV and TSV views             | 0.2.2           |
| [DOCX](/help/plugins/docx/)                   | Word document viewing and embeds       | 0.2.1           |
| [Graph](/help/plugins/graph-view/)            | Note-link graph                        | 0.1.6           |
| [History](/help/plugins/history/)             | Bounded local revisions and restore    | 0.2.4           |
| [Markdown](/help/plugins/markdown/)           | Markdown editing and reading           | 0.2.3           |
| [Markdown Lint](/help/plugins/markdown-lint/) | Open-note Markdown diagnostics         | 0.1.3           |
| [Notebook](/help/plugins/notebook/)           | Executable notebooks                   | 0.2.2           |
| [PDF](/help/plugins/pdf/)                     | PDF reading and embeds                 | 0.2.1           |
| [Search](/help/plugins/search/)               | Vault search                           | 0.1.6           |
| [Slides](/help/plugins/slides/)               | Markdown presentations                 | 0.1.2           |
| [Source Editor](/help/plugins/source-editor/) | Text, JSON and YAML views              | 0.1.5           |
| [Spell Check](/help/plugins/spell-check/)     | Open-document spelling diagnostics     | 0.1.4           |
| [Tasks](/help/plugins/tasks/)                 | Vault-backed task planner and indexing | 0.1.2           |
| [Transcripts](/help/plugins/transcripts/)     | Speaker-separated transcript reader    | 0.2.2           |
| [Word Count](/help/plugins/word-count/)       | Document counts in the status bar      | 0.1.3           |

## Additional public source packages

Check whether your app includes or supports installing these plugins.

- [Docs](/help/plugins/docs/): vault-native documents, books, cards and spaced review.
- [Terminal](/help/plugins/terminal/): interactive shell sessions through an admitted host service. A browser cannot supply native process access on its own.

## Source previews

Public package or catalog installation was not confirmed for these previews. Use them only in a host that explicitly provides them.

- [CV Roles](/help/plugins/cv-roles/): role records, CVs and applications.
- [Nostr Sync](/help/plugins/nostr-sync/): experimental encrypted vault synchronization and its own history, disabled by default.

## Unavailable packages

- [Community package status](/help/plugins/community-status/): an unavailable package. The app’s community plugin browser has its own installation workflow.
- [Legacy Sync status](/help/plugins/legacy-sync/): the unavailable Sync package with ID `sync`.

## Get support

Report app problems in the [Desktop issue tracker](https://github.com/lapismd/lapis-desktop/issues). For a plugin issue, use the repository linked from its guide. Report documentation issues in the [website issue tracker](https://github.com/lapismd/lapis-website/issues).

Use [Safe Mode](/help/plugins/safe-mode/) when diagnosing plugin-related startup problems.

## Bundled AI and retired shared package

Use the [AI](/help/plugins/ai/) built into Lapis Desktop if your build offers it. The former external AI package is retired. Keep your existing AI settings, conversations, and memory.
