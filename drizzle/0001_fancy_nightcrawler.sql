CREATE TABLE `song_plays` (
	`event_id` text PRIMARY KEY NOT NULL,
	`track_id` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `song_plays_track_idx` ON `song_plays` (`track_id`);