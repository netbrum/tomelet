import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { db } from "#lib/server/db/index.ts";
import { auth } from "#lib/server/auth.ts";

export const load: PageServerLoad = async (event) => {
  if (!event.locals.user || !event.locals.session) {
    error(403);
  }
  const allowed = await auth.api.userHasPermission({
    body: { permissions: { problem: ["create"] } },
    headers: event.request.headers
  });

  const submitted = await db.query.solution.findMany({
    where: {
      submittedByUserId: event.locals.user.id
    },
    with: {
      resources: true,
      problem: true
    },
    orderBy: { score: "desc" }
  });

  const liked = await db.query.solution.findMany({
    where: { votes: { userId: event.locals.user.id, value: 1 } },
    with: {
      resources: true,
      problem: true
    },
    orderBy: { score: "desc" }
  });

  return {
    submitted,
    liked,
    user: event.locals.user,
    canCreateProblem: allowed.success
  };
};
