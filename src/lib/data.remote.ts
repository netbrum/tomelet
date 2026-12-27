import { command, getRequestEvent, query } from "$app/server";
import { sql, and, eq } from "drizzle-orm";
import * as v from "valibot";
import { db } from "./server/db";
import { problem, solution, solutionResource, solutionVote } from "./server/db/schema";
import { auth } from "./server/auth";
import { SolutionSchema } from "../routes/problems/[problemId]/new-solution/schema";
import { error } from "@sveltejs/kit";
import { ProblemSchema } from "../routes/dashboard/schema";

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

export const createSolution = command(
  v.object({ problemId: v.pipe(v.string(), v.uuid()), ...SolutionSchema.entries }),
  async ({ problemId, resources }) => {
    const { headers } = getRequestEvent().request;
    const session = await auth.api.getSession({ headers });
    if (!session) error(401, "Sign in first");

    const { success } = await auth.api.userHasPermission({
      headers,
      body: { permissions: { solution: ["create"] } }
    });
    if (!success) error(403, "Forbidden");

    const solutionId = crypto.randomUUID();
    await db.transaction(async (tx) => {
      await tx
        .insert(solution)
        .values({ id: solutionId, problemId, submittedByUserId: session.user.id });
      await tx
        .insert(solutionResource)
        .values(resources.map((r) => ({ id: crypto.randomUUID(), solutionId, ...r })));
    });

    return solutionId;
  }
);

export const createProblem = command(ProblemSchema, async (input) => {
  const event = getRequestEvent();

  const { success } = await auth.api.userHasPermission({
    headers: event.request.headers,
    body: { permissions: { problem: ["create"] } }
  });

  if (!success) error(403, "Forbidden");

  const id = crypto.randomUUID();
  await db.insert(problem).values({ id, ...input });
  return { id };
});
