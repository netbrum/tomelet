import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  smallint,
  text,
  unique
} from "drizzle-orm/pg-core";
import { user } from "./auth.schema.ts";
import { timestamptz } from "./utils.ts";

export * from "./auth.schema.ts";

export const problem = pgTable(
  "problem",
  {
    id: text("id").primaryKey(),
    category: text("category").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamptz("created_at").defaultNow().notNull(),
    updatedAt: timestamptz("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull()
  },
  (t) => [
    index("idx_problem_category_created_at").on(t.category, t.createdAt),
    index("idx_problem_name_trgm").using("gin", t.name.op("gin_trgm_ops"))
  ]
);

export const solution = pgTable(
  "solution",
  {
    id: text("id").primaryKey(),
    problemId: text("problem_id")
      .notNull()
      .references(() => problem.id, { onDelete: "cascade", onUpdate: "cascade" }),
    submittedByUserId: text("submitted_by_user_id").references(() => user.id, {
      onDelete: "set null",
      onUpdate: "cascade"
    }),
    score: integer("score").notNull().default(0),
    createdAt: timestamptz("created_at").defaultNow().notNull(),
    updatedAt: timestamptz("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull()
  },
  (t) => [
    index("idx_solution_problem_id_score").on(t.problemId, t.score),
    index("idx_solution_submitted_by_user_id").on(t.submittedByUserId)
  ]
);

export const solutionResource = pgTable(
  "solution_resource",
  {
    id: text("id").primaryKey(),
    solutionId: text("solution_id")
      .notNull()
      .references(() => solution.id, { onDelete: "cascade", onUpdate: "cascade" }),
    sourceUrl: text("source_url").notNull(),
    sourceExcerpt: text("source_excerpt").notNull(),
    createdAt: timestamptz("created_at").defaultNow().notNull(),
    updatedAt: timestamptz("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull()
  },
  (t) => [index("idx_solution_resource_solution_id").on(t.solutionId)]
);

export const solutionVote = pgTable(
  "solution_vote",
  {
    solutionId: text("solution_id")
      .notNull()
      .references(() => solution.id, { onDelete: "cascade", onUpdate: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade", onUpdate: "cascade" }),
    value: smallint("value").notNull(),
    createdAt: timestamptz("created_at").defaultNow().notNull(),
    updatedAt: timestamptz("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull()
  },
  (t) => [
    primaryKey({ columns: [t.solutionId, t.userId] }),
    index("idx_solution_vote_user_id").on(t.userId),
    check("solution_vote_value_check", sql`${t.value} in (-1, 1)`),
    unique().on(t.solutionId, t.userId)
  ]
);
