import {
	EntryInsertSchema,
	EntryUpdateSchema,
	entry,
} from "@memoir/db/schema/entry";
import { TRPCError } from "@trpc/server";
import { format } from "date-fns";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, router } from "..";
export const entryRouter = router({
	// Get all entries for a specific month
	getEntriesByMonth: protectedProcedure
		.input(
			z.object({
				year: z.number().int().min(1900).max(2100),
				month: z.number().int().min(1).max(12),
			}),
		)
		.query(async ({ ctx, input }) => {
			const { year, month } = input;
			const startDate = new Date(year, month - 1, 1);
			const endDate = new Date(year, month, 0);

			const startDateStr = format(startDate, "yyyy-MM-dd");
			const endDateStr = format(endDate, "yyyy-MM-dd");

			const entries = await ctx.db
				.select({
					id: entry.id,
					title: entry.title,
					entryDate: entry.entryDate,
					createdAt: entry.createdAt,
					updatedAt: entry.updatedAt,
				})
				.from(entry)
				.where(
					and(
						eq(entry.userId, ctx.session.user.id),
						gte(entry.entryDate, startDateStr),
						lte(entry.entryDate, endDateStr),
					),
				)
				.orderBy(desc(entry.entryDate));

			return entries;
		}),
	// Get a single entry by date
	getEntryByDate: protectedProcedure
		.input(
			z.object({
				date: z
					.string()
					.regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
			}),
		)
		.query(async ({ ctx, input }) => {
			const foundEntry = await ctx.db
				.select()
				.from(entry)
				.where(
					and(
						eq(entry.userId, ctx.session.user.id),
						eq(entry.entryDate, input.date),
					),
				)
				.limit(1);

			if (!foundEntry || foundEntry.length === 0) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "No entry found for this date",
				});
			}

			return foundEntry[0];
		}),

	// Get a single entry by ID
	getEntryById: protectedProcedure
		.input(
			z.object({
				id: z.string().uuid(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const foundEntry = await ctx.db
				.select()
				.from(entry)
				.where(
					and(eq(entry.id, input.id), eq(entry.userId, ctx.session.user.id)),
				)
				.limit(1);

			if (!foundEntry || foundEntry.length === 0) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Entry not found",
				});
			}

			return foundEntry[0];
		}),

	// Get recent entries with pagination
	getRecentEntries: protectedProcedure
		.input(
			z.object({
				limit: z.number().int().min(1).max(100).default(10),
				offset: z.number().int().min(0).default(0),
			}),
		)
		.query(async ({ ctx, input }) => {
			const entries = await ctx.db
				.select()
				.from(entry)
				.where(eq(entry.userId, ctx.session.user.id))
				.orderBy(desc(entry.entryDate))
				.limit(input.limit)
				.offset(input.offset);

			return entries;
		}),

	// Get entries within a date range
	getEntriesByDateRange: protectedProcedure
		.input(
			z.object({
				startDate: z
					.string()
					.regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
				endDate: z
					.string()
					.regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
			}),
		)
		.query(async ({ ctx, input }) => {
			const entries = await ctx.db
				.select()
				.from(entry)
				.where(
					and(
						eq(entry.userId, ctx.session.user.id),
						gte(entry.entryDate, input.startDate),
						lte(entry.entryDate, input.endDate),
					),
				)
				.orderBy(desc(entry.entryDate));

			return entries;
		}),

	// Create a new entry
	createEntry: protectedProcedure
		.input(EntryInsertSchema)
		.mutation(async ({ ctx, input }) => {
			if (!ctx.session?.user?.id) {
				throw new TRPCError({
					code: "UNAUTHORIZED",
					message: "You must be logged in to create entries",
				});
			}

			const newEntry = await ctx.db
				.insert(entry)
				.values({
					...input,
					userId: ctx.session.user.id,
				})
				.returning();

			return newEntry[0];
		}),

	// Update an existing entry
	updateEntry: protectedProcedure
		.input(
			z.object({
				id: z.string().uuid(),
				data: EntryUpdateSchema,
			}),
		)
		.mutation(async ({ ctx, input }) => {
			if (!ctx.session?.user?.id) {
				throw new TRPCError({
					code: "UNAUTHORIZED",
					message: "You must be logged in to update entries",
				});
			}

			// Verify the entry belongs to the user
			const existingEntry = await ctx.db
				.select()
				.from(entry)
				.where(
					and(eq(entry.id, input.id), eq(entry.userId, ctx.session.user.id)),
				)
				.limit(1);

			if (!existingEntry || existingEntry.length === 0) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Entry not found or you don't have permission to update it",
				});
			}

			const updatedEntry = await ctx.db
				.update(entry)
				.set({
					...input.data,
					updatedAt: new Date().toISOString(),
				})
				.where(eq(entry.id, input.id))
				.returning();

			return updatedEntry[0];
		}),

	// Delete an entry
	deleteEntry: protectedProcedure
		.input(
			z.object({
				id: z.string().uuid(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			if (!ctx.session?.user?.id) {
				throw new TRPCError({
					code: "UNAUTHORIZED",
					message: "You must be logged in to delete entries",
				});
			}

			// Verify the entry belongs to the user
			const existingEntry = await ctx.db
				.select()
				.from(entry)
				.where(
					and(eq(entry.id, input.id), eq(entry.userId, ctx.session.user.id)),
				)
				.limit(1);

			if (!existingEntry || existingEntry.length === 0) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Entry not found or you don't have permission to delete it",
				});
			}

			await ctx.db.delete(entry).where(eq(entry.id, input.id));

			return { success: true, id: input.id };
		}),

	// Check if entry exists for a specific date
	checkEntryExistsByDate: protectedProcedure
		.input(
			z.object({
				date: z
					.string()
					.regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
			}),
		)
		.query(async ({ ctx, input }) => {
			if (!ctx.session?.user?.id) {
				throw new TRPCError({
					code: "UNAUTHORIZED",
					message: "You must be logged in to check entries",
				});
			}

			const existingEntry = await ctx.db
				.select({ id: entry.id })
				.from(entry)
				.where(
					and(
						eq(entry.userId, ctx.session.user.id),
						eq(entry.entryDate, input.date),
					),
				)
				.limit(1);

			return { exists: existingEntry.length > 0 };
		}),
});
