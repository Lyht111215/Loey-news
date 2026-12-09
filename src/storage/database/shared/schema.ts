import { pgTable, serial, text, varchar, timestamp, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { createSchemaFactory } from "drizzle-zod"
import { z } from "zod"

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const newsArchive = pgTable(
	"news_archive",
	{
		id: serial().primaryKey(),
		url_hash: varchar("url_hash", { length: 64 }).notNull().unique(),
		url: text("url").notNull(),
		title: text("title").notNull(),
		summary: text("summary"),
		source: varchar("source", { length: 100 }).notNull(),
		category: varchar("category", { length: 50 }).notNull(),
		sub_category: varchar("sub_category", { length: 50 }),
		publish_time: varchar("publish_time", { length: 50 }),
		fetch_date: varchar("fetch_date", { length: 10 }).notNull(),
		fetch_time: varchar("fetch_time", { length: 50 }),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("news_archive_url_hash_idx").on(table.url_hash),
		index("news_archive_fetch_date_idx").on(table.fetch_date),
		index("news_archive_category_idx").on(table.category),
		index("news_archive_category_date_idx").on(table.category, table.fetch_date),
	]
);

const { createInsertSchema } = createSchemaFactory({ coerce: { date: true } });
export const insertNewsArchiveSchema = createInsertSchema(newsArchive).pick({
	url_hash: true,
	url: true,
	title: true,
	summary: true,
	source: true,
	category: true,
	sub_category: true,
	publish_time: true,
	fetch_date: true,
});
export type NewsArchive = typeof newsArchive.$inferSelect;
export type InsertNewsArchive = z.infer<typeof insertNewsArchiveSchema>;

export const newsCategoryMapping = pgTable(
	"news_category_mapping",
	{
		id: serial().primaryKey(),
		url_hash: varchar("url_hash", { length: 255 }).notNull(),
		original_category: varchar("original_category", { length: 50 }).notNull(),
		target_category: varchar("target_category", { length: 50 }).notNull(),
		mapping_type: varchar("mapping_type", { length: 10 }).notNull().default('move'),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("news_category_mapping_url_hash_idx").on(table.url_hash),
	]
);

export type NewsCategoryMapping = typeof newsCategoryMapping.$inferSelect;
