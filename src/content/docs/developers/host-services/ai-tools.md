---
title: AI tools
description: Publish a small read-only plugin tool through the application tool registry.
sidebar:
  order: 11
---

Use `registerAgentTool()` to expose a plugin function to compatible AI surfaces. Registering a tool does not configure a model provider or guarantee the tool will be shown in a given AI host. Check the public registry contract and verify the tool through the AI surface you support. Desktop owns bundled AI and provider configuration.

```ts
import { Plugin } from "@lapis-notes/api";

export default class NoteCountTool extends Plugin {
  async onload() {
    this.registerAgentTool({
      name: "count_markdown_notes",
      description: "Count Markdown notes in the conversation scope.",
      effect: "read",
      inputSchema: { type: "object", additionalProperties: false },
      execute: async (_input, { scope, signal }) => {
        signal.throwIfAborted();
        const count = this.app.vault
          .getMarkdownFiles()
          .filter((file) => scope.contains(file.path)).length;
        return {
          content: [{ type: "text", text: `${count} Markdown notes` }],
          structuredContent: { count },
        };
      },
    });
  }
}
```

## Tool contract

Import `AppTool`, `AppToolResult`, and the execution context from `@lapis-notes/api/agent-tools`. A tool declares its name, description, JSON input schema, optional output schema and effect. Effects are `read`, `write` and `external`. A tool can describe an approval with the affected paths or a diff. The host owns the approval flow.

Use the execution context's scope to resolve and validate paths. Validate runtime input and check the abort signal before costly work or writes. Return displayable content and optionally structured data. Keep model-facing output free of credentials. The plugin helper unregisters the tool when the activation unloads.

See [AI user help](/help/plugins/ai/) for the supported AI surfaces.

## Add a skill alongside a tool

A skill supplies instructions or a reusable action to compatible AI surfaces.
To ship instructions from files, use `lapis.contributes.agentSkills` with a
stable name and the directory containing the skill's `SKILL.md`. For a
programmatic skill, call `registerAgentSkill()` during activation:

```ts
import type { Plugin } from "@lapis-notes/api";

export function registerReviewSkill(plugin: Plugin) {
  return plugin.registerAgentSkill({
    name: "review-notes",
    description: "Prepare a brief review of the conversation's notes.",
    instructions:
      "Summarize the main open questions and group related notes by topic.",
    userInvocable: true,
  });
}
```

Use `registerAgentSkillDirectory(path)` for one skill directory and
`registerAgentSkillRoot(path)` for a directory of skills when registering
at runtime. Verify discovery in the same workspace and AI host that will use
the skill.
