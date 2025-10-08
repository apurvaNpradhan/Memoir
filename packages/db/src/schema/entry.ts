import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";

// Table journal_entries {
//   id uuid [primary key]
//   user_id uuid [not null]
//   space_id uuid // Optional: scoped to a space
//   title varchar [not null] // Highlight of the day
//   content text [not null] // Journal content like DayOne/Affine
//   entry_date date [not null]
//   mood enum('great', 'good', 'neutral', 'bad', 'terrible') [default: 'neutral']
//   created_at timestamp [default: `now()`]
//   updated_at timestamp [default: `now()`]
// }

import { relations } from "drizzle-orm";
import {
	date,
	jsonb,
	pgTable,
	timestamp,
	uuid,
	varchar,
} from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";
import type z from "zod";
import { user } from "./auth";

export const entry = pgTable("entry", {
	id: uuid("id").primaryKey().$defaultFn(uuidv7),
	userId: uuid("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	title: varchar("title").notNull(),
	content: jsonb("content").$type().notNull(),
	entryDate: date("entry_date").notNull(),
	createdAt: timestamp("created_at", {
		mode: "string",
	}).defaultNow(),
	updatedAt: timestamp("updated_at", {
		mode: "string",
		withTimezone: true,
	}),
});

export const entryRelation = relations(entry, ({ one, many }) => ({
	user: one(user, {
		fields: [entry.userId],
		references: [user.id],
	}),
}));

export const EntrySchema = createSelectSchema(entry);
export type EntrySchema = z.infer<typeof EntrySchema>;
export const EntryInsertSchema = createInsertSchema(entry, {}).omit({
	id: true,
	userId: true,
	createdAt: true,
	updatedAt: true,
});
export type EntryInsertSchema = z.infer<typeof EntryInsertSchema>;
export const EntryUpdateSchema = createUpdateSchema(entry).omit({
	id: true,
	userId: true,
	createdAt: true,
});
export type EntryUpdateSchema = z.infer<typeof EntryUpdateSchema>;
