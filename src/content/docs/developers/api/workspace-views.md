---
title: Workspace views
description: Register custom views and work with workspace leaves.
---

Workspace views let plugins present UI in tabs or sidebars.

## View registration

A plugin registers a view type with a constructor. The workspace creates a leaf when the user opens that view through a command, file association, restored layout, or plugin action.

Use stable view type ids. Changing a view type id breaks saved layouts.

## File-backed views

File-backed views should declare the file extensions or filename patterns they support. Lapis resolves editor associations before falling back to extension registrations.

## Sidebar views

Use sidebar registration for supporting tools such as search panels, graph controls, dependency inspectors, diagnostics, and package managers. Use normal editor tabs for the primary object the user is editing.

## Open or reuse a tab

```ts
import { ItemView, Plugin } from "@lapis-notes/api";

const VIEW_TYPE = "example-note-summary";

class SummaryView extends ItemView {
  getViewType() {
    return VIEW_TYPE;
  }

  getDisplayText() {
    return "Note summary";
  }

  async onOpen() {
    this.contentEl.textContent = "Select a note to begin.";
  }

  async onClose() {
    this.contentEl.replaceChildren();
  }
}

export default class SummaryPlugin extends Plugin {
  async onload() {
    this.registerView(VIEW_TYPE, (leaf) => new SummaryView(leaf));
    this.addCommand({
      id: "open-summary",
      name: "Open note summary",
      callback: async () => {
        const workspace = this.app.workspace;
        let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
        if (!leaf) {
          leaf = workspace.getLeaf(true);
          await leaf.setViewState({ type: VIEW_TYPE, active: true });
        }
        await workspace.revealLeaf(leaf);
      },
    });
  }
}
```

Put view-owned event and DOM cleanup in the view's close lifecycle. Register the view once per activation, and check that restored layouts and disable/enable cycles open a single tab.
