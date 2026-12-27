<script lang="ts">
  import { page } from "$app/state";
  import { Button, Heading } from "flowbite-svelte";

  let error = $derived(page.error);
</script>

<div class="grid grow place-items-center p-2">
  <main class="w-full max-w-md space-y-2 text-center">
    <Heading class="text-green-800" tag="h1">
      {error?.status}
    </Heading>
    <p>{error?.message}</p>
    <Button href="/" size="sm">Go home</Button>
  </main>
</div>
