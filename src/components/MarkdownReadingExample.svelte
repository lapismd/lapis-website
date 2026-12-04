<script lang="ts">
  import { onMount } from "svelte";
  import { MarkdownPreview } from "@lapismd/mira/preview";
  import {
    doodleDividersExtension,
    type MiraExtension,
    type MiraFileAdapter,
  } from "@lapismd/mira/extensions";

  let { source, feature = "" }: { source: string; feature?: string } = $props();
  let mermaid = $state<MiraExtension>();
  const extensions = $derived(
    feature === "doodles"
      ? [doodleDividersExtension()]
      : mermaid
        ? [mermaid]
        : [],
  );

  const fixtureNote = "Project Brief.md";
  const fixtureImage = "lapis.svg";
  const fixtureLinks = "#vault-example";
  const fileAdapter: MiraFileAdapter = {
    resolveLink({ path }) {
      if (path === fixtureImage) return { path, kind: "image" };
      if (path === fixtureNote || path === "Project Brief") {
        return { path: fixtureNote, kind: "markdown" };
      }
      return null;
    },
    readMarkdown() {
      return "## Summary\n\nAgree on the scope, then share a draft with the team.";
    },
    readAssetUrl(file) {
      return file.kind === "image" ? "/favicon.svg" : null;
    },
  };

  onMount(() => {
    if (feature === "mermaid") {
      let mounted = true;
      void import("@lapismd/mira-plugin-mermaid").then(
        ({ mermaidExtension }) => {
          if (mounted) mermaid = mermaidExtension();
        },
      );
      return () => {
        mounted = false;
      };
    }
  });
</script>

<MarkdownPreview
  value={source}
  {extensions}
  sourcePath="Example.md"
  linkResolver={feature === "vault" ? () => fixtureLinks : undefined}
  fileAdapter={feature === "vault" ? fileAdapter : undefined}
  frontmatterOpen={true}
/>
