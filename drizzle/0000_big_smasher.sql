CREATE TABLE `greetings` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`message` text NOT NULL,
	`style` text NOT NULL,
	`icons` text NOT NULL,
	`created_at` integer NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `greetings_end_idx` ON `greetings` (`ends_at`);--> statement-breakpoint
CREATE INDEX `greetings_sender_idx` ON `greetings` (`user_id`,`created_at`);