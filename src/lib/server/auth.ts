import { ORIGIN, BETTER_AUTH_SECRET } from "$app/env/private";
import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { getRequestEvent } from "$app/server";
import { db } from "#lib/server/db/index.ts";
import { anonymous } from "better-auth/plugins";
import * as schema from "./db/schema";

export const auth = betterAuth({
  baseURL: ORIGIN,
  secret: BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true
  },
  plugins: [
    anonymous(),
    sveltekitCookies(getRequestEvent) // make sure this is the last plugin in the array
  ],
  user: {
    changeEmail: {
      enabled: true
    },
    deleteUser: {
      enabled: true
    }
  },
  advanced: {
    database: {
      joins: true
    }
  }
});
