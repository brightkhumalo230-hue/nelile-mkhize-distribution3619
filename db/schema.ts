import { date, index, integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

export const records = pgTable('records', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: uuid('owner_id').notNull(),
  title: varchar('title', { length: 80 }).notNull(),
  kind: varchar('kind', { length: 24 }).notNull(),
  recordDate: date('record_date').notNull(),
  amountCents: integer('amount_cents').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index('records_owner_created_idx').on(table.ownerId, table.createdAt.desc(), table.id.desc())])
