import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

export const greetings = sqliteTable('greetings', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  message: text('message').notNull(),
  style: text('style').notNull(),
  icons: text('icons').notNull(),
  createdAt: integer('created_at').notNull(),
  startsAt: integer('starts_at').notNull(),
  endsAt: integer('ends_at').notNull(),
}, (table) => [index('greetings_end_idx').on(table.endsAt), index('greetings_sender_idx').on(table.userId, table.createdAt)]);
