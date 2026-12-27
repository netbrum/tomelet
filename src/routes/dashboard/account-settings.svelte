<script lang="ts">
  import { authClient } from "#lib/auth-client.ts";
  import { refreshAll } from "$app/navigation";
  import { createForm, Field, Form, reset, type SubmitEventHandler } from "@formisch/svelte";
  import { Alert, Button, Heading, Input, Label } from "flowbite-svelte";
  import * as v from "valibot";

  interface Props {
    name: string;
    email: string;
  }

  let { name, email }: Props = $props();

  const ProfileSchema = v.object({
    name: v.pipe(v.string(), v.trim(), v.nonEmpty("Enter a name."), v.maxLength(100))
  });

  const PasswordSchema = v.object({
    currentPassword: v.pipe(v.string("Enter your password."), v.nonEmpty("Enter your password.")),
    newPassword: v.pipe(
      v.string("Enter a new password."),
      v.minLength(8, "Use at least 8 characters.")
    )
  });

  // svelte-ignore state_referenced_locally
  const profile = createForm({ schema: ProfileSchema, initialInput: { name } });
  const password = createForm({ schema: PasswordSchema });

  let message = $state<{ color: "green" | "red"; text: string }>();

  const saveProfile: SubmitEventHandler<typeof ProfileSchema> = async (output) => {
    const { error } = await authClient.updateUser({ name: output.name });
    message = error
      ? { color: "red", text: error.message ?? "Failed to update your name." }
      : { color: "green", text: "Name updated." };
    if (!error) await refreshAll();
  };

  const savePassword: SubmitEventHandler<typeof PasswordSchema> = async (output) => {
    const { error } = await authClient.changePassword({ ...output, revokeOtherSessions: true });
    message = error
      ? { color: "red", text: error.message ?? "Failed to change your password." }
      : { color: "green", text: "Password changed." };
    if (!error) reset(password);
  };
</script>

<div class="space-y-8">
  {#if message}
    <Alert color={message.color}>{message.text}</Alert>
  {/if}

  <Form of={profile} onsubmit={saveProfile} class="space-y-2">
    <Heading tag="h2" class="text-xl">Profile</Heading>
    <p class="text-sm">Signed in as {email}</p>
    <Field of={profile} path={["name"]}>
      {#snippet children(field)}
        <div>
          <Label for="name">Name</Label>
          <Input
            {...field.props}
            oninput={(event) => {
              // @ts-expect-error it works
              field.props.oninput(event);
            }}
            id="name"
            value={field.input}
            autocomplete="name"
          />
          {#if field.errors}<div class="text-sm">{field.errors[0]}</div>{/if}
        </div>
      {/snippet}
    </Field>
    <Button type="submit" disabled={profile.isSubmitting}>Save name</Button>
  </Form>

  <Form of={password} onsubmit={savePassword} class="space-y-2">
    <Heading tag="h2" class="text-xl">Password</Heading>
    {#each [["currentPassword", "Current password", "current-password"], ["newPassword", "New password", "new-password"]] as const as [key, label, autocomplete] (key)}
      <Field of={password} path={[key]}>
        {#snippet children(field)}
          <div>
            <Label for={key}>{label}</Label>
            <Input
              {...field.props}
              oninput={(event) => {
                // @ts-expect-error it works
                field.props.oninput(event);
              }}
              id={key}
              value={field.input}
              type="password"
              {autocomplete}
            />
            {#if field.errors}<div class="text-sm">{field.errors[0]}</div>{/if}
          </div>
        {/snippet}
      </Field>
    {/each}
    <Button type="submit" disabled={password.isSubmitting}>Change password</Button>
  </Form>
</div>
