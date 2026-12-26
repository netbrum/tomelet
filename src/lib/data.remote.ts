import { command, getRequestEvent, query } from "$app/server";
import { sql, and, eq } from "drizzle-orm";
import * as v from "valibot";
import { db } from "./server/db";
import { solutionVote } from "./server/db/schema";
import { auth } from "./server/auth";

export const getSearchProblems = query(
  v.pipe(v.string(), v.trim(), v.maxLength(100)),
  async (q) => {
    return await db.query.problem.findMany({
      where: {
        RAW: (t) => sql`${q} <% ${t.name}`
      },
      orderBy: (t) => sql`word_similarity(${q}, ${t.name}) desc`,
      limit: 3
    });
  }
);

const voteSchema = v.object({
  solutionId: v.string(),
  value: v.picklist([-1, 0, 1])
});

export const castVote = command(voteSchema, async ({ solutionId, value }) => {
  const event = getRequestEvent();

  let userId: string;

  if (!event.locals.user) {
    const data = await auth.api.signInAnonymous();

    userId = data.user.id;
  } else {
    userId = event.locals.user.id;
  }

  if (value === 0) {
    await db
      .delete(solutionVote)
      .where(and(eq(solutionVote.solutionId, solutionId), eq(solutionVote.userId, userId)));
  } else {
    await db
      .insert(solutionVote)
      .values({ solutionId, userId: userId, value })
      .onConflictDoUpdate({
        target: [solutionVote.solutionId, solutionVote.userId],
        set: { value }
      });
  }
});
