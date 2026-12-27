CREATE TABLE "problem_request" (
	"id" text PRIMARY KEY,
	"submitted_by_user_id" text,
	"category" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "problem_request" ADD CONSTRAINT "problem_request_submitted_by_user_id_user_id_fkey" FOREIGN KEY ("submitted_by_user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;