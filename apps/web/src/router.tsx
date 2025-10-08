import type { AppRouter } from "@memoir/api";
import {
	QueryCache,
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query";
import {
	createRouter as createTanStackRouter,
	useRouter,
} from "@tanstack/react-router";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { MdNearbyError } from "react-icons/md";
import { toast } from "sonner";
import MainLayout from "./components/layout/main-layout";
import Loader from "./components/loader";
import "./index.css";
import { authClient } from "./lib/auth-client";
import { getServerHeaders } from "./lib/server-headers";
import { routeTree } from "./routeTree.gen";
import { TRPCProvider } from "./utils/trpc";

export const queryClient = new QueryClient({
	queryCache: new QueryCache({
		onError: (error) => {
			toast.error(error.message, {
				action: {
					label: "retry",
					onClick: () => {
						queryClient.invalidateQueries();
					},
				},
			});
		},
	}),
	defaultOptions: { queries: { staleTime: 60 * 1000 } },
});

const trpcClient = createTRPCClient<AppRouter>({
	links: [
		httpBatchLink({
			url: `${import.meta.env.VITE_SERVER_URL}/trpc`,
			fetch(url, options) {
				return fetch(url, {
					...options,
					credentials: "include",
				});
			},
			headers: async () => getServerHeaders(),
		}),
	],
});

const trpc = createTRPCOptionsProxy({
	client: trpcClient,
	queryClient: queryClient,
});

export const getRouter = () => {
	const router = createTanStackRouter({
		routeTree,
		scrollRestoration: true,
		defaultPreloadStaleTime: 0,
		context: { trpc, queryClient },
		defaultPendingComponent: () => <Loader />,
		defaultNotFoundComponent: () => <DefaultNotFoundScreen />,
		Wrap: ({ children }) => (
			<QueryClientProvider client={queryClient}>
				<TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
					{children}
				</TRPCProvider>
			</QueryClientProvider>
		),
	});
	return router;
};

function DefaultNotFoundScreen() {
	const { data: session, isPending } = authClient.useSession();
	const router = useRouter();

	if (isPending) {
		return <Loader />;
	}

	if (!session?.user) {
		router.history.push("/sign-in");
		return null;
	}

	return (
		<MainLayout>
			<div className="mx-auto flex min-h-svh w-full flex-col items-center justify-center gap-2 font-sans antialiased">
				<MdNearbyError className="text-9xl text-muted-foreground" />
				<span className="font-semibold">Not Found</span>
				<span className="text-muted-foreground">
					We could not find the page you were looking for
				</span>
			</div>
		</MainLayout>
	);
}
declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
