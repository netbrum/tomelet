CREATE TABLE "problem" (
	"id" text PRIMARY KEY,
	"category" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "solution" (
	"id" text PRIMARY KEY,
	"problem_id" text NOT NULL,
	"submitted_by_user_id" text,
	"score" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "solution_resource" (
	"id" text PRIMARY KEY,
	"solution_id" text NOT NULL,
	"source_url" text NOT NULL,
	"source_excerpt" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "solution_vote" (
	"solution_id" text,
	"user_id" text,
	"value" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "solution_vote_pkey" PRIMARY KEY("solution_id","user_id"),
	CONSTRAINT "solution_vote_value_check" CHECK ("value" in (-1, 1))
);
--> statement-breakpoint
CREATE INDEX "idx_problem_category_created_at" ON "problem" ("category","created_at");--> statement-breakpoint
CREATE INDEX "idx_problem_name_trgm" ON "problem" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_solution_problem_id_score" ON "solution" ("problem_id","score");--> statement-breakpoint
CREATE INDEX "idx_solution_submitted_by_user_id" ON "solution" ("submitted_by_user_id");--> statement-breakpoint
CREATE INDEX "idx_solution_resource_solution_id" ON "solution_resource" ("solution_id");--> statement-breakpoint
CREATE INDEX "idx_solution_vote_user_id" ON "solution_vote" ("user_id");--> statement-breakpoint
ALTER TABLE "solution" ADD CONSTRAINT "solution_problem_id_problem_id_fkey" FOREIGN KEY ("problem_id") REFERENCES "problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "solution" ADD CONSTRAINT "solution_submitted_by_user_id_user_id_fkey" FOREIGN KEY ("submitted_by_user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "solution_resource" ADD CONSTRAINT "solution_resource_solution_id_solution_id_fkey" FOREIGN KEY ("solution_id") REFERENCES "solution"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "solution_vote" ADD CONSTRAINT "solution_vote_solution_id_solution_id_fkey" FOREIGN KEY ("solution_id") REFERENCES "solution"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "solution_vote" ADD CONSTRAINT "solution_vote_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;