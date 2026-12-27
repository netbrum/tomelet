<script lang="ts">
  import { authClient } from "#lib/auth-client.ts";
  import { goto } from "$app/navigation";
  import { Button, Heading, TabItem, Tabs } from "flowbite-svelte";
  import type { PageProps } from "./$types";
  import AccountSettings from "./account-settings.svelte";
  import SolutionList from "./solution-list.svelte";
  import NewProblem from "./new-problem.svelte";

  let { data }: PageProps = $props();

  async function signOut() {
    const { error } = await authClient.signOut();
    if (!error) await goto("/", { refreshAll: true });
  }
</script>

<svelte:head>
  <title>Dashboard</title>
</svelte:head>

<main class="mx-auto w-full max-w-3xl space-y-6 p-4">
  <div class="flex items-center justify-between gap-4">
    <Heading tag="h1" class="text-3xl">{data.user.name}</Heading>
    <Button color="alternative" class="shrink-0" onclick={signOut}>Sign out</Button>
  </div>

  <Tabs tabStyle="underline">
    <TabItem open title="My solutions ({data.submitted.length})">
      <SolutionList solutions={data.submitted} empty="You haven’t submitted any solutions yet." />
    </TabItem>
    <TabItem title="Liked ({data.liked.length})">
      <SolutionList solutions={data.liked} empty="Solutions you give a thumbs up show here." />
    </TabItem>
    <TabItem title="Account">
      <AccountSettings name={data.user.name} email={data.user.email} />
    </TabItem>
    {#if data.canCreateProblem}
      <TabItem title="New problem">
        <NewProblem />
      </TabItem>
    {/if}
  </Tabs>
</main>
