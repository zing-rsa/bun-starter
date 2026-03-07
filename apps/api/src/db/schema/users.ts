import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Inferred domain types — stays inside the service layer, never crosses the API boundary
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
