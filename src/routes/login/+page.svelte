<script lang="ts">
  import { authClient } from "#lib/auth-client.ts";
  import { goto } from "$app/navigation";
  import { createForm, Field, Form, reset, type SubmitEventHandler } from "@formisch/svelte";
  import { Button, Input, Label, Toast } from "flowbite-svelte";
  import * as v from "valibot";
  import { CloseCircleSolid } from "flowbite-svelte-icons";

  const FormSchema = v.object({
    email: v.pipe(v.string(), v.email()),
    password: v.string()
  });

  const form = createForm({
    schema: FormSchema
  });

  let signInError = $state<string>();

  const handleSubmit: SubmitEventHandler<typeof FormSchema> = async (output) => {
    const { error } = await authClient.signIn.email({
      email: output.email,
      password: output.password
    });

    if (error) {
      reset(form);
      signInError = error.message ?? "Failed to sign in";
      return;
    }

    goto("/dashboard");
  };
</script>

<div class="grid grow place-items-center p-2">
  <main class="w-full max-w-md">
    {#if signInError}
      <Toast color="red" class="mx-auto mb-8" onclose={() => (signInError = undefined)}>
        {#snippet icon()}
          <CloseCircleSolid class="h-5 w-5" />
          <span class="sr-only">Error icon</span>
        {/snippet}
        {signInError}
      </Toast>
    {/if}

    <Form of={form} onsubmit={handleSubmit} class="space-y-2">
      <Field of={form} path={["email"]}>
        {#snippet children(field)}
          <div>
            <Label for="email">Email</Label>
            <Input
              {...field.props}
              oninput={(event) => {
                // @ts-expect-error it works
                field.props.oninput(event);
              }}
              id="email"
              value={field.input}
              type="email"
            />
            {#if field.errors}
              <div>{field.errors[0]}</div>
            {/if}
          </div>
        {/snippet}
      </Field>
      <Field of={form} path={["password"]}>
        {#snippet children(field)}
          <div>
            <Label for="password">Password</Label>
            <Input
              {...field.props}
              oninput={(event) => {
                // @ts-expect-error it works
                field.props.oninput(event);
              }}
              id="password"
              value={field.input}
              type="password"
            />
            {#if field.errors}
              <div>{field.errors[0]}</div>
            {/if}
          </div>
        {/snippet}
      </Field>
      <Button type="submit" class="w-full">Login</Button>
    </Form>
  </main>
</div>
