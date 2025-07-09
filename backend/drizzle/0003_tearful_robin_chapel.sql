CREATE TABLE "thread_like" (
	"thread_id" integer NOT NULL,
	"owner_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "thread_like_thread_id_owner_id_pk" PRIMARY KEY("thread_id","owner_id")
);
--> statement-breakpoint
ALTER TABLE "thread_like" ADD CONSTRAINT "thread_like_thread_id_thread_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."thread"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thread_like" ADD CONSTRAINT "thread_like_owner_id_owner_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner"("id") ON DELETE cascade ON UPDATE no action;