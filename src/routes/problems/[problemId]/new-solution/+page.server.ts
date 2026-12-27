import { db } from "#lib/server/db/index.ts";
import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { auth } from "#lib/server/auth.ts";

export const load: PageServerLoad = async (event) => {
  const allowed = await auth.api.userHasPermission({
    body: {
      permissions: { solution: ["create"] }
    },
    headers: event.request.headers
  });

  if (!allowed.success) {
    error(403);
  }

  const problem = await db.query.problem.findFirst({
    where: {
      id: event.params.problemId
    }
  });

  if (!problem) {
    error(404, "Problem not found");
  }

  return {
    problem
  };
};
