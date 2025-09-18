CREATE TABLE "notes" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"content" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "profile" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"level" integer DEFAULT 1,
	"xp" integer DEFAULT 0,
	"cumulative_xp" integer DEFAULT 0,
	"available_points" integer DEFAULT 0,
	"attributes" jsonb DEFAULT '{"physique":10,"mental":10,"success":10,"social":10,"skills":10}'::jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "quest_groups" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"icon" text DEFAULT 'calendar',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "quest_progress" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quest_id" varchar,
	"progress" integer DEFAULT 0,
	"completed" boolean DEFAULT false,
	"completed_at" timestamp,
	"is_archived" boolean DEFAULT false,
	"archived_at" timestamp,
	"archive_reason" text,
	"can_undo" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "quest_progress_quest_id_unique" UNIQUE("quest_id")
);
--> statement-breakpoint
CREATE TABLE "quests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" varchar,
	"title" text NOT NULL,
	"description" text,
	"xp_reward" integer DEFAULT 100,
	"attribute_point_reward" integer DEFAULT 1,
	"target_attribute" text,
	"difficulty" text DEFAULT 'E',
	"max_progress" integer DEFAULT 1,
	"enable_recurring" boolean DEFAULT false,
	"repetition_frequency" text DEFAULT 'none',
	"enable_deadline" boolean DEFAULT false,
	"deadline" timestamp,
	"enable_penalty" boolean DEFAULT false,
	"penalty_xp" integer DEFAULT 0,
	"penalty_attribute_points" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "system_settings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"max_xp" integer DEFAULT 80000,
	"max_attribute_points" integer DEFAULT 100,
	"quest_reset_interval" integer DEFAULT 24,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "quest_progress" ADD CONSTRAINT "quest_progress_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quests" ADD CONSTRAINT "quests_group_id_quest_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."quest_groups"("id") ON DELETE no action ON UPDATE no action;