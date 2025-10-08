import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import Loader from "@/components/loader";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/(protected)")({
	component: RouteComponent,
	loader: async ({ context }) => {
		const [protectedData] = await Promise.all([
			context.queryClient.ensureQueryData(
				context.trpc.privateData.queryOptions(),
			),
		]);

		return {
			protectedData,
		};
	},
});

function RouteComponent() {
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return (
			<div className="h-full w-full">
				<Loader />
			</div>
		);
	}

	if (!session?.user) {
		return <Navigate to="/sign-in" />;
	}

	return (
		<div className="w-full">
			<Outlet />
		</div>
	);
}
