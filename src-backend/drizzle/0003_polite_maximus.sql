CREATE TABLE `plan_items` (
	`category` text NOT NULL,
	`completed_at` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`local_date` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`target` text,
	`title` text NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`weekly_plan_id` text NOT NULL,
	FOREIGN KEY (`weekly_plan_id`) REFERENCES `weekly_plans`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "plan_items_category_check" CHECK("plan_items"."category" in ('activity', 'nutrition', 'general')),
	CONSTRAINT "plan_items_local_date_check" CHECK("plan_items"."local_date" like '____-__-__'),
	CONSTRAINT "plan_items_position_check" CHECK("plan_items"."position" >= 0),
	CONSTRAINT "plan_items_title_check" CHECK(length("plan_items"."title") between 1 and 120),
	CONSTRAINT "plan_items_target_check" CHECK("plan_items"."target" is null or length("plan_items"."target") <= 500)
);
--> statement-breakpoint
CREATE INDEX `plan_items_plan_date_position_idx` ON `plan_items` (`weekly_plan_id`,`local_date`,`position`);--> statement-breakpoint
CREATE TABLE `weekly_plans` (
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`user_id` text NOT NULL,
	`week_start` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "weekly_plans_week_start_check" CHECK("weekly_plans"."week_start" like '____-__-__')
);
--> statement-breakpoint
CREATE UNIQUE INDEX `weekly_plans_user_week_start_uq` ON `weekly_plans` (`user_id`,`week_start`);