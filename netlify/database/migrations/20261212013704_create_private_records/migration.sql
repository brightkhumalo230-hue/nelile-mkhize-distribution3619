CREATE TABLE "records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" uuid NOT NULL,
	"title" varchar(80) NOT NULL,
	"kind" varchar(24) NOT NULL,
	"record_date" date NOT NULL,
	"amount_cents" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "records_owner_created_idx" ON "records" ("owner_id","created_at" DESC NULLS LAST,"id" DESC NULLS LAST);