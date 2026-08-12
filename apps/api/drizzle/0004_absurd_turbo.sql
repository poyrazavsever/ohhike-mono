CREATE TABLE `nutrition_entries` (
	`calories` integer,
	`id` text PRIMARY KEY NOT NULL,
	`local_date` text NOT NULL,
	`meal_type` text,
	`note` text,
	`recorded_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`user_id` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "nutrition_entries_calories_check" CHECK("nutrition_entries"."calories" is null or ("nutrition_entries"."calories" >= 0 and "nutrition_entries"."calories" <= 100000)),
	CONSTRAINT "nutrition_entries_local_date_check" CHECK("nutrition_entries"."local_date" like '____-__-__'),
	CONSTRAINT "nutrition_entries_meal_type_check" CHECK("nutrition_entries"."meal_type" is null or "nutrition_entries"."meal_type" in ('breakfast', 'lunch', 'dinner', 'snack', 'other')),
	CONSTRAINT "nutrition_entries_note_check" CHECK("nutrition_entries"."note" is null or length("nutrition_entries"."note") between 1 and 1000),
	CONSTRAINT "nutrition_entries_content_check" CHECK("nutrition_entries"."calories" is not null or "nutrition_entries"."note" is not null)
);
--> statement-breakpoint
CREATE INDEX `nutrition_entries_user_local_date_idx` ON `nutrition_entries` (`user_id`,`local_date`);