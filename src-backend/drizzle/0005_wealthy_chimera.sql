CREATE TABLE `food_catalog` (
	`carbohydrates_per_100g` real,
	`emoji` text NOT NULL,
	`english_name` text NOT NULL,
	`fats_per_100g` real,
	`id` integer PRIMARY KEY NOT NULL,
	`kcal_per_100g` integer NOT NULL,
	`name` text NOT NULL,
	`proteins_per_100g` real,
	`type` text NOT NULL,
	`weight_per_unit` real NOT NULL,
	CONSTRAINT "food_catalog_kcal_check" CHECK("food_catalog"."kcal_per_100g" >= 0),
	CONSTRAINT "food_catalog_type_check" CHECK("food_catalog"."type" in ('solid', 'liquid', 'unit')),
	CONSTRAINT "food_catalog_weight_check" CHECK("food_catalog"."weight_per_unit" >= 0)
);
--> statement-breakpoint
CREATE INDEX `food_catalog_name_idx` ON `food_catalog` (`name`);--> statement-breakpoint
CREATE VIRTUAL TABLE `food_catalog_fts` USING fts5(
	`name`,
	`english_name`,
	content=`food_catalog`,
	content_rowid=`id`,
	tokenize='unicode61 remove_diacritics 2'
);--> statement-breakpoint
CREATE TRIGGER `food_catalog_fts_insert` AFTER INSERT ON `food_catalog` BEGIN
	INSERT INTO `food_catalog_fts` (`rowid`, `name`, `english_name`)
	VALUES (new.`id`, new.`name`, new.`english_name`);
END;--> statement-breakpoint
CREATE TRIGGER `food_catalog_fts_delete` AFTER DELETE ON `food_catalog` BEGIN
	INSERT INTO `food_catalog_fts` (`food_catalog_fts`, `rowid`, `name`, `english_name`)
	VALUES ('delete', old.`id`, old.`name`, old.`english_name`);
END;--> statement-breakpoint
CREATE TRIGGER `food_catalog_fts_update` AFTER UPDATE ON `food_catalog` BEGIN
	INSERT INTO `food_catalog_fts` (`food_catalog_fts`, `rowid`, `name`, `english_name`)
	VALUES ('delete', old.`id`, old.`name`, old.`english_name`);
	INSERT INTO `food_catalog_fts` (`rowid`, `name`, `english_name`)
	VALUES (new.`id`, new.`name`, new.`english_name`);
END;--> statement-breakpoint
CREATE TABLE `nutrition_meal_items` (
	`calories` integer NOT NULL,
	`emoji` text NOT NULL,
	`english_name` text NOT NULL,
	`food_id` integer NOT NULL,
	`food_name` text NOT NULL,
	`grams` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`kcal_per_100g` integer NOT NULL,
	`meal_id` text NOT NULL,
	FOREIGN KEY (`food_id`) REFERENCES `food_catalog`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`meal_id`) REFERENCES `nutrition_meals`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "nutrition_meal_items_calories_check" CHECK("nutrition_meal_items"."calories" >= 0),
	CONSTRAINT "nutrition_meal_items_grams_check" CHECK("nutrition_meal_items"."grams" between 1 and 5000),
	CONSTRAINT "nutrition_meal_items_kcal_check" CHECK("nutrition_meal_items"."kcal_per_100g" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `nutrition_meal_items_meal_food_uq` ON `nutrition_meal_items` (`meal_id`,`food_id`);--> statement-breakpoint
CREATE INDEX `nutrition_meal_items_meal_idx` ON `nutrition_meal_items` (`meal_id`);--> statement-breakpoint
CREATE TABLE `nutrition_meals` (
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`local_date` text NOT NULL,
	`name` text NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`user_id` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "nutrition_meals_local_date_check" CHECK("nutrition_meals"."local_date" like '____-__-__'),
	CONSTRAINT "nutrition_meals_name_check" CHECK(length("nutrition_meals"."name") between 1 and 80)
);
--> statement-breakpoint
CREATE INDEX `nutrition_meals_user_local_date_idx` ON `nutrition_meals` (`user_id`,`local_date`);
