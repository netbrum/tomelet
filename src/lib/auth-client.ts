import { createAuthClient } from "better-auth/svelte";
import { anonymousClient, adminClient } from "better-auth/client/plugins";
import { ac, admin as adminRole, user as userRole } from "#lib/permissions.ts";

export const authClient = createAuthClient({
  plugins: [
    anonymousClient(),
    adminClient({
      ac,
      roles: {
        admin: adminRole,
        user: userRole
      }
    })
  ]
});
