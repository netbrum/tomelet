<script lang="ts">
  import "./layout.css";
  import favicon from "#lib/assets/favicon.svg";
  import "@fontsource-variable/source-sans-3";
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <title>Tomelet</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-mist-200 text-mist-900">
  {@render children()}
</div>

<style>
  :global(body) {
    font-family: "Source Sans 3 Variable", sans-serif;
    font-weight: 400;
    font-style: normal;
  }
</style>
