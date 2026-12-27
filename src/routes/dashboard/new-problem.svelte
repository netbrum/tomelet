<script lang="ts">
  import { createProblem } from "#lib/data.remote.ts";
  import { ProblemSchema } from "./schema.ts";
  import { goto } from "$app/navigation";
  import { createForm, Field, Form, type SubmitEventHandler } from "@formisch/svelte";
  import { Alert, Button, Input, Label, Textarea } from "flowbite-svelte";

  const form = createForm({ schema: ProblemSchema });

  let submitError = $state<string>();

  const handleSubmit: SubmitEventHandler<typeof ProblemSchema> = async (output) => {
    submitError = undefined;
    let id: string;
    try {
      ({ id } = await createProblem(output));
    } catch {
      submitError = "Failed to create the problem.";
      return;
    }
    await goto(`/problems/${id}`);
  };
</script>

<Form of={form} onsubmit={handleSubmit} class="space-y-3">
  {#if submitError}
    <Alert color="red">{submitError}</Alert>
  {/if}

  <Field of={form} path={["name"]}>
    {#snippet children(field)}
      <div>
        <Label for="problem-name">Title</Label>
        <Input
          {...field.props}
          oninput={(event) => {
            // @ts-expect-error it works
            field.props.oninput(event);
          }}
          id="problem-name"
          value={field.input}
        />
        {#if field.errors}<div class="text-sm">{field.errors[0]}</div>{/if}
      </div>
    {/snippet}
  </Field>

  <Field of={form} path={["category"]}>
    {#snippet children(field)}
      <div>
        <Label for="problem-category">Category</Label>
        <Input
          {...field.props}
          oninput={(event) => {
            // @ts-expect-error it works
            field.props.oninput(event);
          }}
          id="problem-category"
          value={field.input}
        />
        {#if field.errors}<div class="text-sm">{field.errors[0]}</div>{/if}
      </div>
    {/snippet}
  </Field>

  <Field of={form} path={["description"]}>
    {#snippet children(field)}
      <div>
        <Label for="problem-description">Description</Label>
        <Textarea
          {...field.props}
          id="problem-description"
          value={field.input}
          rows={5}
          class="w-full"
        />
        {#if field.errors}<div class="text-sm">{field.errors[0]}</div>{/if}
      </div>
    {/snippet}
  </Field>

  <Button type="submit" disabled={form.isSubmitting}>Create problem</Button>
</Form>
