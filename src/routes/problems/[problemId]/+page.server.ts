import { db } from "#lib/server/db/index.ts";
import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
  const problem = await db.query.problem.findFirst({
    where: {
      id: event.params.problemId
    },
    with: {
      solutions: {
        with: {
          resources: true,
          votes: {
            where: {
              userId: event.locals.user?.id
            }
          }
        },
        orderBy: {
          score: "desc"
        }
      }
    }
  });

  if (!problem) {
    error(404, "Problem not found");
  }

  return {
    problem
  };
};
