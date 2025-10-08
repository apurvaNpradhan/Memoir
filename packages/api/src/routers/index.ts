import { protectedProcedure, publicProcedure, router } from "../index";
import { entryRouter } from "./entry";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	entry: entryRouter,
	privateData: protectedProcedure.query(({ ctx }) => {
		return {
			message: "This is private",
			user: ctx.session.user,
		};
	}),
});
export type AppRouter = typeof appRouter;
