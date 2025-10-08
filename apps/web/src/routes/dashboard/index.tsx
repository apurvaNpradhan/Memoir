import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import MainLayout from "@/components/layout/main-layout";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/dashboard/")({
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
	const privateData = useQuery(trpc.privateData.queryOptions());

	return (
		<MainLayout header={<Header />}>
			<h1>Dashboard</h1>
			<p>API: {privateData.data?.message}</p>
		</MainLayout>
	);
}

function Header() {
	return <header>Header</header>;
}
