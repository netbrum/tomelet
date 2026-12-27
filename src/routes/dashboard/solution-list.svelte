<script lang="ts">
  import { Badge, Listgroup, ListgroupItem } from "flowbite-svelte";
  import type { PageData } from "./$types";

  interface Props {
    solutions: PageData["submitted"];
    empty: string;
  }

  let { solutions, empty }: Props = $props();
</script>

{#if solutions.length === 0}
  <p>{empty}</p>
{:else}
  <Listgroup>
    {#each solutions as solution (solution.id)}
      <ListgroupItem class="p-0">
        <a
          href="/problems/{solution.problem.id}#{solution.id}"
          class="flex w-full items-center gap-4 p-4"
        >
          <div class="min-w-0 flex-1">
            <p class="font-semibold">{solution.problem.name}</p>
            <p class="truncate text-sm">{solution.resources[0]?.sourceExcerpt}</p>
          </div>
          <Badge color="gray">Score {solution.score}</Badge>
        </a>
      </ListgroupItem>
    {/each}
  </Listgroup>
{/if}
