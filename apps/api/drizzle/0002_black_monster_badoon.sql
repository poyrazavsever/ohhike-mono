CREATE TABLE `activities` (
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`custom_kind` text,
	`distance_meters` integer,
	`duration_seconds` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`note` text,
	`started_at` integer NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`user_id` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "activities_kind_check" CHECK("activities"."kind" in ('walk', 'run', 'fitness', 'football', 'basketball', 'custom')),
	CONSTRAINT "activities_custom_kind_check" CHECK(("activities"."kind" = 'custom' and "activities"."custom_kind" is not null and length("activities"."custom_kind") between 2 and 60) or ("activities"."kind" != 'custom' and "activities"."custom_kind" is null)),
	CONSTRAINT "activities_duration_seconds_check" CHECK("activities"."duration_seconds" > 0 and "activities"."duration_seconds" <= 86400),
	CONSTRAINT "activities_distance_meters_check" CHECK("activities"."distance_meters" is null or ("activities"."distance_meters" > 0 and "activities"."distance_meters" <= 1000000)),
	CONSTRAINT "activities_note_check" CHECK("activities"."note" is null or length("activities"."note") <= 1000)
);
--> statement-breakpoint
CREATE INDEX `activities_user_started_at_idx` ON `activities` (`user_id`,`started_at`);