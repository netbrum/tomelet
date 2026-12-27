<script lang="ts">
  import { authClient } from "#lib/auth-client.ts";
  import { getSearchProblems } from "#lib/data.remote.ts";
  import { Input, Heading, A, Spinner } from "flowbite-svelte";
  import { onDestroy } from "svelte";

  type Problem = NonNullable<ReturnType<typeof getSearchProblems>["current"]>[number];

  let query = $state("");
  let timeout: ReturnType<typeof setTimeout>;
  let problems = $state<Problem[]>();
  let loading = $state(false);
  let error = $state<string>();

  function onInput() {
    error = undefined;
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      search(query.trim()).catch(() => {
        error = "Failed to find problems.";
      });
    }, 300);
  }

  async function search(value: string) {
    loading = true;

    if (!value || value === "") {
      loading = false;
      problems = undefined;
      return;
    }

    problems = await getSearchProblems(value);
    loading = false;
  }

  onDestroy(() => clearTimeout(timeout));

  const session = authClient.useSession();
</script>

<div class="grid grow place-items-center p-2">
  <main class="space-y-8 text-center">
    <Heading tag="h1" class="text-green-800">Tomelet</Heading>
    <p class="max-w-[68ch]">
      A small book of IT related fixes. Look up a problem, see what solved it, check the sources and
      vote for what worked.
    </p>

    <Input
      type="search"
      placeholder="What’s giving you trouble?"
      aria-label="Search problems"
      bind:value={query}
      oninput={onInput}
    />

    {#if error}
      <p>{error}</p>
    {/if}

    {#if loading}
      <Spinner type="pulse" color="secondary" />
    {/if}

    {#if problems}
      <div class="flex flex-col gap-2.5">
        {#each problems as problem, i (problem.id)}
          <A color="secondary" href="/problems/{problem.id}">
            {i + 1}.
            {problem.name}
          </A>
        {:else}
          No problems found.
        {/each}
      </div>
    {/if}
  </main>
</div>

<footer class="mt-auto flex items-center justify-between gap-2.5 p-2">
  <p>
    Tomelet v{TOMELET_VERSION}
  </p>
  {#if $session.data}
    <A color="secondary" href="/dashboard">Dashboard</A>
  {:else}
    <A color="secondary" href="/login">Login</A>
  {/if}
</footer>
