---
title: Settings
description: Expose plugin settings to users.
---

Plugin settings should be explicit, validated, and recoverable.

## Good settings

- Store only plugin-owned data.
- Validate saved data before using it.
- Provide defaults for fresh installs.
- Keep user-facing labels short and concrete.
- Avoid settings that require editing JSON by hand.

Settings surfaces should use the app's shared controls and token system so plugin UI remains consistent with the workspace.

For declarative manifest settings that need runtime suggestion lists, see
[Configuration option sources](/developers/api/configuration-option-sources/).

## Validate a saved option and expose it as a toggle

```ts
import { Plugin, PluginSettingTab, Setting } from "@lapis-notes/api";

export default class SummarySettingsPlugin extends Plugin {
  includeDrafts = false;

  async onload() {
    const saved: unknown = await this.loadData();
    this.includeDrafts =
      !!saved &&
      typeof saved === "object" &&
      "includeDrafts" in saved &&
      saved.includeDrafts === true;
    this.addSettingTab(new SummarySettingsTab(this));
  }
}

class SummarySettingsTab extends PluginSettingTab {
  constructor(private readonly owner: SummarySettingsPlugin) {
    super(owner.app, owner);
  }

  display() {
    this.containerEl.replaceChildren();
    new Setting(this.containerEl)
      .setName("Include drafts")
      .addToggle((toggle) =>
        toggle.setValue(this.owner.includeDrafts).onChange(async (value) => {
          try {
            await this.owner.saveData({ includeDrafts: value });
            this.owner.includeDrafts = value;
          } catch {
            toggle.setValue(this.owner.includeDrafts);
            this.owner.app.notifications.notify(
              "Could not save Include drafts.",
            );
          }
        }),
      );
  }
}
```

Check absent, old, and malformed saved values when changing a setting schema. Use [Plugin secrets](/developers/host-services/secrets/) for credentials.
