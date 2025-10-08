import { createFileRoute, useLoaderData } from "@tanstack/react-router";
import MainLayout from "@/components/layout/main-layout";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/(protected)/dashboard/")({
	component: RouteComponent,
	// beforeLoad: async () => {
	//    const session = await authClient.getSession();
	//    if (!session.data) {
	//       redirect({
	//          to: "/login",
	//          throw: true,
	//       });
	//    }
	//    return { session };
	// },
});

function RouteComponent() {
	const trpc = useTRPC();
	// const privateData = useQuery(trpc.privateData.queryOptions());
	const privateData = useLoaderData({ from: "/(protected)" });

	return (
		<MainLayout header={<Header />}>
			<h1>Dashboard</h1>
			<p>API: {privateData.protectedData?.message}</p>
		</MainLayout>
	);
}

function Header() {
	return <header>Header</header>;
}
