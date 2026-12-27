<script lang="ts">
  import { goto } from "$app/navigation";
  import { createSolution } from "#lib/data.remote.ts";
  import {
    createForm,
    Field,
    FieldArray,
    Form,
    insert,
    remove,
    type SubmitEventHandler
  } from "@formisch/svelte";
  import { Button, Card, Heading, Input, Label, Spinner, Textarea, Toast } from "flowbite-svelte";
  import { CloseCircleSolid, PlusOutline, TrashBinOutline } from "flowbite-svelte-icons";
  import type { PageProps } from "./$types";
  import { SolutionSchema } from "./schema";

  let { data }: PageProps = $props();

  const emptyResource = { sourceUrl: "", sourceExcerpt: "" };

  const form = createForm({
    schema: SolutionSchema,
    initialInput: { resources: [{ ...emptyResource }] }
  });

  let submitError = $state<string>();

  const handleSubmit: SubmitEventHandler<typeof SolutionSchema> = async (output) => {
    submitError = undefined;
    try {
      const solutionId = await createSolution({ problemId: data.problem.id, ...output });
      goto(`/problems/${data.problem.id}#${solutionId}`);
    } catch {
      submitError = "Failed to save the solution.";
      return;
    }
  };
</script>

<svelte:head>
  <title>New solution</title>
</svelte:head>

<main class="mx-auto w-full max-w-3xl space-y-6 p-4">
  <Button color="alternative" size="sm" href="/problems/{data.problem.id}">Back</Button>
  <Heading tag="h1">{data.problem.name}</Heading>
  <p>{data.problem.description}</p>

  {#if submitError}
    <Toast color="red" class="mx-auto" onclose={() => (submitError = undefined)}>
      {#snippet icon()}
        <CloseCircleSolid class="h-5 w-5" />
        <span class="sr-only">Error icon</span>
      {/snippet}
      {submitError}
    </Toast>
  {/if}

  <Form of={form} onsubmit={handleSubmit} class="space-y-4">
    <FieldArray of={form} path={["resources"]}>
      {#snippet children(fieldArray)}
        {#each fieldArray.items as item, index (item)}
          <Card class="max-w-none space-y-3 p-4">
            <Field of={form} path={["resources", index, "sourceUrl"]}>
              {#snippet children(field)}
                <div>
                  <Label for="url-{item}">Source URL</Label>
                  <Input
                    {...field.props}
                    oninput={(event) => {
                      // @ts-expect-error it works
                      field.props.oninput(event);
                    }}
                    id="url-{item}"
                    value={field.input}
                    type="url"
                    placeholder="https://example.com"
                  />
                  {#if field.errors}
                    <div>{field.errors[0]}</div>
                  {/if}
                </div>
              {/snippet}
            </Field>
            <Field of={form} path={["resources", index, "sourceExcerpt"]}>
              {#snippet children(field)}
                <div>
                  <Label for="excerpt-{item}">What worked?</Label>
                  <Textarea
                    {...field.props}
                    id="excerpt-{item}"
                    value={field.input}
                    rows={4}
                    class="w-full"
                  />
                  {#if field.errors}
                    <div>{field.errors[0]}</div>
                  {/if}
                </div>
              {/snippet}
            </Field>
            {#if fieldArray.items.length > 1}
              <Button
                type="button"
                color="alternative"
                size="xs"
                class="w-fit gap-1"
                onclick={() => remove(form, { path: ["resources"], at: index })}
              >
                <TrashBinOutline class="h-4 w-4" /> Remove source
              </Button>
            {/if}
          </Card>
        {/each}

        <Button
          type="button"
          color="alternative"
          class="w-full gap-1"
          disabled={fieldArray.items.length >= 10}
          onclick={() => insert(form, { path: ["resources"], initialInput: { ...emptyResource } })}
        >
          <PlusOutline class="h-4 w-4" /> Add source
        </Button>
      {/snippet}
    </FieldArray>

    <Button type="submit" class="w-full gap-2" disabled={form.isSubmitting}>
      {#if form.isSubmitting}<Spinner size="4" />{/if}
      Add solution
    </Button>
  </Form>
</main>
