<script lang="ts">
  import { castVote } from "#lib/data.remote.ts";
  import {
    A,
    Alert,
    Badge,
    Blockquote,
    Breadcrumb,
    BreadcrumbItem,
    Button,
    Card,
    Heading,
    Listgroup,
    ListgroupItem
  } from "flowbite-svelte";
  import {
    ArrowUpRightFromSquareOutline,
    ThumbsDownOutline,
    ThumbsDownSolid,
    ThumbsUpOutline,
    ThumbsUpSolid
  } from "flowbite-svelte-icons";
  import type { PageProps } from "./$types";
  import { refreshAll } from "$app/navigation";
  import { page } from "$app/state";

  let { data }: PageProps = $props();

  const problem = $derived(data.problem);
  const topScore = $derived(Math.max(0, ...problem.solutions.map((s) => s.score)));

  let voting = $state(false);
  let voteFailed = $state(false);

  async function rate(solutionId: string, current: number | null | undefined, value: 1 | -1) {
    voting = true;
    voteFailed = false;

    try {
      await castVote({ solutionId, value: current === value ? 0 : value });
    } catch {
      voteFailed = true;
    } finally {
      voting = false;
    }

    await refreshAll();
  }

  let hash = page.url.hash;
</script>

<svelte:head>
  <title>{problem.name}</title>
</svelte:head>

<main class="mx-auto w-full max-w-3xl space-y-6 p-4">
  <Breadcrumb aria-label="Breadcrumb">
    <BreadcrumbItem href="/" home>Tomelet</BreadcrumbItem>
    <BreadcrumbItem>{problem.name}</BreadcrumbItem>
  </Breadcrumb>

  <header class="space-y-3">
    <Badge color="gray" class="capitalize">{problem.category}</Badge>
    <Heading tag="h1">{problem.name}</Heading>
    <p>{problem.description}</p>

    {#if data.canCreateSolution}
      <A href="/problems/{problem.id}/new-solution">Add solution</A>
    {/if}
  </header>

  {#if voteFailed}
    <Alert color="red">Your vote wasn’t saved. Try again.</Alert>
  {/if}

  <section class="space-y-4" aria-label="Solutions">
    {#each problem.solutions as solution (solution.id)}
      {const myVote = $derived(solution.votes?.[0])}
      {const top = $derived(topScore > 0 && solution.score === topScore)}
      {const linkedTo = $derived(solution.id === hash.slice(1))}
      <Card
        id={solution.id}
        class="max-w-none space-y-4 p-5 {top ? 'ring-2 ring-primary-500' : ''} {linkedTo
          ? 'ring-2 ring-secondary-500'
          : ''}"
      >
        {#if top}
          <Badge color="primary" class="w-fit gap-1">Top solution</Badge>
        {/if}

        {#if solution.resources.length}
          <div class="space-y-2">
            <h2 class="font-semibold">Sources</h2>
            <Listgroup>
              {#each solution.resources as resource (resource.id)}
                <ListgroupItem class="block space-y-2 p-3">
                  <A
                    href={resource.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="gap-1 break-all"
                    color="secondary"
                  >
                    {resource.sourceUrl}
                    <ArrowUpRightFromSquareOutline class="h-4 w-4 shrink-0" />
                  </A>
                  {#if resource.sourceExcerpt}
                    <Blockquote border class="border-s-4 ps-3 text-sm font-normal">
                      {resource.sourceExcerpt}
                    </Blockquote>
                  {/if}
                </ListgroupItem>
              {/each}
            </Listgroup>
          </div>
        {/if}

        <div class="flex flex-wrap items-center gap-2">
          <span class="me-1">Did this help?</span>
          <Button
            size="sm"
            color={myVote?.value === 1 ? "green" : "alternative"}
            aria-label="Yes, this helped"
            aria-pressed={myVote?.value === 1}
            disabled={voting}
            onclick={() => rate(solution.id, myVote?.value, 1)}
          >
            {#if myVote?.value === 1}<ThumbsUpSolid />{:else}<ThumbsUpOutline />{/if}
          </Button>
          <Button
            size="sm"
            color={myVote?.value === -1 ? "red" : "alternative"}
            aria-label="No, this didn’t help"
            aria-pressed={myVote?.value === -1}
            disabled={voting}
            onclick={() => rate(solution.id, myVote?.value, -1)}
          >
            {#if myVote?.value === -1}<ThumbsDownSolid />{:else}<ThumbsDownOutline />{/if}
          </Button>
          <span class="ms-auto text-sm">Score {solution.score}</span>
        </div>
      </Card>
    {:else}
      <p>No solutions yet.</p>
    {/each}
  </section>
</main>
