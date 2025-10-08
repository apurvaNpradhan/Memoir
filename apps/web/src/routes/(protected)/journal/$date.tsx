import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(protected)/journal/$date")({
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/(protected)/journal/$date"!</div>;
}
