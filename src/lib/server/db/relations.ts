import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  user: {
    sessions: r.many.session({
      from: r.user.id,
      to: r.session.userId
    }),
    accounts: r.many.account({
      from: r.user.id,
      to: r.account.userId
    })
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id
    })
  },
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id
    })
  },
  problem: {
    solutions: r.many.solution({
      from: r.problem.id,
      to: r.solution.problemId
    })
  },
  solution: {
    problem: r.one.problem({
      from: r.solution.problemId,
      to: r.problem.id,
      optional: false
    }),
    submittedBy: r.one.user({
      from: r.solution.submittedByUserId,
      to: r.user.id
    }),
    resources: r.many.solutionResource({
      from: r.solution.id,
      to: r.solutionResource.solutionId
    }),
    votes: r.many.solutionVote({
      from: r.solution.id,
      to: r.solutionVote.solutionId
    })
  },
  solutionResource: {
    solution: r.one.solution({
      from: r.solutionResource.solutionId,
      to: r.solution.id,
      optional: false
    })
  },
  solutionVote: {
    solution: r.one.solution({
      from: r.solutionVote.solutionId,
      to: r.solution.id,
      optional: false
    }),
    user: r.one.user({
      from: r.solutionVote.userId,
      to: r.user.id,
      optional: false
    })
  }
}));
